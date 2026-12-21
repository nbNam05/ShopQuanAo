export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string | null;
}

export interface Category {
  id: number;
  name: string;
  description?: string | null;
}

export interface Product {
  id: number;
  categoryId: number;
  name: string;
  sku: string;
  price: number;
  brand?: string | null;
}