package com.hartbook.hartbook.ebook.infrastructure;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Component;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import com.hartbook.hartbook.ebook.domain.Chapter;

@Component
public class ChapterParser {

    private final JsonMapper mapper;

    public ChapterParser(JsonMapper mapper) {
        this.mapper = mapper;
    }

    public List<Chapter> parse(String response, long ebookId) {

        try {
            JsonNode root = mapper.readTree(response);
            JsonNode chapters = root.get("chapters");

            if (chapters == null || !chapters.isArray()) {
                throw new IllegalArgumentException(
                    "A resposta da IA não contém uma lista válida de capítulos."
                );
            }

            List<Chapter> result = new ArrayList<>();

            for (JsonNode chapter : chapters) {

                String title = requiredText(chapter, "title");
                String content = requiredText(chapter, "content");

                int order = chapter.path("order").asInt(0);

                if (order <= 0) {
                    throw new IllegalArgumentException(
                        "A ordem do capítulo deve ser positiva."
                    );
                }

                result.add(new Chapter(
                    0,
                    ebookId,
                    title,
                    content,
                    order
                ));
            }

            if (result.isEmpty()) {
                throw new IllegalArgumentException(
                    "A IA não retornou nenhum capítulo."
                );
            }

            return result;

        } catch (Exception e) {
            throw new IllegalArgumentException(
                "Não foi possível interpretar a resposta da IA: " + e.getMessage(),
                e
            );
        }
    }

    private String requiredText(JsonNode node, String field) {

        JsonNode value = node.get(field);

        if (value == null || !value.isTextual() || value.asText().isBlank()) {
            throw new IllegalArgumentException(
                "Campo obrigatório ausente ou inválido: " + field
            );
        }

        return value.asText();
    }
}