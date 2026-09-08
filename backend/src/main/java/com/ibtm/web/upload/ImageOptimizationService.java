package com.ibtm.web.upload;

import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;

import javax.imageio.ImageIO;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import net.coobird.thumbnailator.Thumbnails;

/*
    Optimização automática de qualquer imagem enviada através de
    /api/uploads — Galeria, cartões do Sobre Nós, membros da
    Equipa, secções personalizadas, tudo passa por aqui, porque
    tudo passa pelo mesmo FileUploadController.

    Regras:
      - Só mexe em JPEG/PNG/WEBP — GIF fica intocado (podia ser
        animado, e mexer estragava a animação); tudo o que não for
        imagem (PDF, vídeo, etc.) nem passa por aqui.
      - Nunca aumenta uma imagem mais pequena que o limite — só
        encolhe as maiores.
      - Comprime sempre um pouco a qualidade (não dá para notar a
        olho nu, mas poupa bastante espaço).
*/
@Service
public class ImageOptimizationService {

    private static final Logger log = LoggerFactory.getLogger(ImageOptimizationService.class);

    // Suficiente para qualquer sítio onde as imagens aparecem no
    // site (nenhuma secção mostra fotos a ecrã inteiro em ecrãs
    // muito grandes) — mantém sempre as proporções, nunca corta.
    private static final int MAX_WIDTH = 1920;
    private static final int MAX_HEIGHT = 1920;
    private static final float JPEG_QUALITY = 0.82f;

    public boolean isOptimizable(String contentType) {
        return contentType != null
                && (contentType.equals("image/jpeg") || contentType.equals("image/png") || contentType.equals("image/webp"));
    }

    // Lê a imagem toda para memória, encolhe se for maior do que o
    // limite, comprime, e grava no destino. Se qualquer coisa correr
    // mal (imagem corrompida, formato inesperado), guarda o
    // ficheiro original tal como veio — nunca deve impedir o
    // carregamento só porque a optimização falhou.
    public void optimizeAndSave(InputStream input, String contentType, Path target) throws IOException {
        byte[] original = input.readAllBytes();

        try {
            BufferedImage image = ImageIO.read(new ByteArrayInputStream(original));
            if (image == null) {
                Files.write(target, original);
                return;
            }

            int width = image.getWidth();
            int height = image.getHeight();
            boolean needsResize = width > MAX_WIDTH || height > MAX_HEIGHT;

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            String formatName = contentType.equals("image/png") ? "png" : "jpg";

            Thumbnails.Builder<BufferedImage> builder = Thumbnails.of(image);
            if (needsResize) {
                builder = builder.size(MAX_WIDTH, MAX_HEIGHT);
            } else {
                builder = builder.scale(1.0);
            }
            // O PNG é sem perdas — "outputQuality" só se aplica a
            // formatos com compressão com perdas, como o JPEG.
            if (formatName.equals("jpg")) {
                builder = builder.outputQuality(JPEG_QUALITY);
            }
            builder.outputFormat(formatName).toOutputStream(out);

            Files.write(target, out.toByteArray());
        } catch (Exception e) {
            log.warn("Não foi possível optimizar a imagem, a guardar o ficheiro original: {}", e.getMessage());
            Files.write(target, original);
        }
    }
}
