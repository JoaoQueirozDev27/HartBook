package com.hartbook.hartbook.user.application;
import com.hartbook.hartbook.user.domain.*;
import com.hartbook.hartbook.shared.security.PasswordHasher;
import com.hartbook.hartbook.shared.exception.*;
import org.springframework.stereotype.Service;

@Service 
public class UserService {
    private final UserRepository repo; 
    public UserService(UserRepository repo){
        this.repo=repo;
    }
    
    public User create(String name,String email,String password){ 
        if(password==null||password.length()<6) 
            throw new IllegalArgumentException("password must have at least 6 characters"); 

        try{
            repo.findByEmail(email);
            throw new ConflictException("Email already exists");
        }
        catch(ResourceNotFoundException ignored){} 
        
        return repo.save(new User(0,name,email,PasswordHasher.hash(password))); 
    }
    public User find(long id){return repo.findById(id);}
}
