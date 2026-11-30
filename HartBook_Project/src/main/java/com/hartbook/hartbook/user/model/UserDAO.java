package com.hartbook.hartbook.user.model;

import java.util.Map;
import jakarta.annotation.PostConstruct;
import javax.sql.DataSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import com.hartbook.hartbook.shared.exception.ResourceNotFoundException;
import com.hartbook.hartbook.user.domain.User;

@Repository
public class UserDAO {
    @Autowired
    private DataSource dataSource;
    private JdbcTemplate jdbc;

    @PostConstruct
    private void initialize() {
        jdbc = new JdbcTemplate(dataSource);
    }

    public User inserirUsuario(User user) {
        String sql = "INSERT INTO users(name, email, password_hash) VALUES (?, ?, ?) RETURNING id";
        Object[] obj = new Object[3];
        obj[0] = user.name();
        obj[1] = user.email();
        obj[2] = user.passwordHash();
        Long id = jdbc.queryForObject(sql, obj, Long.class);
        return new User(id, user.name(), user.email(), user.passwordHash());
    }

    public User buscarUsuario(long id) {
        String sql = "SELECT * FROM users WHERE id = ?";
        Object[] obj = new Object[1];
        obj[0] = id;
        try {
            Map<String, Object> registro = jdbc.queryForMap(sql, obj);
            return new User(((Number) registro.get("id")).longValue(), registro.get("name").toString(), registro.get("email").toString(), registro.get("password_hash").toString());
        } catch (org.springframework.dao.EmptyResultDataAccessException e) {
            throw new ResourceNotFoundException("User not found");
        }
    }

    public User buscarPorEmail(String email) {
        String sql = "SELECT * FROM users WHERE email = ?";
        Object[] obj = new Object[1];
        obj[0] = email;
        try {
            Map<String, Object> registro = jdbc.queryForMap(sql, obj);
            return new User(((Number) registro.get("id")).longValue(), registro.get("name").toString(), registro.get("email").toString(), registro.get("password_hash").toString());
        } catch (org.springframework.dao.EmptyResultDataAccessException e) {
            throw new ResourceNotFoundException("User not found");
        }
    }

    public void deletarUsuario(long id) {
    try {
        jdbc.update(
                "DELETE FROM organization_users WHERE user_id = ?",
                id
        );
        int linhasAfetadas = jdbc.update(
                "DELETE FROM users WHERE id = ?",
                id
        );

        if (linhasAfetadas == 0) {
            throw new ResourceNotFoundException("User not found");
        }

    } catch (org.springframework.dao.DataIntegrityViolationException e) {
        throw new IllegalStateException(
                "Não foi possível excluir o usuário devido a registros relacionados.",
                e
        );
    } catch (org.springframework.dao.DataAccessException e) {
        throw new IllegalStateException(
                "Erro ao acessar o banco de dados durante a exclusão do usuário.",
                e
        );
    }
}

    public void atualizarUsuario(User user) {
    String sql = "UPDATE users SET name = ?, email = ? WHERE id = ?";

    Object[] obj = new Object[3];
    obj[0] = user.name();
    obj[1] = user.email();
    obj[2] = user.id();

    try {
        int linhasAfetadas = jdbc.update(sql, obj);

        if (linhasAfetadas == 0) {
            throw new ResourceNotFoundException("User not found");
        }

    } catch (org.springframework.dao.DataIntegrityViolationException e) {
        throw new IllegalStateException(
            "Não foi possível atualizar o usuário devido a uma violação de integridade.",
            e
        );

    } catch (org.springframework.dao.DataAccessException e) {
        throw new IllegalStateException(
            "Erro ao acessar o banco de dados durante a atualização do usuário.",
            e
        );
    }
    }

    public long buscarOrganizationIdPorUsuario(long userId) {
    String sql = """
        SELECT organization_id
        FROM organization_users
        WHERE user_id = ?
        """;

    try {
        return jdbc.queryForObject(sql, Long.class, userId);
    } catch (org.springframework.dao.EmptyResultDataAccessException e) {
        throw new ResourceNotFoundException("Organization not found for user");
    }
}
}
