package com.hartbook.hartbook.ebook.infrastructure;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

import com.hartbook.hartbook.ebook.domain.Chapter;
import com.hartbook.hartbook.ebook.domain.Ebook;
import com.hartbook.hartbook.ebook.domain.EbookGenerator;
import com.hartbook.hartbook.AI.domain.*;

@Component
public class TemplateEbookGenerator implements EbookGenerator {

    private final AIClient aiClient;
    private final ChapterParser parser;

    public TemplateEbookGenerator(AIClient aiClient, ChapterParser parser) {
        this.aiClient = aiClient;
        this.parser = parser;
    }

    @Override
    public List<Chapter> generate(Ebook ebook, List<String> documents) {

        String prompt = buildPrompt(ebook, documents);

        String response = aiClient.generate(prompt);

        return parser.parse(response, ebook.id());
    }

    private String buildPrompt(Ebook ebook, List<String> documents) {

        String colors = ebook.colorScheme().stream()
                .map(color -> color.name() + ": " + color.hex())
                .collect(Collectors.joining("\n"));

        String documentContents = documents.isEmpty()
                ? "Nenhum documento base foi fornecido."
                : String.join("\n\n", documents);

        return """
                Você é um escritor profissional especializado na produção de ebooks.

                Produza um ebook completo seguindo as especificações abaixo.

                ## INFORMAÇÕES DO EBOOK

                Título: %s
                Tema: %s
                Tema personalizado: %s
                Público-alvo: %s
                Idioma: %s

                ## IDENTIDADE VISUAL

                %s

                ## REGRAS

                %s

                ## OBSERVAÇÕES

                %s

                ## DOCUMENTOS DE REFERÊNCIA

                %s

                ## INSTRUÇÕES

                - Organize o conteúdo em capítulos.
                - Desenvolva os assuntos com profundidade adequada ao público.
                - Utilize títulos e subtítulos em Markdown.
                - Evite repetições e informações desnecessárias.
                - Respeite as regras e observações fornecidas.
                - Não invente informações apresentadas como fatos.

                ## FORMATO DE RESPOSTA

                Retorne exclusivamente um JSON válido, sem blocos Markdown
                ou comentários externos, seguindo esta estrutura:

                {
                  "chapters": [
                    {
                      "title": "Título do capítulo",
                      "content": "Conteúdo em Markdown",
                      "order": 1
                    }
                  ]
                }
                """.formatted(
                    ebook.title(),
                    ebook.theme(),
                    nullSafe(ebook.customTheme()),
                    nullSafe(ebook.targetAudience()),
                    nullSafe(ebook.languageType()),
                    colors,
                    nullSafe(ebook.rules()),
                    nullSafe(ebook.observations()),
                    documentContents
                );
    }

    private String nullSafe(String value) {
        return value == null || value.isBlank()
                ? "Não especificado"
                : value;
    }
}