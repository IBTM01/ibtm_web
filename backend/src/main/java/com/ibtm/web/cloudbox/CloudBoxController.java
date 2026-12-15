package com.ibtm.web.cloudbox;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/cloudbox")
public class CloudBoxController {

    private static final long PREVIEW_TTL = 3600;
    private static final long DOWNLOAD_TTL = 300;

    private final CloudFileRepository files;
    private final CloudTextRepository texts;
    private final CloudFolderRepository folders;
    private final CloudBoxService storage;

    public CloudBoxController(CloudFileRepository files,
                              CloudTextRepository texts,
                              CloudFolderRepository folders,
                              CloudBoxService storage) {
        this.files = files;
        this.texts = texts;
        this.folders = folders;
        this.storage = storage;
    }

    public record CloudFileView(UUID id, String originalName, Long size, String mime, boolean starred,
                                UUID folderId, Instant createdAt, Instant deletedAt, String previewUrl) {
    }

    @ExceptionHandler(CloudBoxException.class)
    public ResponseEntity<Map<String, String>> onError(CloudBoxException e) {
        return ResponseEntity.status(e.getStatus()).body(Map.of("error", e.getMessage()));
    }

    // ---- Ficheiros ----

    @GetMapping("/files")
    public List<CloudFileView> listFiles(@RequestParam(required = false) String q,
                                         @RequestParam(required = false) String starred,
                                         @RequestParam(required = false) String trash,
                                         @RequestParam(required = false) String folder) {
        String pattern = pattern(q);
        List<CloudFile> list = "1".equals(trash) ? files.findTrashed(pattern) : files.findActive(pattern);

        return list.stream()
                .filter(f -> !"1".equals(starred) || f.isStarred())
                .filter(f -> folder == null || folder.isBlank()
                        || ("none".equals(folder)
                                ? f.getFolderId() == null
                                : f.getFolderId() != null && f.getFolderId().toString().equals(folder)))
                .map(this::view)
                .toList();
    }

    @PostMapping("/files/upload")
    public CloudFileView upload(@RequestParam String name,
                                @RequestParam(required = false) String type,
                                @RequestParam(required = false) String folderId,
                                HttpServletRequest request) throws IOException {
        CloudFile saved = storage.store(name, type, uuid(folderId), request.getInputStream(), request.getContentLengthLong());
        return view(saved);
    }

    @PatchMapping("/files/{id}")
    public CloudFileView patchFile(@PathVariable UUID id, @RequestBody Map<String, Object> body) {
        CloudFile f = files.findById(id).orElseThrow(CloudBoxController::notFound);

        if (Boolean.TRUE.equals(body.get("restore"))) f.setDeletedAt(null);
        if (body.containsKey("starred")) f.setStarred(Boolean.TRUE.equals(body.get("starred")));
        if (body.get("originalName") instanceof String s && !s.isBlank()) f.setOriginalName(s.trim());
        if (body.containsKey("folderId")) {
            UUID target = body.get("folderId") == null ? null : uuid(body.get("folderId").toString());
            if (target != null && !folders.existsById(target)) {
                throw new CloudBoxException(HttpStatus.BAD_REQUEST, "Pasta inexistente");
            }
            f.setFolderId(target);
        }
        return view(files.save(f));
    }

    @DeleteMapping("/files/{id}")
    public Map<String, Boolean> deleteFile(@PathVariable UUID id, @RequestParam(required = false) String permanent) {
        CloudFile f = files.findById(id).orElseThrow(CloudBoxController::notFound);
        if ("1".equals(permanent)) {
            storage.removeFromDisk(f);
            files.delete(f);
        } else {
            f.setDeletedAt(Instant.now());
            files.save(f);
        }
        return Map.of("ok", true);
    }

    /** Devolve uma ligação temporária para descarregar o ficheiro. */
    @GetMapping("/files/{id}/link")
    public Map<String, String> link(@PathVariable UUID id) {
        CloudFile f = files.findById(id).orElseThrow(CloudBoxController::notFound);
        return Map.of("url", storage.signedPath(f.getId(), "download", DOWNLOAD_TTL));
    }

    /** Acesso por ligação assinada (permitido sem sessão no SecurityInterceptor). */
    @GetMapping("/dl/{id}")
    public ResponseEntity<Resource> deliver(@PathVariable UUID id,
                                            @RequestParam String mode,
                                            @RequestParam long exp,
                                            @RequestParam String sig) {
        if (!storage.validSignature(id, mode, exp, sig)) {
            throw new CloudBoxException(HttpStatus.FORBIDDEN, "Ligação inválida ou expirada");
        }

        CloudFile f = files.findById(id).orElseThrow(CloudBoxController::notFound);
        Path path = storage.pathOf(f);
        if (!Files.exists(path)) throw notFound();

        boolean preview = "preview".equals(mode);
        if (preview && !CloudBoxService.isPreviewable(f.getMime())) {
            throw new CloudBoxException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "Sem pré-visualização");
        }

        MediaType mediaType = MediaType.APPLICATION_OCTET_STREAM;
        try {
            mediaType = MediaType.parseMediaType(f.getMime());
        } catch (Exception ignored) {
            // mime inválido: fica octet-stream
        }

        ContentDisposition disposition = (preview ? ContentDisposition.inline() : ContentDisposition.attachment())
                .filename(f.getOriginalName(), StandardCharsets.UTF_8)
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .header("X-Content-Type-Options", "nosniff")
                .contentType(preview ? mediaType : MediaType.APPLICATION_OCTET_STREAM)
                .body(new FileSystemResource(path));
    }

    // ---- Textos ----

    @GetMapping("/texts")
    public List<CloudText> listTexts(@RequestParam(required = false) String q,
                                     @RequestParam(required = false) String starred,
                                     @RequestParam(required = false) String trash) {
        String pattern = pattern(q);
        List<CloudText> list = "1".equals(trash) ? texts.findTrashed(pattern) : texts.findActive(pattern);
        return list.stream().filter(t -> !"1".equals(starred) || t.isStarred()).toList();
    }

    @PostMapping("/texts")
    public CloudText createText(@RequestBody Map<String, Object> body) {
        String content = body.get("content") instanceof String s ? s : "";
        if (content.isBlank()) throw new CloudBoxException(HttpStatus.BAD_REQUEST, "Texto vazio");

        String title = body.get("title") instanceof String s && !s.isBlank() ? s.trim() : "Sem título";
        CloudText t = new CloudText();
        t.setTitle(title.length() > 255 ? title.substring(0, 255) : title);
        t.setContent(content);
        t.setStarred(false);
        t.setCreatedAt(Instant.now());
        return texts.save(t);
    }

    @PatchMapping("/texts/{id}")
    public CloudText patchText(@PathVariable UUID id, @RequestBody Map<String, Object> body) {
        CloudText t = texts.findById(id).orElseThrow(CloudBoxController::notFound);

        if (Boolean.TRUE.equals(body.get("restore"))) t.setDeletedAt(null);
        if (body.containsKey("starred")) t.setStarred(Boolean.TRUE.equals(body.get("starred")));
        if (body.get("title") instanceof String s && !s.isBlank()) t.setTitle(s.trim());
        if (body.get("content") instanceof String s && !s.isBlank()) t.setContent(s);
        return texts.save(t);
    }

    @DeleteMapping("/texts/{id}")
    public Map<String, Boolean> deleteText(@PathVariable UUID id, @RequestParam(required = false) String permanent) {
        CloudText t = texts.findById(id).orElseThrow(CloudBoxController::notFound);
        if ("1".equals(permanent)) {
            texts.delete(t);
        } else {
            t.setDeletedAt(Instant.now());
            texts.save(t);
        }
        return Map.of("ok", true);
    }

    // ---- Pastas ----

    @GetMapping("/folders")
    public List<CloudFolder> listFolders() {
        return folders.findAllByOrderByNameAsc();
    }

    @PostMapping("/folders")
    public CloudFolder createFolder(@RequestBody Map<String, Object> body) {
        CloudFolder folder = new CloudFolder();
        folder.setName(folderName(body));
        folder.setCreatedAt(Instant.now());
        return folders.save(folder);
    }

    @PatchMapping("/folders/{id}")
    public CloudFolder renameFolder(@PathVariable UUID id, @RequestBody Map<String, Object> body) {
        CloudFolder folder = folders.findById(id).orElseThrow(CloudBoxController::notFound);
        folder.setName(folderName(body));
        return folders.save(folder);
    }

    @DeleteMapping("/folders/{id}")
    @Transactional
    public Map<String, Boolean> deleteFolder(@PathVariable UUID id) {
        List<CloudFile> inside = files.findByFolderId(id);
        inside.forEach(f -> f.setFolderId(null));
        files.saveAll(inside);
        folders.deleteById(id);
        return Map.of("ok", true);
    }

    // ---- Lixo e estatísticas ----

    @DeleteMapping("/trash")
    @Transactional
    public Map<String, Boolean> emptyTrash() {
        List<CloudFile> trashedFiles = files.findByDeletedAtIsNotNull();
        trashedFiles.forEach(storage::removeFromDisk);
        files.deleteAll(trashedFiles);
        texts.deleteAll(texts.findByDeletedAtIsNotNull());
        return Map.of("ok", true);
    }

    @GetMapping("/stats")
    public Map<String, Object> stats() {
        Map<String, Long> by = new LinkedHashMap<>();
        long used = 0;
        for (Object[] row : files.sizeByMime()) {
            long size = row[1] == null ? 0 : ((Number) row[1]).longValue();
            by.merge(CloudBoxService.kind((String) row[0]), size, Long::sum);
            used += size;
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("used", used);
        result.put("limit", CloudBoxService.MAX_BYTES);
        result.put("by", by);
        result.put("files", files.countByDeletedAtIsNull());
        result.put("texts", texts.countByDeletedAtIsNull());
        result.put("trash", files.countByDeletedAtIsNotNull() + texts.countByDeletedAtIsNotNull());
        return result;
    }

    // ---- Auxiliares ----

    private CloudFileView view(CloudFile f) {
        String previewUrl = f.getDeletedAt() == null && CloudBoxService.isPreviewable(f.getMime())
                ? storage.signedPath(f.getId(), "preview", PREVIEW_TTL)
                : null;
        return new CloudFileView(f.getId(), f.getOriginalName(), f.getSize(), f.getMime(), f.isStarred(),
                f.getFolderId(), f.getCreatedAt(), f.getDeletedAt(), previewUrl);
    }

    private static String pattern(String q) {
        String s = q == null ? "" : q.trim().toLowerCase()
                .replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
        return "%" + s + "%";
    }

    private static UUID uuid(String value) {
        if (value == null || value.isBlank()) return null;
        try {
            return UUID.fromString(value.trim());
        } catch (IllegalArgumentException e) {
            throw new CloudBoxException(HttpStatus.BAD_REQUEST, "Identificador inválido");
        }
    }

    private static String folderName(Map<String, Object> body) {
        if (!(body.get("name") instanceof String s) || s.isBlank()) {
            throw new CloudBoxException(HttpStatus.BAD_REQUEST, "Nome da pasta em falta");
        }
        String name = s.trim();
        return name.length() > 255 ? name.substring(0, 255) : name;
    }

    private static CloudBoxException notFound() {
        return new CloudBoxException(HttpStatus.NOT_FOUND, "Não encontrado");
    }
}
