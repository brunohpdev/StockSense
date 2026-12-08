package com.stocksense.backend.service;

import com.stocksense.backend.domain.Sale;
import com.stocksense.backend.dto.ApiDtos.*;
import com.stocksense.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.*;
import java.math.BigDecimal;
import java.util.*;

@Service
public class DashboardService {
    private final ProductRepository products;
    private final SaleRepository sales;
    private static final ZoneId ZONE = ZoneId.of("America/Sao_Paulo");

    public DashboardService(ProductRepository products, SaleRepository sales) {
        this.products = products;
        this.sales = sales;
    }

    @Transactional(readOnly = true)
    public DashboardView summary() {
        LocalDate today = LocalDate.now(ZONE);
        LocalDate first = today.withDayOfMonth(1);
        List<Sale> month = sales.findByCreatedAtGreaterThanEqualAndCreatedAtLessThan(first.atStartOfDay(ZONE).toInstant(), first.plusMonths(1).atStartOfDay(ZONE).toInstant());
        Map<LocalDate, BigDecimal> totals = new LinkedHashMap<>();
        for (LocalDate day = first; !day.isAfter(today); day = day.plusDays(1)) totals.put(day, BigDecimal.ZERO);
        BigDecimal revenue = BigDecimal.ZERO;
        for (Sale sale : month) {
            revenue = revenue.add(sale.total);
            LocalDate day = sale.createdAt.atZone(ZONE).toLocalDate();
            totals.computeIfPresent(day, (k, v) -> v.add(sale.total));
        }
        List<ProductView> alerts = products.lowStock().stream().map(Views::product).toList();
        return new DashboardView(products.countByActiveTrue(), alerts.size(), month.size(), revenue, totals.entrySet().stream().map(e -> new DailyRevenue(e.getKey().toString(), e.getValue())).toList(), alerts);
    }
}
