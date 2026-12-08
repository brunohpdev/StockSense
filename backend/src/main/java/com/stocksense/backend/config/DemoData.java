package com.stocksense.backend.config;

import com.stocksense.backend.dto.ApiDtos.*;
import com.stocksense.backend.domain.StockMovement.Kind;
import com.stocksense.backend.repository.*;
import com.stocksense.backend.service.*;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;

@Component
@Profile("demo")
public class DemoData {
    private final CategoryRepository categories;
    private final AppUserRepository users;
    private final InventoryService inventory;
    private final SalesService sales;

    public DemoData(CategoryRepository categories, AppUserRepository users,
                    InventoryService inventory, SalesService sales) {
        this.categories = categories;
        this.users = users;
        this.inventory = inventory;
        this.sales = sales;
    }

    public void seed(String email) {
        if (categories.count() != 0) return;
        Long admin = users.findByEmail(email.trim().toLowerCase(Locale.ROOT)).orElseThrow().id;
        Long c = inventory.createCategory(new CategoryRequest("Eletrônicos", "Produtos de demonstração")).id();
        Long a = inventory.createProduct(new ProductRequest("Notebook", "NOTE-001", c, new BigDecimal("3500.00"), 5)).id();
        Long b = inventory.createProduct(new ProductRequest("Mouse", "MOUSE-001", c, new BigDecimal("89.90"), 10)).id();
        Long d = inventory.createProduct(new ProductRequest("Monitor", "MON-001", c, new BigDecimal("899.00"), 4)).id();
        inventory.move(new MovementRequest(a, Kind.IN, 20, "Estoque inicial demo"), admin);
        inventory.move(new MovementRequest(b, Kind.IN, 8, "Estoque inicial demo"), admin);
        inventory.move(new MovementRequest(d, Kind.IN, 12, "Estoque inicial demo"), admin);
        sales.create(new SaleRequest(List.of(new SaleLine(a, 1), new SaleLine(b, 2))), admin);
    }
}
