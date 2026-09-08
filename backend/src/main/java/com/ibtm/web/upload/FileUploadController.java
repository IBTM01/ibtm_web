package com.ibtm.web.upload;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/*
    Upload de ficheiros (fotos, vídeos, imagens de cartões) — um
    único sítio para todos. Guarda em disco, na pasta "uploads/" ao
    lado do projecto (fora do "target/", para não se perder quando
    se volta a compilar), e devolve o caminho público para usar
    directamente num <img>/<video> ou guardar na base de dados.

    Qualquer imagem (JPEG/PNG/WEBP) passa automaticamente pelo
    ImageOptimizationService antes de ser gravada — encolhida se for
    grande demais, comprimida sempre um pouco, sem ninguém ter de
    pedir isso. Vídeos, PDFs e outros ficheiros seguem tal como
    vieram, sem qualquer processamento.

    Sem verificação de tamanho próprio para além disso — o limite
    geral já vem do application.yaml, 100MB.
*/
@RestController
@RequestMapping("/api/uploads")
public class FileUploadController {

    private static final String UPLOAD_DIR = "uploads";

    private final ImageOptimizationService imageOptimizationService;

    public FileUploadController(ImageOptimizationService imageOptimizationService) {
        this.imageOptimizationService = imageOptimizationService;
    }

    @PostMapping
    public ResponseEntity<Map<String, String>> upload(@RequestParam("file") MultipartFile file) throws IOException {
        Path uploadPath = Paths.get(UPLOAD_DIR);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "ficheiro";
        String extension = "";
        int dotIndex = originalName.lastIndexOf('.');
        if (dotIndex >= 0) {
            extension = originalName.substring(dotIndex);
        }

        String contentType = file.getContentType();
        boolean optimizable = imageOptimizationService.isOptimizable(contentType);

        // Se a imagem for optimizada, o formato de saída é sempre
        // PNG ou JPG (ver ImageOptimizationService) — a extensão
        // tem de acompanhar, senão o ficheiro fica com um nome que
        // não bate certo com o conteúdo real lá dentro.
        if (optimizable) {
            extension = contentType.equals("image/png") ? ".png" : ".jpg";
        }

        String storedName = UUID.randomUUID() + extension;
        Path target = uploadPath.resolve(storedName);

        if (optimizable) {
            imageOptimizationService.optimizeAndSave(file.getInputStream(), contentType, target);
        } else {
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
        }

        Map<String, String> body = new HashMap<>();
        body.put("url", "/uploads/" + storedName);
        return ResponseEntity.ok(body);
    }
}
