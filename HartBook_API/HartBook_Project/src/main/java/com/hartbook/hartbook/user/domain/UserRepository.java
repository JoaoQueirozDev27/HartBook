package com.hartbook.hartbook.user.domain;
public interface UserRepository { 
    User save(User user); 
    User findById(long id); 
    User findByEmail(String email); 
}
