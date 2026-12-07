package com.ibtm.web.logs;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDFont;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.graphics.image.PDImageXObject;
import org.springframework.stereotype.Service;

import com.ibtm.web.contact.ContactContent;
import com.ibtm.web.contact.ContactContentRepository;
import com.ibtm.web.contact.ContactInfoItem;

/**
 * PDF dos logs de utilizador.
 *
 * Folha A3 na horizontal. As células nunca quebram linha: se algum conteúdo for mais largo do que
 * a folha, a própria folha alarga-se (até ao máximo que o formato PDF permite).
 */
@Service
public class LogPdfService {

    private static final ZoneId ZONE = ZoneId.of("Africa/Maputo");

    private static final String ORGANIZATION_NAME = "Infobanking Tecnologia Moçambique";
    private static final String SLOGAN = "Combinando conhecimentos particulares tecnologicos e da banca local";

    private static final String DEFAULT_ADDRESS = "Avenida Kenneth Kaunda, N.1202, Bairro da Sommershield, Maputo – Moçambique";
    private static final String DEFAULT_PHONES = "+258 82 5310 347 / +258 82 0728 316";
    private static final String DEFAULT_EMAIL = "info@ibtm.co.mz";

    private static final PDFont REGULAR = PDType1Font.HELVETICA;
    private static final PDFont BOLD = PDType1Font.HELVETICA_BOLD;
    private static final PDFont ITALIC = PDType1Font.HELVETICA_OBLIQUE;

    private static final float MARGIN = 40f;
    private static final float FONT_SIZE = 10f;
    private static final float LINE_HEIGHT = 14f;
    private static final float CELL_PAD_X = 10f;
    private static final float CELL_PAD_Y = 7f;
    private static final float HEADER_ROW_HEIGHT = 26f;
    private static final float FOOTER_HEIGHT = 50f;
    private static final float LOGO_HEIGHT = 72f;
    /** Limite do formato PDF (200 polegadas). */
    private static final float MAX_PAGE_WIDTH = 14400f;

    private static final PDRectangle A3_LANDSCAPE = new PDRectangle(PDRectangle.A3.getHeight(), PDRectangle.A3.getWidth());

    private static final Color NAVY = new Color(5, 46, 94);
    private static final Color LINE_GRAY = new Color(200, 205, 214);
    private static final Color ZEBRA = new Color(244, 247, 252);
    private static final Color TEXT = new Color(30, 35, 45);
    private static final Color MUTED = new Color(95, 105, 120);
    private static final Color BEFORE_COLOR = new Color(150, 35, 35);
    private static final Color AFTER_COLOR = new Color(20, 110, 60);

    private static final List<String> LABEL_PREFIXES = List.of("Histórico:", "Informação Actual:");

    private final ContactContentRepository contactRepository;

    public LogPdfService(ContactContentRepository contactRepository) {
        this.contactRepository = contactRepository;
    }

    private record Letterhead(String name, List<String> lines) {
    }

    private record Segment(String label, String text) {
    }

    private record Page(boolean first, List<Integer> rows) {
    }

    public byte[] generate(String title, List<String> headers, List<List<String>> rows) {
        try (PDDocument document = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Letterhead letterhead = loadLetterhead();
            PDImageXObject logo = loadLogo(document);

            List<List<List<Segment>>> cells = new ArrayList<>();
            for (List<String> row : rows) {
                List<List<Segment>> rowCells = new ArrayList<>();
                for (String value : row) {
                    rowCells.add(toSegments(value));
                }
                cells.add(rowCells);
            }

            float[] columns = measureColumns(headers, cells);
            float pageWidth = fitPageWidth(columns, cells);
            PDRectangle pageSize = new PDRectangle(pageWidth, A3_LANDSCAPE.getHeight());
            float tableWidth = pageWidth - 2 * MARGIN;

            float[] rowHeights = new float[cells.size()];
            for (int i = 0; i < cells.size(); i++) {
                rowHeights[i] = rowHeight(cells.get(i));
            }

            float headerBlockHeight = firstPageHeaderHeight();
            List<Page> pages = paginate(rowHeights, pageSize.getHeight(), headerBlockHeight);

            String issuedAt = "Emitido em " + DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm").format(ZonedDateTime.now(ZONE));

            for (int pageIndex = 0; pageIndex < pages.size(); pageIndex++) {
                Page layout = pages.get(pageIndex);
                PDPage page = new PDPage(pageSize);
                document.addPage(page);

                try (PDPageContentStream content = new PDPageContentStream(document, page)) {
                    float y = pageSize.getHeight() - MARGIN;

                    if (layout.first()) {
                        y = drawLetterhead(content, pageSize, letterhead, logo, y);
                        y = drawTitle(content, pageSize, title, y, tableWidth);
                    }

                    y = drawTableHeader(content, headers, columns, y);

                    if (rows.isEmpty()) {
                        drawText(content, REGULAR, FONT_SIZE, MARGIN + CELL_PAD_X, y - 20, "Sem actividade registada neste dia.", MUTED);
                    }

                    int zebra = 0;
                    for (int rowIndex : layout.rows()) {
                        float height = rowHeights[rowIndex];
                        if (zebra++ % 2 == 1) {
                            content.setNonStrokingColor(ZEBRA);
                            content.addRect(MARGIN, y - height, tableWidth, height);
                            content.fill();
                        }
                        drawRow(content, cells.get(rowIndex), columns, y, height);
                        y -= height;
                    }

                    drawFooter(content, pageSize, tableWidth, issuedAt, pageIndex + 1, pages.size());
                }
            }

            document.save(out);
            return out.toByteArray();
        } catch (IOException e) {
            throw new IllegalStateException("Não foi possível gerar o PDF", e);
        }
    }

    // ---------------------------------------------------------------- dados da instituição

    private Letterhead loadLetterhead() {
        String address = DEFAULT_ADDRESS;
        List<String> phones = new ArrayList<>();
        String email = DEFAULT_EMAIL;

        ContactContent contact = contactRepository.findById(1L).orElse(null);
        if (contact != null) {
            boolean addressFound = false;
            boolean emailFound = false;
            for (ContactInfoItem item : contact.getItems()) {
                String value = item.getValue();
                if (value == null || value.isBlank()) {
                    continue;
                }
                switch (item.getIcon() == null ? "" : item.getIcon()) {
                    case "map-pin" -> {
                        if (!addressFound) {
                            address = value;
                            addressFound = true;
                        }
                    }
                    case "phone", "smartphone" -> phones.add(value);
                    case "mail" -> {
                        if (!emailFound) {
                            email = value;
                            emailFound = true;
                        }
                    }
                    default -> {
                    }
                }
            }
        }

        String phoneLine = phones.isEmpty() ? DEFAULT_PHONES : String.join(" / ", phones);
        return new Letterhead(ORGANIZATION_NAME, List.of(
                "Endereço: " + address,
                "Contacto: " + phoneLine,
                "E-mail: " + email));
    }

    private PDImageXObject loadLogo(PDDocument document) {
        try (InputStream stream = getClass().getResourceAsStream("/branding/ibtm-logo.png")) {
            if (stream == null) {
                return null;
            }
            return PDImageXObject.createFromByteArray(document, stream.readAllBytes(), "ibtm-logo");
        } catch (IOException e) {
            return null;
        }
    }

    // ---------------------------------------------------------------- medidas

    private List<Segment> toSegments(String value) {
        List<Segment> lines = new ArrayList<>();
        String safe = value == null || value.isBlank() ? "-" : value;
        for (String line : safe.split("\\r?\\n")) {
            String cleaned = sanitize(line);
            Segment segment = new Segment("", cleaned);
            for (String prefix : LABEL_PREFIXES) {
                if (cleaned.startsWith(prefix)) {
                    segment = new Segment(prefix, cleaned.substring(prefix.length()));
                    break;
                }
            }
            lines.add(segment);
        }
        return lines;
    }

    private float[] measureColumns(List<String> headers, List<List<List<Segment>>> cells) throws IOException {
        float[] widths = new float[headers.size()];
        for (int col = 0; col < headers.size(); col++) {
            widths[col] = textWidth(BOLD, sanitize(headers.get(col))) + 2 * CELL_PAD_X;
        }
        for (List<List<Segment>> row : cells) {
            for (int col = 0; col < widths.length && col < row.size(); col++) {
                for (Segment segment : row.get(col)) {
                    widths[col] = Math.max(widths[col], segmentWidth(segment) + 2 * CELL_PAD_X);
                }
            }
        }
        return widths;
    }

    /**
     * A3 horizontal é o mínimo. Se a tabela precisar de mais largura, a folha alarga-se em vez de
     * quebrar o texto. Só se for maior do que o PDF permite é que o texto da última coluna é cortado.
     */
    private float fitPageWidth(float[] columns, List<List<List<Segment>>> cells) throws IOException {
        float sum = 0;
        for (float width : columns) {
            sum += width;
        }

        float needed = sum + 2 * MARGIN;
        float pageWidth = Math.max(A3_LANDSCAPE.getWidth(), needed);

        if (pageWidth > MAX_PAGE_WIDTH) {
            pageWidth = MAX_PAGE_WIDTH;
            int last = columns.length - 1;
            float others = sum - columns[last];
            columns[last] = pageWidth - 2 * MARGIN - others;
            float textLimit = columns[last] - 2 * CELL_PAD_X;
            for (List<List<Segment>> row : cells) {
                List<Segment> lines = row.get(last);
                for (int i = 0; i < lines.size(); i++) {
                    lines.set(i, truncate(lines.get(i), textLimit));
                }
            }
        } else {
            // sobra espaço (folha A3 mais larga do que a tabela): a última coluna ocupa o resto
            columns[columns.length - 1] += pageWidth - needed;
        }
        return pageWidth;
    }

    private Segment truncate(Segment segment, float limit) throws IOException {
        if (segmentWidth(segment) <= limit) {
            return segment;
        }
        String text = segment.text();
        while (!text.isEmpty() && segmentWidth(new Segment(segment.label(), text + "...")) > limit) {
            text = text.substring(0, text.length() - 1);
        }
        return new Segment(segment.label(), text + "...");
    }

    private float rowHeight(List<List<Segment>> row) {
        int lines = 1;
        for (List<Segment> cell : row) {
            lines = Math.max(lines, cell.size());
        }
        return lines * LINE_HEIGHT + 2 * CELL_PAD_Y;
    }

    private float firstPageHeaderHeight() {
        // logo + espaço + linha + título + linha + espaço
        return LOGO_HEIGHT + 14 + 22 + 24 + 14 + 14;
    }

    private List<Page> paginate(float[] rowHeights, float pageHeight, float headerBlockHeight) {
        List<Page> pages = new ArrayList<>();
        float bottomLimit = MARGIN + FOOTER_HEIGHT;

        List<Integer> current = new ArrayList<>();
        boolean first = true;
        float available = pageHeight - MARGIN - headerBlockHeight - HEADER_ROW_HEIGHT - bottomLimit;

        for (int i = 0; i < rowHeights.length; i++) {
            if (rowHeights[i] > available && !current.isEmpty()) {
                pages.add(new Page(first, current));
                current = new ArrayList<>();
                first = false;
                available = pageHeight - MARGIN - HEADER_ROW_HEIGHT - bottomLimit;
            }
            current.add(i);
            available -= rowHeights[i];
        }
        pages.add(new Page(first, current));
        return pages;
    }

    // ---------------------------------------------------------------- desenho

    private float drawLetterhead(PDPageContentStream content, PDRectangle pageSize, Letterhead letterhead,
            PDImageXObject logo, float top) throws IOException {
        float textX = MARGIN;
        if (logo != null) {
            float logoWidth = LOGO_HEIGHT * logo.getWidth() / logo.getHeight();
            content.drawImage(logo, MARGIN, top - LOGO_HEIGHT, logoWidth, LOGO_HEIGHT);
            textX = MARGIN + logoWidth + 20;
        }

        float lineCount = letterhead.lines().size() + 1.6f;
        float blockHeight = lineCount * LINE_HEIGHT + 4;
        float y = top - (LOGO_HEIGHT - blockHeight) / 2 - 14;

        drawText(content, BOLD, 16, textX, y, sanitize(letterhead.name()), NAVY);
        y -= 8;
        for (String line : letterhead.lines()) {
            y -= LINE_HEIGHT;
            drawText(content, REGULAR, FONT_SIZE + 0.5f, textX, y, sanitize(line), TEXT);
        }

        float lineY = top - LOGO_HEIGHT - 14;
        drawHorizontalLine(content, MARGIN, pageSize.getWidth() - MARGIN, lineY, 1.2f, NAVY);
        return lineY;
    }

    private float drawTitle(PDPageContentStream content, PDRectangle pageSize, String title, float lineY,
            float tableWidth) throws IOException {
        String safe = sanitize(title);
        float titleY = lineY - 28;
        float width = textWidth(BOLD, safe, 16);
        float x = MARGIN + (tableWidth - width) / 2;
        drawText(content, BOLD, 16, x, titleY, safe, NAVY);

        float secondLineY = titleY - 14;
        drawHorizontalLine(content, MARGIN, pageSize.getWidth() - MARGIN, secondLineY, 1.2f, NAVY);
        return secondLineY - 14;
    }

    private float drawTableHeader(PDPageContentStream content, List<String> headers, float[] columns, float y)
            throws IOException {
        float width = 0;
        for (float column : columns) {
            width += column;
        }
        content.setNonStrokingColor(NAVY);
        content.addRect(MARGIN, y - HEADER_ROW_HEIGHT, width, HEADER_ROW_HEIGHT);
        content.fill();

        float x = MARGIN;
        for (int col = 0; col < columns.length; col++) {
            drawText(content, BOLD, FONT_SIZE + 0.5f, x + CELL_PAD_X, y - 17, sanitize(headers.get(col)), Color.WHITE);
            x += columns[col];
        }
        return y - HEADER_ROW_HEIGHT;
    }

    private void drawRow(PDPageContentStream content, List<List<Segment>> row, float[] columns, float top, float height)
            throws IOException {
        float x = MARGIN;
        for (int col = 0; col < columns.length; col++) {
            List<Segment> lines = col < row.size() ? row.get(col) : List.of();
            float y = top - CELL_PAD_Y - 10;
            for (Segment segment : lines) {
                float textX = x + CELL_PAD_X;
                if (!segment.label().isEmpty()) {
                    Color labelColor = segment.label().startsWith("Histórico") ? BEFORE_COLOR : AFTER_COLOR;
                    drawText(content, BOLD, FONT_SIZE, textX, y, segment.label(), labelColor);
                    textX += textWidth(BOLD, segment.label());
                }
                drawText(content, REGULAR, FONT_SIZE, textX, y, segment.text(), TEXT);
                y -= LINE_HEIGHT;
            }
            x += columns[col];
        }

        float totalWidth = 0;
        for (float column : columns) {
            totalWidth += column;
        }
        drawHorizontalLine(content, MARGIN, MARGIN + totalWidth, top - height, 0.5f, LINE_GRAY);
    }

    private void drawFooter(PDPageContentStream content, PDRectangle pageSize, float tableWidth, String issuedAt,
            int pageNumber, int pageCount) throws IOException {
        float lineY = MARGIN + 30;
        drawHorizontalLine(content, MARGIN, pageSize.getWidth() - MARGIN, lineY, 1.2f, NAVY);

        float textY = MARGIN + 12;
        float sloganWidth = textWidth(ITALIC, sanitize(SLOGAN), FONT_SIZE + 1);
        drawText(content, ITALIC, FONT_SIZE + 1, MARGIN + (tableWidth - sloganWidth) / 2, textY, sanitize(SLOGAN), NAVY);

        drawText(content, REGULAR, 9, MARGIN, textY, issuedAt, MUTED);

        String pageLabel = "Página " + pageNumber + " de " + pageCount;
        float labelWidth = textWidth(REGULAR, pageLabel, 9);
        drawText(content, REGULAR, 9, pageSize.getWidth() - MARGIN - labelWidth, textY, pageLabel, MUTED);
    }

    private void drawHorizontalLine(PDPageContentStream content, float x1, float x2, float y, float thickness, Color color)
            throws IOException {
        content.setStrokingColor(color);
        content.setLineWidth(thickness);
        content.moveTo(x1, y);
        content.lineTo(x2, y);
        content.stroke();
    }

    private void drawText(PDPageContentStream content, PDFont font, float size, float x, float y, String text, Color color)
            throws IOException {
        if (text == null || text.isEmpty()) {
            return;
        }
        content.beginText();
        content.setNonStrokingColor(color);
        content.setFont(font, size);
        content.newLineAtOffset(x, y);
        content.showText(text);
        content.endText();
    }

    // ---------------------------------------------------------------- texto

    private float segmentWidth(Segment segment) throws IOException {
        float width = textWidth(REGULAR, segment.text());
        if (!segment.label().isEmpty()) {
            width += textWidth(BOLD, segment.label());
        }
        return width;
    }

    private float textWidth(PDFont font, String text) throws IOException {
        return textWidth(font, text, FONT_SIZE);
    }

    private float textWidth(PDFont font, String text, float size) throws IOException {
        return font.getStringWidth(text) / 1000f * size;
    }

    /** Troca caracteres que a fonte padrão do PDF não sabe desenhar (evita erros em textos de utilizadores). */
    private String sanitize(String text) {
        if (text == null) {
            return "";
        }
        StringBuilder builder = new StringBuilder(text.length());
        for (char character : text.toCharArray()) {
            switch (character) {
                case '\u2018', '\u2019' -> builder.append('\'');
                case '\u201C', '\u201D' -> builder.append('"');
                case '\u2026' -> builder.append("...");
                case '\t' -> builder.append(' ');
                default -> builder.append(character);
            }
        }

        StringBuilder safe = new StringBuilder(builder.length());
        for (int i = 0; i < builder.length(); i++) {
            String single = String.valueOf(builder.charAt(i));
            try {
                REGULAR.encode(single);
                BOLD.encode(single);
                ITALIC.encode(single);
                safe.append(single);
            } catch (IllegalArgumentException | IOException e) {
                safe.append('?');
            }
        }
        return safe.toString();
    }
}
