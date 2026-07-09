import { TenantEntity } from './common.types';

export interface Customer extends TenantEntity {
  name: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  notes?: string | null;
  credit_limit: number;
  current_balance?: number;
}

export interface CreateCustomerData {
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  notes?: string;
  credit_limit?: number;
}

export interface UpdateCustomerData {
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
  notes?: string;
  credit_limit?: number;
}

export interface CustomerBalance {
  customer_id: string;
  total_sales: number;
  total_paid: number;
  balance: number;
  last_purchase?: Date | null;
}
