package com.hartbook.hartbook.ebook.domain;
import com.hartbook.hartbook.shared.validation.Validators;
public record Chapter(long id,long ebookId,String title,String content,int position){
    public Chapter{
        title=Validators.required(title,"title");
        content = Validators.required(content,"content");
        if(position<=0)
            throw new IllegalArgumentException("position must be positive");
        }
}
