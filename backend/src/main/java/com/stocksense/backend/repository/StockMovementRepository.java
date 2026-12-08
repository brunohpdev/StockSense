package com.stocksense.backend.repository;

import com.stocksense.backend.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;

import java.util.*;
import java.time.Instant;

public interface StockMovementRepository extends JpaRepository<StockMovement, Long> {
    List<StockMovement> findTop100ByOrderByCreatedAtDescIdDesc();

    List<StockMovement> findTop100ByProductIdOrderByCreatedAtDescIdDesc(Long productId);
}
