package com.stocksense.backend.service;

import com.stocksense.backend.domain.*;
import com.stocksense.backend.dto.ApiDtos.*;

import java.math.BigDecimal;

final class Views {
    private Views() {
    }

    static UserView user(AppUser u) {
        return new UserView(u.id, u.name, u.email, u.role);
    }

    static CategoryView category(Category c) {
        return new CategoryView(c.id, c.name, c.description);
    }

    static ProductView product(Product p) {
        return new ProductView(p.id, p.name, p.sku, p.category.id, p.category.name, p.price, p.quantity, p.minStock, p.active, p.quantity == 0 ? "OUT_OF_STOCK" : p.quantity <= p.minStock ? "LOW" : "OK");
    }

    static MovementView movement(StockMovement m) {
        return new MovementView(m.id, m.product.id, m.product.name, m.kind, m.quantity, m.balance, m.reason, m.createdAt, m.user.id, m.sale == null ? null : m.sale.id);
    }

    static SaleItemView item(SaleItem i) {
        return new SaleItemView(i.product.id, i.productName, i.quantity, i.unitPrice, i.unitPrice.multiply(BigDecimal.valueOf(i.quantity)));
    }
}
