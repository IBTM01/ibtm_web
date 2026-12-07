package com.ibtm.web.logs;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.JsonNode;

/**
 * Compara o estado de um conteúdo antes e depois de uma edição e devolve só o que mudou,
 * já em texto legível ("Título: antigo | Texto: antigo"), para o log e para o PDF.
 */
@Service
public class ChangeDiffService {

    public record Diff(String before, String after) {
        public boolean isEmpty() {
            return before.isEmpty() && after.isEmpty();
        }
    }

    private static final int MAX_VALUE_LENGTH = 300;
    private static final String EMPTY = "(vazio)";
    private static final String SEPARATOR = "  |  ";

    private static final Set<String> IGNORED_KEYS = Set.of("id", "position", "tempKey", "createdAt", "updatedAt");

    private static final Map<String, String> FIELD_LABELS = Map.ofEntries(
            Map.entry("eyebrow", "Etiqueta"),
            Map.entry("title", "Título"),
            Map.entry("intro", "Introdução"),
            Map.entry("text", "Texto"),
            Map.entry("label", "Rótulo"),
            Map.entry("value", "Valor"),
            Map.entry("href", "Link"),
            Map.entry("icon", "Ícone"),
            Map.entry("word", "Palavra"),
            Map.entry("description", "Descrição"),
            Map.entry("mediaUrl", "Ficheiro/Link"),
            Map.entry("imageUrl", "Imagem"),
            Map.entry("type", "Tipo"),
            Map.entry("layout", "Disposição"),
            Map.entry("background", "Fundo"),
            Map.entry("lightText", "Texto claro"),
            Map.entry("overviewEyebrow", "Etiqueta da Visão Geral"),
            Map.entry("overviewTitle", "Título da Visão Geral"),
            Map.entry("visionText", "Visão"),
            Map.entry("missionText", "Missão"),
            Map.entry("heroEyebrow", "Etiqueta"),
            Map.entry("heroTitle", "Título"),
            Map.entry("heroSubtitle", "Subtítulo"),
            Map.entry("infoCardTitle", "Título do cartão de contactos"),
            Map.entry("formCardTitle", "Título do cartão do formulário"));

    private static final Map<String, String> LIST_LABELS = Map.of(
            "paragraphs", "Parágrafo",
            "cards", "Cartão",
            "items", "Item",
            "words", "Palavra",
            "members", "Membro");

    public Diff diff(JsonNode before, JsonNode after) {
        Map<String, String> oldValues = new LinkedHashMap<>();
        Map<String, String> newValues = new LinkedHashMap<>();
        flatten("", before, oldValues);
        flatten("", after, newValues);

        Set<String> paths = new LinkedHashSet<>(oldValues.keySet());
        paths.addAll(newValues.keySet());

        List<String> beforeParts = new ArrayList<>();
        List<String> afterParts = new ArrayList<>();
        for (String path : paths) {
            String oldValue = oldValues.get(path);
            String newValue = newValues.get(path);
            if (oldValue != null && oldValue.equals(newValue)) {
                continue;
            }
            beforeParts.add(path + ": " + (oldValue == null ? EMPTY : oldValue));
            afterParts.add(path + ": " + (newValue == null ? EMPTY : newValue));
        }
        return new Diff(String.join(SEPARATOR, beforeParts), String.join(SEPARATOR, afterParts));
    }

    /** Resumo de um registo inteiro (usado quando algo é criado ou removido). */
    public String summarize(JsonNode node) {
        Map<String, String> values = new LinkedHashMap<>();
        flatten("", node, values);
        List<String> parts = new ArrayList<>();
        values.forEach((path, value) -> parts.add(path + ": " + value));
        return String.join(SEPARATOR, parts);
    }

    private void flatten(String prefix, JsonNode node, Map<String, String> out) {
        if (node == null || node.isNull() || node.isMissingNode()) {
            return;
        }

        if (node.isObject()) {
            node.fields().forEachRemaining(entry -> {
                String key = entry.getKey();
                if (IGNORED_KEYS.contains(key)) {
                    return;
                }
                JsonNode child = entry.getValue();
                if (child.isArray()) {
                    String listLabel = LIST_LABELS.getOrDefault(key, key);
                    for (int index = 0; index < child.size(); index++) {
                        flatten(join(prefix, listLabel + " " + (index + 1)), child.get(index), out);
                    }
                } else {
                    flatten(join(prefix, labelFor(key)), child, out);
                }
            });
            return;
        }

        String text = node.asText();
        if (text == null || text.isBlank()) {
            return;
        }
        out.put(prefix, clean(text));
    }

    private String labelFor(String key) {
        String label = FIELD_LABELS.get(key);
        if (label != null) {
            return label;
        }
        if (key.length() > 2 && key.endsWith("En")) {
            String base = key.substring(0, key.length() - 2);
            return FIELD_LABELS.getOrDefault(base, base) + " (EN)";
        }
        return key;
    }

    private String join(String prefix, String segment) {
        return prefix.isEmpty() ? segment : prefix + " › " + segment;
    }

    private String clean(String text) {
        String flat = text.replaceAll("\\s+", " ").trim();
        if (flat.length() > MAX_VALUE_LENGTH) {
            return flat.substring(0, MAX_VALUE_LENGTH) + "…";
        }
        return flat;
    }
}
