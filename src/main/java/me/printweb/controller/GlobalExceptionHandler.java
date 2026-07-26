package me.printweb.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Map;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger logger = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    // Trata erros de validação do Bean Validation (@Valid)
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<?> handleValidationException(MethodArgumentNotValidException e) {
        String errors = e.getBindingResult().getFieldErrors().stream()
                .map(err -> err.getField() + ": " + err.getDefaultMessage())
                .collect(Collectors.joining("; "));
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", errors));
    }

    // Trata exceções de negócio com prefixos de mensagem
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<?> handleRuntimeException(RuntimeException e) {
        String msg = e.getMessage();
        if (msg != null) {
            if (msg.startsWith("VALIDATION_ERROR: ")) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", msg.substring("VALIDATION_ERROR: ".length())));
            } else if (msg.startsWith("UNIQUE_CONSTRAINT_ERROR: ")) {
                return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", msg.substring("UNIQUE_CONSTRAINT_ERROR: ".length())));
            } else if (msg.startsWith("AUTH_ERROR: ")) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", msg.substring("AUTH_ERROR: ".length())));
            } else if (msg.startsWith("NOT_FOUND: ")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", msg.substring("NOT_FOUND: ".length())));
            }
        }
        
        logger.error("Erro interno não tratado: ", e);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", "Ocorreu um erro interno no servidor."));
    }
}
