package com.stocksense.backend.controller;

import com.stocksense.backend.service.ApiException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.time.Instant;
import java.util.*;

@RestControllerAdvice
public class ApiErrorHandler {
    record ErrorBody(Instant timestamp, int status, String message, Map<String, String> fields) {
    }

    private ResponseEntity<ErrorBody> error(HttpStatus status, String message, Map<String, String> fields) {
        return ResponseEntity.status(status).body(new ErrorBody(Instant.now(), status.value(), message, fields));
    }

    @ExceptionHandler(ApiException.class)
    public ResponseEntity<ErrorBody> business(ApiException e) {
        return error(e.status, e.getMessage(), Map.of());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorBody> validation(MethodArgumentNotValidException e) {
        Map<String, String> fields = new LinkedHashMap<>();
        e.getBindingResult().getFieldErrors().forEach(f -> fields.putIfAbsent(f.getField(), f.getDefaultMessage()));
        return error(HttpStatus.BAD_REQUEST, "Dados inválidos.", fields);
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    public ResponseEntity<ErrorBody> bad(Exception e) {
        return error(HttpStatus.BAD_REQUEST, "Formato de requisição inválido.", Map.of());
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ErrorBody> conflict(DataIntegrityViolationException e) {
        return error(HttpStatus.CONFLICT, "Registro duplicado ou vinculado a outros dados.", Map.of());
    }
}
