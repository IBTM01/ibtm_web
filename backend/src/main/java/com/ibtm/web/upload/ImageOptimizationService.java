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

@Service
public class ImageOptimizationService {

    private static final Logger log = LoggerFactory.getLogger(ImageOptimizationService.class);

    private static final int MAX_WIDTH = 1920;
    private static final int MAX_HEIGHT = 1920;
    private static final float JPEG_QUALITY = 0.82f;

    public boolean isOptimizable(String contentType) {
        return contentType != null
                && (contentType.equals("image/jpeg") || contentType.equals("image/png") || contentType.equals("image/webp"));
    }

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
