package com.stocksense.backend.domain;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "sale_item")
public class SaleItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @ManyToOne(optional = false)
    @JoinColumn(name = "sale_id", nullable = false)
    public Sale sale;
    @ManyToOne(optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    public Product product;
    @Column(name = "product_name", nullable = false, length = 120)
    public String productName;
    @Column(nullable = false)
    public int quantity;
    @Column(name = "unit_price", nullable = false, precision = 12, scale = 2)
    public BigDecimal unitPrice;

    public SaleItem() {
    }
}
