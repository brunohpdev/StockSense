package com.stocksense.backend.dto;

import com.stocksense.backend.domain.AppUser.Role;
import com.stocksense.backend.domain.StockMovement.Kind;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
public final class ApiDtos {
 private ApiDtos() {}
 public record LoginRequest(@NotBlank @Email @Size(max=160) String email,@NotBlank @Size(max=72) String password) {}
 public record UserRequest(@NotBlank @Size(max=100) String name,@NotBlank @Email @Size(max=160) String email,@NotBlank @Size(min=10,max=72) String password,@NotNull Role role) {}
 public record UserView(Long id,String name,String email,Role role) {}
 public record LoginResponse(String token,String tokenType,long expiresIn,UserView user) {}
 public record CategoryRequest(@NotBlank @Size(max=100) String name,@Size(max=500) String description) {}
 public record CategoryView(Long id,String name,String description) {}
 public record ProductRequest(@NotBlank @Size(max=120) String name,@NotBlank @Size(max=60) String sku,@NotNull @Positive Long categoryId,@NotNull @DecimalMin("0.01") @Digits(integer=10,fraction=2) BigDecimal price,@NotNull @Min(0) @Max(1000000000) Integer minStock) {}
 public record ProductView(Long id,String name,String sku,Long categoryId,String categoryName,BigDecimal price,int quantity,int minStock,boolean active,String stockStatus) {}
 public record MovementRequest(@NotNull @Positive Long productId,@NotNull Kind kind,@NotNull @Min(1) @Max(1000000) Integer quantity,@NotBlank @Size(max=250) String reason) {}
 public record MovementView(Long id,Long productId,String productName,Kind kind,int quantity,int balance,String reason,Instant createdAt,Long userId,Long saleId) {}
 public record SaleLine(@NotNull @Positive Long productId,@NotNull @Min(1) @Max(1000000) Integer quantity) {}
 public record SaleRequest(@NotEmpty @Size(max=100) List<@NotNull @Valid SaleLine> items) {}
 public record SaleItemView(Long productId,String productName,int quantity,BigDecimal unitPrice,BigDecimal subtotal) {}
 public record SaleView(Long id,Instant createdAt,BigDecimal total,Long userId,List<SaleItemView> items) {}
 public record DailyRevenue(String date,BigDecimal revenue) {}
 public record DashboardView(long activeProducts,int lowStockProducts,int monthlySales,BigDecimal monthlyRevenue,List<DailyRevenue> dailyRevenue,List<ProductView> alerts) {}
}
