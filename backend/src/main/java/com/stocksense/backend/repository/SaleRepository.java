package com.stocksense.backend.repository;

import com.stocksense.backend.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;

import java.util.*;
import java.time.Instant;

public interface SaleRepository extends JpaRepository<Sale, Long> {
    List<Sale> findTop100ByOrderByCreatedAtDescIdDesc();

    List<Sale> findByCreatedAtGreaterThanEqualAndCreatedAtLessThan(Instant start, Instant end);
}
