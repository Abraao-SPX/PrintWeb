package me.printweb.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(Exception.class)
    public ResponseEntity<?> handleException(Exception e) {
        String msg = e.getMessage();
        if (msg != null) {
            if (msg.startsWith("VALIDATION_ERROR:")) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", msg.replace("VALIDATION_ERROR: ", "")));
            } else if (msg.startsWith("UNIQUE_CONSTRAINT_ERROR:")) {
                return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", msg.replace("UNIQUE_CONSTRAINT_ERROR: ", "")));
            } else if (msg.startsWith("AUTH_ERROR:")) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", msg.replace("AUTH_ERROR: ", "")));
            } else if (msg.startsWith("NOT_FOUND:")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", msg.replace("NOT_FOUND: ", "")));
            }
        }
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", "Erro interno no servidor"));
    }
}
