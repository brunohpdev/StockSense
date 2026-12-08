package com.stocksense.backend.service;

import com.stocksense.backend.domain.*;
import com.stocksense.backend.domain.StockMovement.Kind;
import com.stocksense.backend.dto.ApiDtos.*;
import com.stocksense.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;

@Service
public class InventoryService {
    private final CategoryRepository categories;
    private final ProductRepository products;
    private final StockMovementRepository movements;
    private final AuthService auth;

    public InventoryService(CategoryRepository categories, ProductRepository products, StockMovementRepository movements, AuthService auth) {
        this.categories = categories;
        this.products = products;
        this.movements = movements;
        this.auth = auth;
    }

    private Category category(Long id) {
        return categories.findById(id).orElseThrow(() -> ApiException.notFound("Categoria não encontrada."));
    }

    private Product product(Long id) {
        return products.findById(id).orElseThrow(() -> ApiException.notFound("Produto não encontrado."));
    }

    Product lock(Long id) {
        return products.lockById(id).orElseThrow(() -> ApiException.notFound("Produto não encontrado."));
    }

    @Transactional(readOnly = true)
    public List<CategoryView> categories() {
        return categories.findAllByOrderByNameAsc().stream().map(Views::category).toList();
    }

    @Transactional
    public CategoryView createCategory(CategoryRequest r) {
        if (categories.existsByNameIgnoreCase(r.name().trim())) throw ApiException.conflict("Categoria já cadastrada.");
        Category c = new Category();
        c.name = r.name().trim();
        c.description = r.description();
        return Views.category(categories.save(c));
    }

    @Transactional
    public CategoryView updateCategory(Long id, CategoryRequest r) {
        Category c = category(id);
        if (categories.existsByNameIgnoreCaseAndIdNot(r.name().trim(), id))
            throw ApiException.conflict("Categoria já cadastrada.");
        c.name = r.name().trim();
        c.description = r.description();
        return Views.category(c);
    }

    @Transactional
    public void deleteCategory(Long id) {
        categories.delete(category(id));
        categories.flush();
    }

    @Transactional(readOnly = true)
    public List<ProductView> products(String search, Boolean active, Long categoryId) {
        String q = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        return products.findAllByOrderByNameAsc().stream().filter(p -> (active == null || p.active == active) && (categoryId == null || categoryId.equals(p.category.id)) && (p.name.toLowerCase(Locale.ROOT).contains(q) || p.sku.toLowerCase(Locale.ROOT).contains(q))).map(Views::product).toList();
    }

    @Transactional(readOnly = true)
    public ProductView getProduct(Long id) {
        return Views.product(product(id));
    }

    @Transactional(readOnly = true)
    public List<ProductView> alerts() {
        return products.lowStock().stream().map(Views::product).toList();
    }

    private String sku(String value) {
        return value.trim().toUpperCase(Locale.ROOT);
    }

    private void fill(Product p, ProductRequest r) {
        p.name = r.name().trim();
        p.sku = sku(r.sku());
        if (p.sku.length() > 60) throw ApiException.badRequest("SKU muito longo.");
        p.category = category(r.categoryId());
        p.price = r.price();
        p.minStock = r.minStock();
    }

    @Transactional
    public ProductView createProduct(ProductRequest r) {
        if (products.existsBySku(sku(r.sku()))) throw ApiException.conflict("SKU já cadastrado.");
        Product p = new Product();
        fill(p, r);
        return Views.product(products.save(p));
    }

    @Transactional
    public ProductView updateProduct(Long id, ProductRequest r) {
        Product p = lock(id);
        if (products.existsBySkuAndIdNot(sku(r.sku()), id)) throw ApiException.conflict("SKU já cadastrado.");
        fill(p, r);
        return Views.product(p);
    }

    @Transactional
    public ProductView setActive(Long id, boolean active) {
        Product p = lock(id);
        p.active = active;
        return Views.product(p);
    }

    @Transactional(readOnly = true)
    public List<MovementView> movements(Long productId) {
        return (productId == null ? movements.findTop100ByOrderByCreatedAtDescIdDesc() : movements.findTop100ByProductIdOrderByCreatedAtDescIdDesc(productId)).stream().map(Views::movement).toList();
    }

    @Transactional
    public MovementView move(MovementRequest r, Long userId) {
        if (r.kind() == Kind.SALE) throw ApiException.badRequest("Use o endpoint de vendas.");
        Product p = lock(r.productId());
        if (!p.active && r.kind() == Kind.IN) throw ApiException.conflict("Produto inativo não pode receber entrada.");
        return Views.movement(record(p, auth.require(userId), null, r.kind(), r.quantity(), r.reason().trim()));
    }

    StockMovement record(Product p, AppUser user, Sale sale, Kind kind, int quantity, String reason) {
        long balance = (long) p.quantity + (kind == Kind.IN ? quantity : -quantity);
        if (balance < 0) throw ApiException.conflict("Estoque insuficiente para " + p.sku + ".");
        if (balance > 1000000000L) throw ApiException.badRequest("Limite de estoque excedido.");
        p.quantity = (int) balance;
        StockMovement m = new StockMovement();
        m.product = p;
        m.user = user;
        m.sale = sale;
        m.kind = kind;
        m.quantity = quantity;
        m.balance = p.quantity;
        m.reason = reason;
        m.createdAt = Instant.now();
        return movements.save(m);
    }
}
