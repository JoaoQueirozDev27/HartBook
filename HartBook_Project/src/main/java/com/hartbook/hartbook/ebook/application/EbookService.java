
package com.hartbook.hartbook.ebook.application;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.hartbook.hartbook.ebook.domain.*;
import com.hartbook.hartbook.ebook.model.EbookDAO;
import com.hartbook.hartbook.organization.application.OrganizationService;

@Service
public class EbookService {

    @Autowired
    private EbookDAO dao;

    @Autowired
    private OrganizationService organizations;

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
}
