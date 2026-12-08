package com.stocksense.backend.controller;

import com.stocksense.backend.dto.ApiDtos.*;
import com.stocksense.backend.service.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/sales")
public class SaleController {
    private final SalesService sales;

    public SaleController(SalesService sales) {
        this.sales = sales;
    }

    @GetMapping
    public List<SaleView> list() {
        return sales.list();
    }

    @GetMapping("/{id}")
    public SaleView get(@PathVariable Long id) {
        return sales.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SaleView create(@Valid @RequestBody SaleRequest r, @AuthenticationPrincipal Jwt jwt) {
        return sales.create(r, Long.valueOf(jwt.getSubject()));
    }
}
