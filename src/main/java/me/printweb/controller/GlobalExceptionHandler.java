package me.printweb.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;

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

    // Trata erro de acesso negado do Spring Security (@PreAuthorize ou SecurityFilterChain)
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<?> handleAccessDeniedException(AccessDeniedException e) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(Map.of("error", "Acesso negado. Você não possui permissão para acessar este recurso."));
    }

    // Trata erro de autenticação do Spring Security
    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<?> handleAuthenticationException(AuthenticationException e) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "Não autorizado. Autenticação necessária."));
    }

    // Trata violações de integridade no banco de dados (ex: chaves únicas duplicadas)
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<?> handleDataIntegrityViolationException(DataIntegrityViolationException e) {
        logger.warn("Violação de integridade de dados: {}", e.getMessage());
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("error", "Já existe um registro com estes dados ou ocorreu uma violação de integridade."));
    }

    // Trata corpo de requisição malformado ou ausente
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<?> handleHttpMessageNotReadableException(HttpMessageNotReadableException e) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", "Corpo da requisição inválido ou malformado."));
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
