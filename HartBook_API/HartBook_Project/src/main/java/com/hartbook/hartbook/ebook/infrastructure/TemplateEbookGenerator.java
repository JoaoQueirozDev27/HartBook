package com.hartbook.hartbook.ebook.infrastructure;

import com.hartbook.hartbook.ebook.domain.Chapter;
import com.hartbook.hartbook.ebook.domain.Ebook;
import com.hartbook.hartbook.ebook.domain.EbookGenerator;

import java.util.List;

import org.springframework.stereotype.Component;

@Component
public class TemplateEbookGenerator implements EbookGenerator {

    @Override
    public List<Chapter> generate(Ebook ebook, List<String> documents) {

        String context;

        if (documents.isEmpty()) {
            context = "Sem documentos base disponíveis.";
        } else {
            context = "Foram fornecidos "
                    + documents.size()
                    + " documento(s) base.";
        }

        String introduction = """
                # %s

                Público-alvo: %s

                %s

                %s
                """.formatted(
                ebook.title(),
                nullSafe(ebook.targetAudience()),
                context,
                nullSafe(ebook.rules())
        );

        String development = """
                # Desenvolvimento

                Conteúdo estruturado a partir do tema %s
                e das instruções do projeto.
                """.formatted(ebook.theme());

        String conclusion = """
                # Conclusão

                Resumo final do ebook.
                """;

        return List.of(
                new Chapter(
                        0,
                        ebook.id(),
                        "Introdução",
                        introduction,
                        1
                ),

                new Chapter(
                        0,
                        ebook.id(),
                        "Desenvolvimento",
                        development,
                        2
                ),

                new Chapter(
                        0,
                        ebook.id(),
                        "Conclusão",
                        conclusion,
                        3
                )
        );
    }

    private String nullSafe(String value) {
        return value == null ? "" : value;
    }
}