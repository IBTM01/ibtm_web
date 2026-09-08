package com.ibtm.web.export;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.Font;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.apache.poi.xwpf.usermodel.XWPFRun;
import org.apache.poi.xwpf.usermodel.XWPFTable;
import org.apache.poi.xwpf.usermodel.XWPFTableCell;
import org.apache.poi.xwpf.usermodel.XWPFTableRow;
import org.apache.poi.xssf.usermodel.XSSFSheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

/*
    Um único sítio para gerar qualquer exportação (Mensagens de
    Contacto, Pedidos de Suporte, e o que vier a seguir) nos 4
    formatos pedidos — CSV, Excel, Word, PDF. Recebe sempre a mesma
    coisa: um título, uma lista de cabeçalhos de coluna, e as linhas
    (cada linha é uma lista de texto, já formatada como deve
    aparecer — datas, estados, etc. já traduzidos antes de chegar
    aqui).

    Ficheiros pequenos/médios (algumas centenas de linhas) — nada
    disto foi pensado para exportações com milhões de linhas.
*/
@Service
public class ExportService {

    public byte[] toCsv(List<String> headers, List<List<String>> rows) {
        StringBuilder sb = new StringBuilder();
        sb.append(String.join(",", headers.stream().map(this::csvEscape).toList())).append("\n");
        for (List<String> row : rows) {
            sb.append(String.join(",", row.stream().map(this::csvEscape).toList())).append("\n");
        }
        // BOM no início — para o Excel abrir acentos (áéíóúçã) bem
        // quando alguém faz duplo-clique no ficheiro, sem ter de
        // escolher a codificação manualmente.
        byte[] bom = new byte[] { (byte) 0xEF, (byte) 0xBB, (byte) 0xBF };
        byte[] content = sb.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8);
        byte[] result = new byte[bom.length + content.length];
        System.arraycopy(bom, 0, result, 0, bom.length);
        System.arraycopy(content, 0, result, bom.length, content.length);
        return result;
    }

    private String csvEscape(String value) {
        String safe = value == null ? "" : value.replace("\"", "\"\"");
        return "\"" + safe + "\"";
    }

    public byte[] toExcel(String sheetName, List<String> headers, List<List<String>> rows) {
        try (XSSFWorkbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            XSSFSheet sheet = workbook.createSheet(sheetName);

            CellStyle headerStyle = workbook.createCellStyle();
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerStyle.setFont(headerFont);

            Row headerRow = sheet.createRow(0);
            for (int col = 0; col < headers.size(); col++) {
                Cell cell = headerRow.createCell(col);
                cell.setCellValue(headers.get(col));
                cell.setCellStyle(headerStyle);
            }

            for (int rowIndex = 0; rowIndex < rows.size(); rowIndex++) {
                Row row = sheet.createRow(rowIndex + 1);
                List<String> values = rows.get(rowIndex);
                for (int col = 0; col < values.size(); col++) {
                    row.createCell(col).setCellValue(values.get(col));
                }
            }

            for (int col = 0; col < headers.size(); col++) {
                sheet.autoSizeColumn(col);
            }

            workbook.write(out);
            return out.toByteArray();
        } catch (IOException e) {
            throw new IllegalStateException("Não foi possível gerar o Excel", e);
        }
    }

    public byte[] toWord(String title, List<String> headers, List<List<String>> rows) {
        try (XWPFDocument document = new XWPFDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            XWPFParagraph titleParagraph = document.createParagraph();
            XWPFRun titleRun = titleParagraph.createRun();
            titleRun.setText(title);
            titleRun.setBold(true);
            titleRun.setFontSize(16);

            document.createParagraph();

            XWPFTable table = document.createTable(rows.size() + 1, headers.size());

            XWPFTableRow headerRow = table.getRow(0);
            for (int col = 0; col < headers.size(); col++) {
                XWPFTableCell cell = headerRow.getCell(col);
                cell.removeParagraph(0);
                XWPFParagraph paragraph = cell.addParagraph();
                XWPFRun run = paragraph.createRun();
                run.setText(headers.get(col));
                run.setBold(true);
            }

            for (int rowIndex = 0; rowIndex < rows.size(); rowIndex++) {
                XWPFTableRow row = table.getRow(rowIndex + 1);
                List<String> values = rows.get(rowIndex);
                for (int col = 0; col < values.size(); col++) {
                    row.getCell(col).setText(values.get(col));
                }
            }

            document.write(out);
            return out.toByteArray();
        } catch (IOException e) {
            throw new IllegalStateException("Não foi possível gerar o Word", e);
        }
    }

    // PDF é o único sem uma "tabela" a sério (o PDFBox não tem essa
    // funcionalidade pronta) — cada linha do ficheiro é uma linha do
    // PDF, com as colunas separadas por " | ". Simples, mas legível
    // e imprimível; passa de página quando precisa.
    public byte[] toPdf(String title, List<String> headers, List<List<String>> rows) {
        try (PDDocument document = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDType1Font regularFont = PDType1Font.HELVETICA;
            PDType1Font boldFont = PDType1Font.HELVETICA_BOLD;

            float margin = 40;
            float lineHeight = 16;
            PDPage page = new PDPage(PDRectangle.A4);
            document.addPage(page);
            PDPageContentStream content = new PDPageContentStream(document, page);
            float y = page.getMediaBox().getHeight() - margin;

            content.beginText();
            content.setFont(boldFont, 14);
            content.newLineAtOffset(margin, y);
            content.showText(title);
            content.endText();
            y -= lineHeight * 2;

            String headerLine = String.join("   |   ", headers);
            y = writeLine(content, boldFont, headerLine, margin, y, lineHeight);

            for (List<String> row : rows) {
                if (y < margin + lineHeight) {
                    content.close();
                    page = new PDPage(PDRectangle.A4);
                    document.addPage(page);
                    content = new PDPageContentStream(document, page);
                    y = page.getMediaBox().getHeight() - margin;
                }
                String line = String.join("   |   ", row);
                y = writeLine(content, regularFont, line, margin, y, lineHeight);
            }

            content.close();
            document.save(out);
            return out.toByteArray();
        } catch (IOException e) {
            throw new IllegalStateException("Não foi possível gerar o PDF", e);
        }
    }

    private float writeLine(PDPageContentStream content, PDType1Font font, String text, float x, float y, float lineHeight) throws IOException {
        // Corta o texto em pedaços que cabem na largura da página,
        // para uma mensagem longa não sair do papel para o lado.
        float maxWidth = PDRectangle.A4.getWidth() - x * 2;
        for (String wrapped : wrapText(text, font, 10, maxWidth)) {
            content.beginText();
            content.setFont(font, 10);
            content.newLineAtOffset(x, y);
            content.showText(wrapped);
            content.endText();
            y -= lineHeight;
        }
        return y;
    }

    private List<String> wrapText(String text, PDType1Font font, float fontSize, float maxWidth) throws IOException {
        List<String> lines = new java.util.ArrayList<>();
        StringBuilder current = new StringBuilder();
        for (String word : text.split(" ")) {
            String candidate = current.isEmpty() ? word : current + " " + word;
            float width = font.getStringWidth(sanitizeForPdf(candidate)) / 1000 * fontSize;
            if (width > maxWidth && !current.isEmpty()) {
                lines.add(sanitizeForPdf(current.toString()));
                current = new StringBuilder(word);
            } else {
                current = new StringBuilder(candidate);
            }
        }
        if (!current.isEmpty()) {
            lines.add(sanitizeForPdf(current.toString()));
        }
        if (lines.isEmpty()) {
            lines.add("");
        }
        return lines;
    }

    // A fonte base do PDFBox (Helvetica) só tem os caracteres
    // Latin-1 — troca o que não existir por um equivalente próximo,
    // para nunca rebentar a gerar o PDF por causa de um carácter
    // menos comum.
    private String sanitizeForPdf(String text) {
        return text == null ? "" : text.replaceAll("[^\\x00-\\xFF]", "?");
    }
}
