package com.stocksense.backend.domain;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "product")
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @ManyToOne(optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    public Category category;
    @Column(nullable = false, length = 120)
    public String name;
    @Column(nullable = false, unique = true, length = 60)
    public String sku;
    @Column(nullable = false, precision = 12, scale = 2)
    public BigDecimal price;
    @Column(nullable = false)
    public int quantity;
    @Column(name = "min_stock", nullable = false)
    public int minStock;
    @Column(nullable = false)
    public boolean active = true;

    public Product() {
    }
}
