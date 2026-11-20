package com.hartbook.hartbook.document.application;

import java.io.IOException;
import java.util.List;
import java.util.Set;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import com.hartbook.hartbook.document.domain.*;
import com.hartbook.hartbook.document.model.BaseDocumentDAO;
import com.hartbook.hartbook.document.infrastructure.LocalFileStorage;
import com.hartbook.hartbook.ebook.application.EbookService;

@Service
public class DocumentService {
    private static final Set<String> ALLOWED = Set.of("application/pdf", "text/plain", "text/markdown", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    @Autowired private BaseDocumentDAO dao;
    @Autowired private LocalFileStorage storage;
    @Autowired private EbookService ebooks;

    public BaseDocument upload(long ebookId, MultipartFile file) {
        ebooks.find(ebookId);
        if (file == null || file.isEmpty()) throw new IllegalArgumentException("file is required");
        String original = file.getOriginalFilename() == null ? "file" : file.getOriginalFilename();
        if (original.contains("..") || original.contains("/") || original.contains("\\")) throw new IllegalArgumentException("invalid file name");
        String type = file.getContentType() == null ? "application/octet-stream" : file.getContentType();
        if (!ALLOWED.contains(type)) throw new IllegalArgumentException("file type is not allowed");
        try {
            FileStorage.StoredFile stored = storage.save(ebookId, original, file.getInputStream());
            return dao.inserirDocumento(new BaseDocument(0, ebookId, original, stored.storedFileName(), stored.path(), type, file.getSize()));
        } catch (IOException e) { throw new IllegalStateException("Could not read uploaded file", e); }
    }

    public List<BaseDocument> list(long ebookId) { ebooks.find(ebookId); return dao.buscarPorEbook(ebookId); }
}
