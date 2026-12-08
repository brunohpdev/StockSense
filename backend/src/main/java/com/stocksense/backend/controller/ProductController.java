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
@RequestMapping("/api/products")
public class ProductController {
    private final InventoryService inventory;

    public ProductController(InventoryService inventory) {
        this.inventory = inventory;
    }

    @GetMapping
    public List<ProductView> list(@RequestParam(required = false) String search, @RequestParam(required = false) Boolean active, @RequestParam(required = false) Long categoryId) {
        return inventory.products(search, active, categoryId);
    }

    @GetMapping("/{id}")
    public ProductView get(@PathVariable Long id) {
        return inventory.getProduct(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public ProductView create(@Valid @RequestBody ProductRequest r) {
        return inventory.createProduct(r);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ProductView update(@PathVariable Long id, @Valid @RequestBody ProductRequest r) {
        return inventory.updateProduct(id, r);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ProductView deactivate(@PathVariable Long id) {
        return inventory.setActive(id, false);
    }

    @PutMapping("/{id}/activate")
    @PreAuthorize("hasRole('ADMIN')")
    public ProductView activate(@PathVariable Long id) {
        return inventory.setActive(id, true);
    }
}
