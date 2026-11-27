package com.hartbook.hartbook.ebook.application;

import java.util.ArrayList;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.hartbook.hartbook.ebook.domain.*;
import com.hartbook.hartbook.ebook.infrastructure.TemplateEbookGenerator;
import com.hartbook.hartbook.ebook.model.EbookDAO;
import com.hartbook.hartbook.document.model.BaseDocumentDAO;

@Service
public class EbookGenerationService {
    @Autowired private EbookDAO ebooks;
    @Autowired private TemplateEbookGenerator generator;
    @Autowired private BaseDocumentDAO documents;

    public List<Chapter> generate(long id) {
        Ebook ebook = ebooks.buscarEbook(id);
        if (ebook.status() == EbookStatus.GENERATING) throw new IllegalStateException("Ebook is already generating");
            ebooks.atualizarStatus(id, EbookStatus.GENERATING);
        try {
            List<Chapter> generated = generator.generate(ebook, documents.lerConteudos(id));
            List<Chapter> saved = new ArrayList<>();

            int position = ebooks.buscarProximaPosicao(id);

            for (Chapter chapter : generated) {
                Chapter chapterToSave = new Chapter(
                    0,
                    id,
                    chapter.title(),
                    chapter.content(),
                    position++
                );

                saved.add(ebooks.inserirCapitulo(chapterToSave));
            }
            ebooks.atualizarStatus(id, EbookStatus.GENERATED);
            return saved;
        } catch (RuntimeException e) {
            ebooks.atualizarStatus(id, EbookStatus.ERROR);
            throw e;
        }
    }
}
