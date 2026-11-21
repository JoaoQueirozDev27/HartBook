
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
            long userId,
            String password,
            String title,
            String content,
            int position) {

        if (ebookId <= 0 || userId <= 0) {
            throw new IllegalArgumentException("Invalid ID");
        }

        if (password == null || password.isBlank()) {
            throw new IllegalArgumentException("Password is required");
        }

        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException("Chapter title cannot be empty");
        }

        if (content == null || content.isBlank()) {
            throw new IllegalArgumentException("Chapter content cannot be empty");
        }

        if (position <= 0) {
            throw new IllegalArgumentException("Invalid chapter position");
        }

        dao.buscarEbook(ebookId);

        User user = userService.find(userId);

        String passwordHash = PasswordHasher.hash(password);

        if (!passwordHash.equals(user.passwordHash())) {
            throw new IllegalArgumentException("Invalid password");
        }

        if (!dao.usuarioPertenceAoEbook(ebookId, userId)) {
            throw new IllegalArgumentException(
                "User does not have access to this ebook"
            );
        }

        Chapter chapter = new Chapter(
            0,
            ebookId,
            title,
            content,
            position
        );

        return dao.inserirCapitulo(chapter);
    }
        
}



