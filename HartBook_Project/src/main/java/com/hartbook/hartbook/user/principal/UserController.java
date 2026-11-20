package com.hartbook.hartbook.user.principal;

import com.hartbook.hartbook.user.application.UserService;
import com.hartbook.hartbook.user.domain.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/users")
public class UserController {

    @Autowired
    private UserService service;

    public record CreateUserRequest(String name, String email, String password) { }
    public record UserResponse(long id, String name, String email) { }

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
}
