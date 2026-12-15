package com.ibtm.web.cloudbox;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.HexFormat;
import java.util.UUID;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

@Service
public class CloudBoxService {

    /** Limite por ficheiro e de armazenamento total: 500 GB. */
    public static final long MAX_BYTES = 500L * 1024 * 1024 * 1024;

    private final CloudFileRepository files;
    private final CloudFolderRepository folders;
    private final Path root;
    private final byte[] secret = new byte[32];

    public CloudBoxService(CloudFileRepository files,
                           CloudFolderRepository folders,
                           @Value("${app.cloudbox.dir:cloudbox-data}") String dir) throws IOException {
        this.files = files;
        this.folders = folders;
        this.root = Paths.get(dir).toAbsolutePath().normalize();
        Files.createDirectories(root);
        new SecureRandom().nextBytes(secret);
    }

    public static String kind(String mime) {
        String m = mime == null ? "" : mime;
        if (m.startsWith("image/")) return "images";
        if (m.startsWith("video/")) return "videos";
        if (m.startsWith("audio/")) return "audio";
        return "documents";
    }

    public static boolean isPreviewable(String mime) {
        return mime != null && mime.matches("^image/(png|jpe?g|gif|webp)$");
    }

    public Path pathOf(CloudFile file) {
        return root.resolve(file.getStoredName()).normalize();
    }

    public void removeFromDisk(CloudFile file) {
        try {
            Files.deleteIfExists(pathOf(file));
        } catch (IOException ignored) {
            // ficheiro já não existe ou está em uso; a linha na BD é removida na mesma
        }
    }

    /** Grava o corpo do pedido directamente em disco (sem passar por multipart), até 500 GB. */
    public CloudFile store(String name, String mime, UUID folderId, InputStream in, long declaredLength) {
        if (name == null || name.isBlank()) {
            throw new CloudBoxException(HttpStatus.BAD_REQUEST, "Sem ficheiro");
        }
        if (folderId != null && !folders.existsById(folderId)) {
            throw new CloudBoxException(HttpStatus.BAD_REQUEST, "Pasta inexistente");
        }
        if (declaredLength > MAX_BYTES) {
            throw new CloudBoxException(HttpStatus.PAYLOAD_TOO_LARGE, "Ficheiro excede 500 GB");
        }

        long used = files.totalSize();
        if (declaredLength >= 0 && used + declaredLength > MAX_BYTES) {
            throw new CloudBoxException(HttpStatus.PAYLOAD_TOO_LARGE, "Armazenamento cheio (500 GB)");
        }

        String storedName = UUID.randomUUID().toString();
        Path target = root.resolve(storedName).normalize();
        long total = 0;

        try (OutputStream out = Files.newOutputStream(target)) {
            byte[] buffer = new byte[1024 * 1024];
            int read;
            while ((read = in.read(buffer)) != -1) {
                total += read;
                if (total > MAX_BYTES) {
                    throw new CloudBoxException(HttpStatus.PAYLOAD_TOO_LARGE, "Ficheiro excede 500 GB");
                }
                if (used + total > MAX_BYTES) {
                    throw new CloudBoxException(HttpStatus.PAYLOAD_TOO_LARGE, "Armazenamento cheio (500 GB)");
                }
                out.write(buffer, 0, read);
            }
        } catch (IOException e) {
            deleteQuietly(target);
            throw new CloudBoxException(HttpStatus.INTERNAL_SERVER_ERROR, "Envio interrompido");
        } catch (RuntimeException e) {
            deleteQuietly(target);
            throw e;
        }

        CloudFile file = new CloudFile();
        file.setOriginalName(cleanName(name));
        file.setStoredName(storedName);
        file.setSize(total);
        file.setMime(cleanMime(mime));
        file.setFolderId(folderId);
        file.setStarred(false);
        file.setCreatedAt(Instant.now());
        return files.save(file);
    }

    // ---- Ligações assinadas (descarregar / pré-visualizar sem cabeçalho Authorization) ----

    public String signedPath(UUID id, String mode, long ttlSeconds) {
        long exp = Instant.now().getEpochSecond() + ttlSeconds;
        return "/api/cloudbox/dl/" + id + "?mode=" + mode + "&exp=" + exp + "&sig=" + hmac(id + "|" + mode + "|" + exp);
    }

    public boolean validSignature(UUID id, String mode, long exp, String sig) {
        if (sig == null || exp < Instant.now().getEpochSecond()) return false;
        byte[] expected = hmac(id + "|" + mode + "|" + exp).getBytes(StandardCharsets.UTF_8);
        return MessageDigest.isEqual(expected, sig.getBytes(StandardCharsets.UTF_8));
    }

    private String hmac(String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret, "HmacSHA256"));
            return HexFormat.of().formatHex(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    private static String cleanName(String name) {
        String n = name.replace('\\', '/');
        n = n.substring(n.lastIndexOf('/') + 1).trim();
        if (n.isEmpty()) n = "ficheiro";
        return n.length() > 255 ? n.substring(0, 255) : n;
    }

    private static String cleanMime(String mime) {
        if (mime == null || mime.isBlank()) return "application/octet-stream";
        return mime.length() > 255 ? "application/octet-stream" : mime;
    }

    private static void deleteQuietly(Path path) {
        try {
            Files.deleteIfExists(path);
        } catch (IOException ignored) {
            // nada a fazer
        }
    }
}
