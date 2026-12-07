package com.ibtm.web.files;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;

import org.springframework.core.io.PathResource;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.fasterxml.jackson.databind.JsonNode;
import com.ibtm.web.logs.UserLogService;

@RestController
@RequestMapping("/api/files")
public class FileItemController {

    private static final Path STORAGE_DIR = Paths.get("uploads", "files").toAbsolutePath().normalize();
    private static final long MAX_FILE_SIZE = 20L * 1024 * 1024;
    private static final Pattern STORED_NAME = Pattern.compile("^[0-9a-fA-F-]{36}(\\.[a-z0-9]{1,10})?$");

    private static final Set<String> BLOCKED_EXTENSIONS = Set.of(
            "jpg", "jpeg", "png", "gif", "webp", "bmp", "svg", "tif", "tiff", "ico", "heic", "heif", "avif",
            "mp4", "mov", "avi", "mkv", "webm", "wmv", "flv", "m4v", "mpg", "mpeg", "3gp", "ogv");

    private final FileItemRepository repository;
    private final UserLogService userLogService;

    public FileItemController(FileItemRepository repository, UserLogService userLogService) {
        this.repository = repository;
        this.userLogService = userLogService;
    }

    @GetMapping
    public List<FileItem> list() {
        return repository.findAllByOrderByPositionAscIdDesc();
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> download(@PathVariable Long id) throws IOException {
        return repository.findById(id)
                .map(item -> {
                    Path path = resolveStored(item.getStoredName());
                    if (path == null || !Files.isRegularFile(path)) {
                        return ResponseEntity.notFound().<Resource>build();
                    }
                    ContentDisposition disposition = ContentDisposition.attachment()
                            .filename(item.getOriginalName(), StandardCharsets.UTF_8)
                            .build();
                    return ResponseEntity.ok()
                            .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                            .header("X-Content-Type-Options", "nosniff")
                            .contentType(MediaType.APPLICATION_OCTET_STREAM)
                            .<Resource>body(new PathResource(path));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping("/upload")
    public ResponseEntity<Map<String, Object>> upload(@RequestParam("file") MultipartFile file) throws IOException {
        if (file.isEmpty()) {
            return error("O ficheiro está vazio.");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            return error("O ficheiro excede o limite de 20 MB.");
        }

        String originalName = file.getOriginalFilename() != null && !file.getOriginalFilename().isBlank()
                ? Paths.get(file.getOriginalFilename()).getFileName().toString()
                : "ficheiro";
        String extension = extensionOf(originalName);
        String contentType = file.getContentType() != null ? file.getContentType().toLowerCase(Locale.ROOT) : "";

        if (contentType.startsWith("image/") || contentType.startsWith("video/") || BLOCKED_EXTENSIONS.contains(extension)) {
            return error("Não são permitidas imagens nem vídeos.");
        }

        Files.createDirectories(STORAGE_DIR);
        String storedName = UUID.randomUUID() + (extension.isEmpty() ? "" : "." + extension);
        Files.copy(file.getInputStream(), STORAGE_DIR.resolve(storedName));

        return ResponseEntity.ok(Map.of(
                "storedName", storedName,
                "originalName", originalName,
                "fileSize", file.getSize()));
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody FileItem incoming) throws IOException {
        Path stored = resolveStored(incoming.getStoredName());
        if (incoming.getTitle() == null || incoming.getTitle().isBlank() || stored == null || !Files.isRegularFile(stored)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Dados inválidos."));
        }

        FileItem item = new FileItem();
        apply(item, incoming, stored);
        item.setCreatedAt(Instant.now());
        FileItem created = repository.save(item);
        userLogService.logContentCreated("Adicionou um ficheiro", userLogService.snapshotOf(created));
        return ResponseEntity.ok(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody FileItem incoming) throws IOException {
        var found = repository.findById(id);
        if (found.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Path stored = resolveStored(incoming.getStoredName());
        if (incoming.getTitle() == null || incoming.getTitle().isBlank() || stored == null || !Files.isRegularFile(stored)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Dados inválidos."));
        }

        FileItem existing = found.get();
        JsonNode before = userLogService.snapshotOf(existing);
        String previousStoredName = existing.getStoredName();

        apply(existing, incoming, stored);
        FileItem saved = repository.save(existing);

        if (previousStoredName != null && !previousStoredName.equals(saved.getStoredName())) {
            deleteStored(previousStoredName);
        }

        userLogService.logContentChange("Actualizou um ficheiro", before, saved);
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return repository.findById(id)
                .map(item -> {
                    userLogService.logContentDeleted("Removeu um ficheiro", userLogService.snapshotOf(item));
                    repository.deleteById(id);
                    deleteStored(item.getStoredName());
                    return ResponseEntity.status(HttpStatus.NO_CONTENT).<Void>build();
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    private void apply(FileItem target, FileItem source, Path stored) throws IOException {
        target.setTitle(source.getTitle().trim());
        target.setDescription(source.getDescription());
        target.setTitleEn(source.getTitleEn());
        target.setDescriptionEn(source.getDescriptionEn());
        target.setStoredName(source.getStoredName());
        target.setOriginalName(source.getOriginalName() != null && !source.getOriginalName().isBlank()
                ? Paths.get(source.getOriginalName()).getFileName().toString()
                : source.getStoredName());
        target.setFileSize(Files.size(stored));
        target.setPosition(source.getPosition() != null ? source.getPosition() : 0);
    }

    private Path resolveStored(String storedName) {
        if (storedName == null || !STORED_NAME.matcher(storedName).matches()) {
            return null;
        }
        Path path = STORAGE_DIR.resolve(storedName).normalize();
        return path.startsWith(STORAGE_DIR) ? path : null;
    }

    private void deleteStored(String storedName) {
        try {
            Path path = resolveStored(storedName);
            if (path != null) {
                Files.deleteIfExists(path);
            }
        } catch (IOException ignored) {
            // o registo já foi removido; um resto no disco não deve falhar o pedido
        }
    }

    private String extensionOf(String name) {
        int dot = name.lastIndexOf('.');
        if (dot < 0 || dot == name.length() - 1) {
            return "";
        }
        String ext = name.substring(dot + 1).toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]", "");
        return ext.length() > 10 ? ext.substring(0, 10) : ext;
    }

    private ResponseEntity<Map<String, Object>> error(String message) {
        return ResponseEntity.badRequest().body(Map.of("error", message));
    }
}
