package com.hartbook.hartbook.user.domain;

import com.hartbook.hartbook.shared.validation.Validators;

public record User(long id,String name,String email,String passwordHash){
    public User { 
        name=Validators.required(name,"name");
        email=Validators.required(email,"email"); 
        if(!email.contains("@")) throw new IllegalArgumentException("email is invalid"); 
        passwordHash=Validators.required(passwordHash,"passwordHash"); 
    }
}
