package com.hartbook.hartbook.user.api;
import com.hartbook.hartbook.user.application.UserService; import com.hartbook.hartbook.user.domain.User; import org.springframework.http.*; import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/users") public class UserController {
 private final UserService service; public UserController(UserService service){this.service=service;}
 public record CreateUserRequest(String name,String email,String password){} public record UserResponse(long id,String name,String email){}
 @PostMapping public ResponseEntity<UserResponse> create(@RequestBody CreateUserRequest r){User u=service.create(r.name(),r.email(),r.password());return ResponseEntity.status(HttpStatus.CREATED).body(new UserResponse(u.id(),u.name(),u.email()));}
 @GetMapping("/{id}") public UserResponse find(@PathVariable long id){User u=service.find(id);return new UserResponse(u.id(),u.name(),u.email());}
}
