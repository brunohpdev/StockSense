package com.stocksense.backend.service;

import com.stocksense.backend.domain.*;
import com.stocksense.backend.domain.StockMovement.Kind;
import com.stocksense.backend.dto.ApiDtos.*;
import com.stocksense.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@Service
public class SalesService {
    private final SaleRepository sales;
    private final SaleItemRepository items;
    private final InventoryService inventory;
    private final AuthService auth;

    public SalesService(SaleRepository sales, SaleItemRepository items, InventoryService inventory, AuthService auth) {
        this.sales = sales;
        this.items = items;
        this.inventory = inventory;
        this.auth = auth;
    }

    @Transactional
    public SaleView create(SaleRequest request, Long userId) {
        AppUser user = auth.require(userId);
        Map<Long, Integer> quantities = new TreeMap<>();
        for (SaleLine line : request.items()) quantities.merge(line.productId(), line.quantity(), Integer::sum);
        Map<Product, Integer> locked = new LinkedHashMap<>();
        BigDecimal total = BigDecimal.ZERO;
        for (var entry : quantities.entrySet()) {
            Product p = inventory.lock(entry.getKey());
            int qty = entry.getValue();
            if (!p.active) throw ApiException.conflict("Produto inativo: " + p.sku);
            if (p.quantity < qty) throw ApiException.conflict("Estoque insuficiente para " + p.sku + ".");
            locked.put(p, qty);
            total = total.add(p.price.multiply(BigDecimal.valueOf(qty)));
        }
        if (total.compareTo(new BigDecimal("99999999999999999.99")) > 0)
            throw ApiException.badRequest("Valor da venda excede o limite.");
        Sale sale = new Sale();
        sale.user = user;
        sale.total = total;
        sale.createdAt = Instant.now();
        sales.save(sale);
        List<SaleItemView> result = new ArrayList<>();
        for (var entry : locked.entrySet()) {
            Product p = entry.getKey();
            int qty = entry.getValue();
            SaleItem i = new SaleItem();
            i.sale = sale;
            i.product = p;
            i.productName = p.name;
            i.quantity = qty;
            i.unitPrice = p.price;
            items.save(i);
            inventory.record(p, user, sale, Kind.SALE, qty, "Venda #" + sale.id);
            result.add(Views.item(i));
        }
        return new SaleView(sale.id, sale.createdAt, sale.total, user.id, result);
    }

    private SaleView view(Sale s) {
        return new SaleView(s.id, s.createdAt, s.total, s.user.id, items.findBySaleIdOrderByIdAsc(s.id).stream().map(Views::item).toList());
    }

    @Transactional(readOnly = true)
    public List<SaleView> list() {
        return sales.findTop100ByOrderByCreatedAtDescIdDesc().stream().map(this::view).toList();
    }

    @Transactional(readOnly = true)
    public SaleView get(Long id) {
        return view(sales.findById(id).orElseThrow(() -> ApiException.notFound("Venda não encontrada.")));
    }
}
