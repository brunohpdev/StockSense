package com.stocksense.backend.repository;

import com.stocksense.backend.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;

import java.util.*;
import java.time.Instant;

public interface ProductRepository extends JpaRepository<Product, Long> {
    boolean existsBySku(String sku);

    boolean existsBySkuAndIdNot(String sku, Long id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Product p where p.id = :id")
    Optional<Product> lockById(@Param("id") Long id);

    @Query("select p from Product p where p.active = true and p.quantity <= p.minStock order by p.quantity, p.id")
    List<Product> lowStock();

    List<Product> findAllByOrderByNameAsc();

    long countByActiveTrue();
}
