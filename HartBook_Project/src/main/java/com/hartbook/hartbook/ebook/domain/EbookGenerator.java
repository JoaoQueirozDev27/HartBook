package com.hartbook.hartbook.ebook.domain; import java.util.List; 
public interface EbookGenerator { 
    List<Chapter> generate(Ebook ebook,List<String> sourceDocuments); 
}
