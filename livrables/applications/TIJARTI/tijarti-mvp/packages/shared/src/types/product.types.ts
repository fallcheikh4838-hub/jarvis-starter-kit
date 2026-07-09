import { TenantEntity } from './common.types';

export interface Product extends TenantEntity {
  sku?: string | null;
  name: string;
  description?: string | null;
  category_id?: string | null;
  unit: ProductUnit;
  has_stock: boolean;
  image_url?: string | null;
  category?: ProductCategory | null;
  current_stock?: number;
  last_unit_cost?: number;
}

export enum ProductUnit {
  UNIT = 'unit',
  KG = 'kg',
  G = 'g',
  L = 'l',
  ML = 'ml',
  M = 'm',
  CM = 'cm',
  BOX = 'box',
  PACK = 'pack'
}

export interface ProductCategory extends TenantEntity {
  name: string;
  parent_id?: string | null;
}

export interface CreateProductData {
  sku?: string;
  name: string;
  description?: string;
  category_id?: string;
  unit?: ProductUnit;
  has_stock?: boolean;
  image_url?: string;
}

export interface UpdateProductData {
  sku?: string;
  name?: string;
  description?: string;
  category_id?: string;
  unit?: ProductUnit;
  has_stock?: boolean;
  image_url?: string;
}

export interface ProductWithStock extends Product {
  current_stock: number;
  last_unit_cost: number;
  total_value: number;
}
