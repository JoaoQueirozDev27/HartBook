
package com.hartbook.hartbook.ebook.application;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.hartbook.hartbook.ebook.domain.*;
import com.hartbook.hartbook.ebook.model.EbookDAO;
import com.hartbook.hartbook.organization.application.OrganizationService;
import com.hartbook.hartbook.shared.security.PasswordHasher;
import com.hartbook.hartbook.user.domain.User;
import com.hartbook.hartbook.user.application.*;

@Service
public class EbookService {

    @Autowired
    private EbookDAO dao;

    @Autowired
    private OrganizationService organizations;

    @Autowired 
    private UserService userService;

    public Ebook create(
            long organizationId,
            String title,
            EbookTheme theme,
            String customTheme,
            List<ColorScheme> colorScheme,
            String rules,
            String audience,
            String language,
            String observations
    ) {
        organizations.find(organizationId);

        Ebook ebook = new Ebook(
                0,
                organizationId,
                title,
                theme,
                customTheme,
                colorScheme,
                rules,
                audience,
                language,
                observations,
                EbookStatus.DRAFT
        );

        return dao.inserirEbook(ebook);
    }

    public Ebook find(long id) {
        return dao.buscarEbook(id);
    }

    public List<Ebook> byOrganization(long id) {
        organizations.find(id);
        return dao.buscarPorOrganizacao(id);
    }

    public List<Chapter> chapters(long id) {
        find(id);
        return dao.buscarCapitulos(id);
    }

    public Chapter adicionarCapitulo(
        long ebookId,
        String title,
        String content,
        int position) {

    if (ebookId <= 0) {
        throw new IllegalArgumentException("Invalid ID");
    }

    if (title == null || title.isBlank()) {
        throw new IllegalArgumentException(
                "Chapter title cannot be empty"
        );
    }

    if (content == null || content.isBlank()) {
        throw new IllegalArgumentException(
                "Chapter content cannot be empty"
        );
    }

    if (position <= 0) {
        throw new IllegalArgumentException(
                "Invalid chapter position"
        );
    }

    dao.buscarEbook(ebookId);

    Chapter chapter = new Chapter(
            0,
            ebookId,
            title,
            content,
            position
    );

    return dao.inserirCapitulo(chapter);
}   
    public void excluirEbook(long ebookId) {
    if (ebookId <= 0) {
        throw new IllegalArgumentException("Invalid ID");
    }

    dao.excluirEbook(ebookId);
}

public void excluirCapitulo(long ebookId, long chapterId) {
    if (ebookId <= 0 || chapterId <= 0) {
        throw new IllegalArgumentException("Invalid ID");
    }

    // Verifica se o ebook existe.
    dao.buscarEbook(ebookId);

    dao.excluirCapitulo(ebookId, chapterId);
}
}



