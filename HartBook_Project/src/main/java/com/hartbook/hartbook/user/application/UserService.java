package com.hartbook.hartbook.user.application;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.hartbook.hartbook.user.domain.User;
import com.hartbook.hartbook.user.model.UserDAO;
import com.hartbook.hartbook.shared.security.PasswordHasher;
import com.hartbook.hartbook.shared.exception.ConflictException;
import com.hartbook.hartbook.shared.exception.ResourceNotFoundException;

@Service
public class UserService {
    @Autowired
    private UserDAO dao;

    public User create(String name, String email, String password) {
        if (password == null || password.length() < 6) throw new IllegalArgumentException("password must have at least 6 characters");
        try { dao.buscarPorEmail(email); throw new ConflictException("Email already exists"); }
        catch (ResourceNotFoundException e) { /* e-mail ainda não cadastrado */ }
        return dao.inserirUsuario(new User(0, name, email, PasswordHasher.hash(password)));
    }

    public User find(long id) { return dao.buscarUsuario(id); }
}
