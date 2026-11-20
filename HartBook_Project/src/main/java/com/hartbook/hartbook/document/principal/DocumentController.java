package com.hartbook.hartbook.document.principal;

import com.hartbook.hartbook.document.application.DocumentService;
import com.hartbook.hartbook.document.domain.BaseDocument;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/ebooks/{ebookId}/documents")
public class DocumentController {

    @Autowired
    private DocumentService service;

    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<BaseDocument> upload(@PathVariable long ebookId,
            @RequestParam("file") MultipartFile file) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.upload(ebookId, file));
    }

    @GetMapping
    public List<BaseDocument> list(@PathVariable long ebookId) {
        return service.list(ebookId);
    }
}
