package com.hartbook.hartbook.organization.model;

import java.util.Map;
import jakarta.annotation.PostConstruct;
import javax.sql.DataSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import com.hartbook.hartbook.organization.domain.Organization;
import com.hartbook.hartbook.shared.exception.ResourceNotFoundException;

@Repository
public class OrganizationDAO {
    @Autowired
    private DataSource dataSource;
    private JdbcTemplate jdbc;

    @PostConstruct
    private void initialize() { jdbc = new JdbcTemplate(dataSource); }

    public Organization inserirOrganizacao(Organization organization) {
        String sql = "INSERT INTO organizations(name) VALUES (?) RETURNING id";
        Object[] obj = new Object[1];
        obj[0] = organization.name();
        Long id = jdbc.queryForObject(sql, obj, Long.class);
        return new Organization(id, organization.name());
    }

    public Organization buscarOrganizacao(long id) {
        String sql = "SELECT * FROM organizations WHERE id = ?";
        Object[] obj = new Object[1];
        obj[0] = id;
        try {
            Map<String, Object> registro = jdbc.queryForMap(sql, obj);
            return new Organization(((Number) registro.get("id")).longValue(), registro.get("name").toString());
        } catch (org.springframework.dao.EmptyResultDataAccessException e) {
            throw new ResourceNotFoundException("Organization not found");
        }
    }

    public void adicionarUsuario(long organizationId, long userId) {
        String sql = "INSERT INTO organization_users(organization_id, user_id) VALUES (?, ?)";
        Object[] obj = new Object[2];
        obj[0] = organizationId;
        obj[1] = userId;
        jdbc.update(sql, obj);
    }
}
