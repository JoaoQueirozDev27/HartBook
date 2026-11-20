package com.hartbook.hartbook.ebook.domain; import com.hartbook.hartbook.shared.validation.Validators; 
public record ColorScheme(String name,String hex)
{ public ColorScheme{name=Validators.required(name,"colorName");hex=Validators.hex(hex);} }
