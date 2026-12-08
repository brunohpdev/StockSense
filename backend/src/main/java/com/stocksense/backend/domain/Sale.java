package com.stocksense.backend.domain;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "sale")
public class Sale {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    public AppUser user;
    @Column(name = "created_at", nullable = false)
    public Instant createdAt;
    @Column(nullable = false, precision = 19, scale = 2)
    public BigDecimal total;

    public Sale() {
    }
}
