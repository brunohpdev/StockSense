export type Role = 'ADMIN' | 'OPERATOR';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface LoginResponse {
  token: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

export interface Category {
  id: number;
  name: string;
  description: string | null;
}

export interface CategoryInput {
  name: string;
  description: string;
}

export type StockStatus = 'OK' | 'LOW' | 'OUT_OF_STOCK';

export interface ProductInput {
  name: string;
  sku: string;
  categoryId: number;
  price: number;
  minStock: number;
}

export interface Product extends ProductInput {
  id: number;
  categoryName: string;
  quantity: number;
  active: boolean;
  stockStatus: StockStatus;
}

export interface MovementInput {
  productId: number;
  kind: 'IN' | 'OUT';
  quantity: number;
  reason: string;
}

export interface Movement {
  id: number;
  productId: number;
  productName: string;
  kind: 'IN' | 'OUT' | 'SALE';
  quantity: number;
  balance: number;
  reason: string;
  createdAt: string;
  userId: number;
  saleId: number | null;
}

export interface SaleLine {
  productId: number;
  quantity: number;
}

export interface SaleItem extends SaleLine {
  productName: string;
  unitPrice: number;
  subtotal: number;
}

export interface Sale {
  id: number;
  createdAt: string;
  total: number;
  userId: number;
  items: SaleItem[];
}

export interface DashboardData {
  activeProducts: number;
  lowStockProducts: number;
  monthlySales: number;
  monthlyRevenue: number;

  dailyRevenue: {
    date: string;
    revenue: number;
  }[];

  alerts: Product[];
}

export interface UserInput {
  name: string;
  email: string;
  password: string;
  role: Role;
}