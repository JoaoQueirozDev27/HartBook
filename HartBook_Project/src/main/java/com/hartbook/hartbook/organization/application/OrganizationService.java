package com.hartbook.hartbook.organization.application;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.hartbook.hartbook.organization.domain.Organization;
import com.hartbook.hartbook.organization.model.OrganizationDAO;
import com.hartbook.hartbook.user.application.UserService;

@Service
public class OrganizationService {
    @Autowired private OrganizationDAO dao;
    @Autowired private UserService users;
    public Organization create(String name) { return dao.inserirOrganizacao(new Organization(0, name)); }
    public Organization find(long id) { return dao.buscarOrganizacao(id); }
    public void addUser(long organizationId, long userId) {
        dao.buscarOrganizacao(organizationId);
        users.find(userId);
        dao.adicionarUsuario(organizationId, userId);
    }
}
