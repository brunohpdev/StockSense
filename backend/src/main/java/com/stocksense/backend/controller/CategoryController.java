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
@RequestMapping("/api/categories")
public class CategoryController {
    private final InventoryService inventory;

    public CategoryController(InventoryService inventory) {
        this.inventory = inventory;
    }

    @GetMapping
    public List<CategoryView> list() {
        return inventory.categories();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public CategoryView create(@Valid @RequestBody CategoryRequest r) {
        return inventory.createCategory(r);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public CategoryView update(@PathVariable Long id, @Valid @RequestBody CategoryRequest r) {
        return inventory.updateCategory(id, r);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Long id) {
        inventory.deleteCategory(id);
    }
}
