package com.hartbook.hartbook.organization.principal;

import com.hartbook.hartbook.organization.application.OrganizationService;
import com.hartbook.hartbook.organization.domain.Organization;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/organizations")
public class OrganizationController {

    @Autowired
    private OrganizationService service;

    public record CreateOrganizationRequest(String name) { }
    public record AddUserRequest(long userId) { }

    @PostMapping
    public ResponseEntity<Organization> create(@RequestBody CreateOrganizationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request.name()));
    }

    @GetMapping("/{id}")
    public Organization find(@PathVariable long id) {
        return service.find(id);
    }

    @PostMapping("/{id}/users")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void add(@PathVariable long id, @RequestBody AddUserRequest request) {
        service.addUser(id, request.userId());
    }
}
