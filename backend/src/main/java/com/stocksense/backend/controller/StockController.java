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
@RequestMapping("/api/stock")
public class StockController {
    private final InventoryService inventory;

    public StockController(InventoryService inventory) {
        this.inventory = inventory;
    }

    @GetMapping("/alerts")
    public List<ProductView> alerts() {
        return inventory.alerts();
    }

    @GetMapping("/movements")
    public List<MovementView> movements(@RequestParam(required = false) Long productId) {
        return inventory.movements(productId);
    }

    @PostMapping("/movements")
    @ResponseStatus(HttpStatus.CREATED)
    public MovementView move(@Valid @RequestBody MovementRequest r, @AuthenticationPrincipal Jwt jwt) {
        return inventory.move(r, Long.valueOf(jwt.getSubject()));
    }
}
