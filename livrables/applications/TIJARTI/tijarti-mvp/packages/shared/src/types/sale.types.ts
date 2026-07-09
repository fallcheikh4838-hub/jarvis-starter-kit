import { TenantEntity, Currency } from './common.types';

export interface Sale extends TenantEntity {
  invoice_number: string;
  customer_id?: string | null;
  total_amount: number;
  paid_amount: number;
  currency: Currency;
  status: SaleStatus;
  payment_method?: PaymentMethod | null;
  notes?: string | null;
  sold_by?: string | null;
  sold_at: Date;
  items?: SaleItem[];
  customer?: any;
}

export enum SaleStatus {
  PENDING = 'pending',
  PAID = 'paid',
  PARTIAL = 'partial',
  CANCELLED = 'cancelled'
}

export enum PaymentMethod {
  CASH = 'cash',
  CREDIT = 'credit',
  MOBILE_MONEY = 'mobile_money',
  BANK_TRANSFER = 'bank_transfer',
  CHEQUE = 'cheque'
}

export interface SaleItem {
  id: string;
  sale_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  unit_cost?: number | null;
  subtotal: number;
  created_at: Date;
  product?: any;
}

export interface CreateSaleData {
  customer_id?: string;
  items: CreateSaleItemData[];
  payment_method?: PaymentMethod;
  paid_amount?: number;
  notes?: string;
  sold_at?: Date;
}

export interface CreateSaleItemData {
  product_id: string;
  quantity: number;
  unit_price: number;
}

export interface Payment extends TenantEntity {
  sale_id?: string | null;
  customer_id?: string | null;
  amount: number;
  currency: Currency;
  method: PaymentMethod;
  reference?: string | null;
  notes?: string | null;
  received_by?: string | null;
  received_at: Date;
}

export interface CreatePaymentData {
  sale_id?: string;
  customer_id?: string;
  amount: number;
  method: PaymentMethod;
  reference?: string;
  notes?: string;
  received_at?: Date;
}
