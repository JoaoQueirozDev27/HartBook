package com.hartbook.hartbook.shared.exception;

import java.util.Map;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {
 @ExceptionHandler(ResourceNotFoundException.class)
 ResponseEntity<Map<String,Object>> notFound(ResourceNotFoundException e){ return error(HttpStatus.NOT_FOUND,e.getMessage()); }
 @ExceptionHandler({IllegalArgumentException.class, IllegalStateException.class})
 ResponseEntity<Map<String,Object>> badRequest(RuntimeException e){ return error(HttpStatus.BAD_REQUEST,e.getMessage()); }
 @ExceptionHandler({ConflictException.class, DataIntegrityViolationException.class})
 ResponseEntity<Map<String,Object>> conflict(RuntimeException e){ return error(HttpStatus.CONFLICT,e.getMessage()); }
 private ResponseEntity<Map<String,Object>> error(HttpStatus s,String m){ return ResponseEntity.status(s).body(Map.of("status",s.value(),"message",m)); }
}
