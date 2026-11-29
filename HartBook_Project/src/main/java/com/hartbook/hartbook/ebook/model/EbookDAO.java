
package com.hartbook.hartbook.ebook.model;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import jakarta.annotation.PostConstruct;
import javax.sql.DataSource;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.hartbook.hartbook.ebook.domain.*;
import com.hartbook.hartbook.shared.exception.ResourceNotFoundException;

@Repository
public class EbookDAO {

    @Autowired
    private DataSource dataSource;

    private JdbcTemplate jdbc;

    @PostConstruct
    private void initialize() {
        jdbc = new JdbcTemplate(dataSource);
    }

    @Transactional
    public Ebook inserirEbook(Ebook ebook) {
        String sql = """
                INSERT INTO ebooks(
                    organization_id, title, theme, custom_theme,
                    rules, target_audience, language_type,
                    observations, status
                )
                VALUES(?,?,?,?,?,?,?,?,?)
                RETURNING id
                """;

        Object[] obj = new Object[9];

        obj[0] = ebook.organizationId();
        obj[1] = ebook.title();
        obj[2] = ebook.theme().name();
        obj[3] = ebook.customTheme();
        obj[4] = ebook.rules();
        obj[5] = ebook.targetAudience();
        obj[6] = ebook.languageType();
        obj[7] = ebook.observations();
        obj[8] = ebook.status().name();

        Long id = jdbc.queryForObject(sql, obj, Long.class);

        inserirColorSchemes(id, ebook.colorScheme());

        return new Ebook(
                id,
                ebook.organizationId(),
                ebook.title(),
                ebook.theme(),
                ebook.customTheme(),
                ebook.colorScheme(),
                ebook.rules(),
                ebook.targetAudience(),
                ebook.languageType(),
                ebook.observations(),
                ebook.status()
        );
    }

    private void inserirColorSchemes(long ebookId, List<ColorScheme> colorSchemes) {
        String sql = """
                INSERT INTO ebook_color_schemes(
                    ebook_id, color_name, color_hex
                )
                VALUES(?,?,?)
                """;

        for (ColorScheme color : colorSchemes) {
            Object[] obj = new Object[3];

            obj[0] = ebookId;
            obj[1] = color.name();
            obj[2] = color.hex();

            jdbc.update(sql, obj);
        }
    }

    public Ebook buscarEbook(long id) {
        String sql = "SELECT * FROM ebooks WHERE id = ?";

        Object[] obj = new Object[1];
        obj[0] = id;

        try {
            return converterEbook(jdbc.queryForMap(sql, obj));
        } catch (EmptyResultDataAccessException e) {
            throw new ResourceNotFoundException("Ebook not found");
        }
    }

    public List<Ebook> buscarPorOrganizacao(long organizationId) {
        String sql = """
                SELECT * FROM ebooks
                WHERE organization_id = ?
                ORDER BY id
                """;

        Object[] obj = new Object[1];
        obj[0] = organizationId;

        List<Map<String, Object>> registros =
                jdbc.queryForList(sql, obj);

        List<Ebook> ebooks = new ArrayList<>();

        for (Map<String, Object> registro : registros) {
            ebooks.add(converterEbook(registro));
        }

        return ebooks;
    }

    public void atualizarStatus(long id, EbookStatus status) {
        String sql = "UPDATE ebooks SET status = ? WHERE id = ?";

        Object[] obj = new Object[2];
        obj[0] = status.name();
        obj[1] = id;

        jdbc.update(sql, obj);
    }

    public Chapter inserirCapitulo(Chapter chapter) {
    String sqlBuscar = """
            SELECT id
            FROM chapters
            WHERE ebook_id = ? AND position = ?
            """;

    Object[] parametrosBusca = new Object[2];
    parametrosBusca[0] = chapter.ebookId();
    parametrosBusca[1] = chapter.position();

    Long idExistente = null;

    try {
        idExistente = jdbc.queryForObject(
            sqlBuscar,
            parametrosBusca,
            Long.class
        );
    } catch (EmptyResultDataAccessException e) {
        // Não existe capítulo nessa posição; será inserido.
    }

    if (idExistente != null) {
        String sqlAtualizar = """
                UPDATE chapters
                SET title = ?, content = ?
                WHERE id = ?
                """;

        Object[] parametrosAtualizacao = new Object[3];
        parametrosAtualizacao[0] = chapter.title();
        parametrosAtualizacao[1] = chapter.content();
        parametrosAtualizacao[2] = idExistente;

        jdbc.update(sqlAtualizar, parametrosAtualizacao);

        return new Chapter(
            idExistente,
            chapter.ebookId(),
            chapter.title(),
            chapter.content(),
            chapter.position()
        );
    }

    String sqlInserir = """
            INSERT INTO chapters(
                ebook_id, title, content, position
            )
            VALUES(?,?,?,?)
            RETURNING id
            """;

    Object[] parametrosInsercao = new Object[4];
    parametrosInsercao[0] = chapter.ebookId();
    parametrosInsercao[1] = chapter.title();
    parametrosInsercao[2] = chapter.content();
    parametrosInsercao[3] = chapter.position();

    Long id = jdbc.queryForObject(
        sqlInserir,
        parametrosInsercao,
        Long.class
    );

    return new Chapter(
        id,
        chapter.ebookId(),
        chapter.title(),
        chapter.content(),
        chapter.position()
    );
}
    
    public List<Chapter> buscarCapitulos(long ebookId) {
        String sql = """
                SELECT * FROM chapters
                WHERE ebook_id = ?
                ORDER BY position
                """;

        Object[] obj = new Object[1];
        obj[0] = ebookId;

        List<Map<String, Object>> registros =
                jdbc.queryForList(sql, obj);

        List<Chapter> chapters = new ArrayList<>();

        for (Map<String, Object> r : registros) {
            chapters.add(new Chapter(
                    ((Number) r.get("id")).longValue(),
                    ((Number) r.get("ebook_id")).longValue(),
                    r.get("title").toString(),
                    r.get("content").toString(),
                    ((Number) r.get("position")).intValue()
            ));
        }

        return chapters;
    }

    private List<ColorScheme> buscarColorSchemes(long ebookId) {
        String sql = """
                SELECT color_name, color_hex
                FROM ebook_color_schemes
                WHERE ebook_id = ?
                ORDER BY id
                """;

        Object[] obj = new Object[1];
        obj[0] = ebookId;

        List<Map<String, Object>> registros =
                jdbc.queryForList(sql, obj);

        List<ColorScheme> colors = new ArrayList<>();

        for (Map<String, Object> r : registros) {
            colors.add(new ColorScheme(
                    r.get("color_name").toString(),
                    r.get("color_hex").toString()
            ));
        }

        return colors;
    }

    private Ebook converterEbook(Map<String, Object> r) {
        long id = ((Number) r.get("id")).longValue();

        return new Ebook(
                id,
                ((Number) r.get("organization_id")).longValue(),
                r.get("title").toString(),
                EbookTheme.valueOf(r.get("theme").toString()),
                (String) r.get("custom_theme"),
                buscarColorSchemes(id),
                (String) r.get("rules"),
                (String) r.get("target_audience"),
                (String) r.get("language_type"),
                (String) r.get("observations"),
                EbookStatus.valueOf(r.get("status").toString())
        );
    }

     public boolean usuarioPertenceAoEbook(long ebookId, long userId) {
        String sql = """
            SELECT COUNT(*)
            FROM ebooks e
            INNER JOIN organization_users ou
                ON ou.organization_id = e.organization_id
            WHERE e.id = ? AND ou.user_id = ?
            """;

        Object[] obj = new Object[2];
        obj[0] = ebookId;
        obj[1] = userId;

        Integer quantidade = jdbc.queryForObject(sql, obj, Integer.class);

        return quantidade != null && quantidade > 0;
    }

    public int buscarProximaPosicao(long ebookId) {
    String sql = """
        SELECT COALESCE(MAX(position), 0) + 1
        FROM chapters
        WHERE ebook_id = ?
        """;

    Object[] obj = new Object[1];
    obj[0] = ebookId;

    return jdbc.queryForObject(sql, obj, Integer.class);
}
    @Transactional
public void excluirEbook(long ebookId) {
    // Garante que o ebook existe.
    buscarEbook(ebookId);

    String sqlExcluirCapitulos =
            "DELETE FROM chapters WHERE ebook_id = ?";
    String sqlExcluirCores =
            "DELETE FROM ebook_color_schemes WHERE ebook_id = ?";
    String sqlExcluirEbook =
            "DELETE FROM ebooks WHERE id = ?";

    Object[] parametros = new Object[1];
    parametros[0] = ebookId;

    jdbc.update(sqlExcluirCapitulos, parametros);
    jdbc.update(sqlExcluirCores, parametros);
    jdbc.update(sqlExcluirEbook, parametros);
}

@Transactional
public void excluirCapitulo(long ebookId, long chapterId) {
    String sql = """
            DELETE FROM chapters
            WHERE id = ? AND ebook_id = ?
            """;

    Object[] parametros = new Object[2];
    parametros[0] = chapterId;
    parametros[1] = ebookId;

    int linhasAfetadas = jdbc.update(sql, parametros);

    if (linhasAfetadas == 0) {
        throw new ResourceNotFoundException("Chapter not found");
    }
}
}
