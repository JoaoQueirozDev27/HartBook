package com.hartbook.hartbook.user.application;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.hartbook.hartbook.user.domain.User;
import com.hartbook.hartbook.user.model.UserDAO;
import com.hartbook.hartbook.user.principal.UserController.UpdateUserRequest;
import com.hartbook.hartbook.shared.security.PasswordHasher;
import com.hartbook.hartbook.shared.exception.ConflictException;
import com.hartbook.hartbook.shared.exception.ResourceNotFoundException;

@Service
public class UserService {
    @Autowired
    private UserDAO dao;

    public User create(String name, String email, String password) {
        if (password == null || password.length() < 6) 
            throw new IllegalArgumentException("password must have at least 6 characters");
        try { 
            dao.buscarPorEmail(email); 
            throw new ConflictException("Email already exists"); 
        }
        catch (ResourceNotFoundException e) {}
        return dao.inserirUsuario(new User(0, name, email, PasswordHasher.hash(password)));
    }

    public User find(long id) { return dao.buscarUsuario(id); }

    public void deletarUsuario(long id, String password) {
        User user = dao.buscarUsuario(id);

        String passwordHash = PasswordHasher.hash(password);

        if (!passwordHash.equals(user.passwordHash())) {
            throw new IllegalArgumentException("Invalid password");
        }

        dao.deletarUsuario(id);
    }

    public void atualizarUsuario(long id, String name, String email, String password) {
        if (id <= 0) {
            throw new IllegalArgumentException("Invalid user ID");
        }

        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Name cannot be empty");
        }

        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Email cannot be empty");
        }

        if (password == null || password.isBlank()) {
            throw new IllegalArgumentException("Password is required");
        }

        User userAtual = dao.buscarUsuario(id);

        String passwordHash = PasswordHasher.hash(password);

        if (!passwordHash.equals(userAtual.passwordHash())) {
            throw new IllegalArgumentException("Invalid password");
        }

        User userAtualizado = new User(
            userAtual.id(),
            name,
            email,
            userAtual.passwordHash()
        );

        dao.atualizarUsuario(userAtualizado);
    }

    public User login(String email, String password) {
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Email is required");
        }

        if (password == null || password.isBlank()) {
            throw new IllegalArgumentException("Password is required");
        }

        User user = dao.buscarPorEmail(email);
        String passwordHash = PasswordHasher.hash(password);

        if (!passwordHash.equals(user.passwordHash())) {
            throw new IllegalArgumentException("Invalid email or password");
        }

        return user;
    }

    
}
