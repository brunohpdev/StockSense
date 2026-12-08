package com.stocksense.backend.domain;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "stock_movement")
public class StockMovement {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @ManyToOne(optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    public Product product;
    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    public AppUser user;
    @ManyToOne
    @JoinColumn(name = "sale_id")
    public Sale sale;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    public Kind kind;
    @Column(nullable = false)
    public int quantity;
    @Column(nullable = false)
    public int balance;
    @Column(nullable = false, length = 250)
    public String reason;
    @Column(name = "created_at", nullable = false)
    public Instant createdAt;

    public enum Kind {IN, OUT, SALE}

    public StockMovement() {
    }
}
