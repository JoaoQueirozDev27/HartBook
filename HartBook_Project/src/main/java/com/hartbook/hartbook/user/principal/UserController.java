package com.hartbook.hartbook.user.principal;

import com.hartbook.hartbook.user.application.UserService;
import com.hartbook.hartbook.user.domain.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PutMapping;


@RestController
@RequestMapping("/users")
public class UserController {

    @Autowired
    private UserService service;

    public record CreateUserRequest(String name, String email, String password) { }
    public record UserResponse(long id, String name, String email) { }
    public record UserLoginResponse(long id, String name, String email, long organizationId) { }
    public record DeleteUserRequest(long id) {}
    public record UpdateUserRequest(String name, String email) { }
    public record LoginRequest(String email, String password) { }

    @PostMapping
    public ResponseEntity<UserResponse> create(@RequestBody CreateUserRequest request) {
        User user = service.create(request.name(), request.email(), request.password());
        UserResponse response = new UserResponse(user.id(), user.name(), user.email());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{id}")
    public UserResponse find(@PathVariable long id) {
        User user = service.find(id);
        return new UserResponse(user.id(), user.name(), user.email());
    }

    @DeleteMapping
    public ResponseEntity<Void> deletarUsuario(
            @RequestBody DeleteUserRequest request) {

        service.deletarUsuario(request.id());

        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}")
public ResponseEntity<Void> atualizarUsuario(
        @PathVariable long id,
        @RequestBody UpdateUserRequest request) {

    service.atualizarUsuario(
        id,
        request.name(),
        request.email()
    );

    return ResponseEntity.noContent().build();
}

    @PostMapping("/login")
    public ResponseEntity<UserLoginResponse> login(@RequestBody LoginRequest request) {
        User user = service.login(request.email(), request.password());
        long organizationId = service.buscarOrganizationIdPorUsuario(user.id());

        UserLoginResponse response = new UserLoginResponse(
            user.id(),
            user.name(),
            user.email(),
            organizationId
        );

        return ResponseEntity.ok(response);
    }
}
