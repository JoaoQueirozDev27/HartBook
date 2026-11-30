package com.hartbook.hartbook.document.model;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import jakarta.annotation.PostConstruct;
import javax.sql.DataSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import com.hartbook.hartbook.document.domain.BaseDocument;

@Repository
public class BaseDocumentDAO {
    @Autowired
    private DataSource dataSource;
    private JdbcTemplate jdbc;

    @PostConstruct
    private void initialize() { jdbc = new JdbcTemplate(dataSource); }

    public BaseDocument inserirDocumento(BaseDocument d) {
        String sql = "INSERT INTO base_documents(ebook_id,original_file_name,stored_file_name,file_path,content_type,file_size) VALUES(?,?,?,?,?,?) RETURNING id";
        Object[] obj = new Object[6]; obj[0]=d.ebookId(); obj[1]=d.originalFileName(); obj[2]=d.storedFileName(); obj[3]=d.filePath(); obj[4]=d.contentType(); obj[5]=d.fileSize();
        Long id = jdbc.queryForObject(sql, obj, Long.class);
        return new BaseDocument(id,d.ebookId(),d.originalFileName(),d.storedFileName(),d.filePath(),d.contentType(),d.fileSize());
    }

    public List<BaseDocument> buscarPorEbook(long ebookId) {
        String sql = "SELECT * FROM base_documents WHERE ebook_id = ? ORDER BY id";
        Object[] obj = new Object[1]; obj[0]=ebookId;
        List<Map<String,Object>> registros = jdbc.queryForList(sql,obj);
        List<BaseDocument> documentos = new ArrayList<>();
        for (Map<String,Object> r : registros) documentos.add(new BaseDocument(((Number)r.get("id")).longValue(),((Number)r.get("ebook_id")).longValue(),r.get("original_file_name").toString(),r.get("stored_file_name").toString(),r.get("file_path").toString(),r.get("content_type").toString(),((Number)r.get("file_size")).longValue()));
        return documentos;
    }

    public List<String> lerConteudos(long ebookId) {
        List<String> conteudos = new ArrayList<>();
        for (BaseDocument d : buscarPorEbook(ebookId)) {
            try {
                if (d.contentType().startsWith("text/")) conteudos.add(Files.readString(Paths.get(d.filePath())));
                else conteudos.add("Documento base: " + d.originalFileName() + " (conteúdo binário não extraído nesta implementação)");
            } catch (IOException e) { throw new IllegalStateException("Could not read base document", e); }
        }
        return conteudos;
    }

    public void excluirPorEbook(long ebookId) {
    List<BaseDocument> documentos = buscarPorEbook(ebookId);

    try {
        for (BaseDocument documento : documentos) {
            Files.deleteIfExists(Paths.get(documento.filePath()));
        }
    } catch (IOException e) {
        throw new IllegalStateException(
                "Could not delete base document files",
                e
        );
    }

    String sql = "DELETE FROM base_documents WHERE ebook_id = ?";
    jdbc.update(sql, ebookId);
    }
}
