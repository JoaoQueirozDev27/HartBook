
package com.hartbook.hartbook.ebook.principal;

import com.hartbook.hartbook.ebook.application.EbookGenerationService;
import com.hartbook.hartbook.ebook.application.EbookService;
import com.hartbook.hartbook.ebook.domain.Chapter;
import com.hartbook.hartbook.ebook.domain.ColorScheme;
import com.hartbook.hartbook.ebook.domain.Ebook;
import com.hartbook.hartbook.ebook.domain.EbookTheme;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/ebooks")
public class EbookController {

    @Autowired
    private EbookService service;

    @Autowired
    private EbookGenerationService generation;

    public record CreateEbookRequest(
            long organizationId,
            String title,
            EbookTheme theme,
            String customTheme,
            List<ColorScheme> colorScheme,
            String rules,
            String targetAudience,
            String languageType,
            String observations
    ) { }

    public record AddChapterRequest(
        String title,
        String content,
        int position
    ) {
    }

    @PostMapping
    public ResponseEntity<Ebook> create(@RequestBody CreateEbookRequest request) {

        Ebook ebook = service.create(
                request.organizationId(),
                request.title(),
                request.theme(),
                request.customTheme(),
                request.colorScheme(),
                request.rules(),
                request.targetAudience(),
                request.languageType(),
                request.observations()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(ebook);
    }

    @GetMapping("/{id}")
    public Ebook find(@PathVariable long id) {
        return service.find(id);
    }

    @GetMapping("/{id}/chapters")
    public List<Chapter> chapters(@PathVariable long id) {
        return service.chapters(id);
    }

    @PostMapping("/{id}/generate")
    public List<Chapter> generate(@PathVariable long id) {
        return generation.generate(id);
    }

    @PostMapping("/{ebookId}/chapters")
public ResponseEntity<Chapter> adicionarCapitulo(
        @PathVariable long ebookId,
        @RequestBody AddChapterRequest request) {

    Chapter chapter = service.adicionarCapitulo(
            ebookId,
            request.title(),
            request.content(),
            request.position()
    );

    return ResponseEntity.status(HttpStatus.CREATED).body(chapter);
}

    @DeleteMapping("/{id}")
public ResponseEntity<Void> excluirEbook(@PathVariable long id) {
    service.excluirEbook(id);
    return ResponseEntity.noContent().build();
}

@DeleteMapping("/{ebookId}/chapters/{chapterId}")
public ResponseEntity<Void> excluirCapitulo(
        @PathVariable long ebookId,
        @PathVariable long chapterId) {

    service.excluirCapitulo(ebookId, chapterId);
    return ResponseEntity.noContent().build();
}

@GetMapping("/byOrganization/{id}")
public List<Ebook> byOrganization(@PathVariable long id) {
    return service.byOrganization(id);
}

}
