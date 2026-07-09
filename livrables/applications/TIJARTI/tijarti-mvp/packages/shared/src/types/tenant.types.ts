import { BaseEntity, UserRole } from './common.types';

export interface Tenant extends BaseEntity {
  name: string;
  slug: string;
  owner_id: string;
  settings: TenantSettings;
  subscription_plan: SubscriptionPlan;
  subscription_expires_at?: Date | null;
}

export interface TenantSettings {
  currency: string;
  locale: string;
  timezone: string;
  fiscal_year_start?: string;
  low_stock_threshold?: number;
  invoice_prefix?: string;
  invoice_number_start?: number;
}

export enum SubscriptionPlan {
  FREE = 'free',
  STARTER = 'starter',
  PROFESSIONAL = 'professional',
  ENTERPRISE = 'enterprise'
}

export interface TenantMember {
  id: string;
  tenant_id: string;
  user_id: string;
  role: UserRole;
  permissions: string[];
  created_at: Date;
}

export interface CreateTenantData {
  name: string;
  settings?: Partial<TenantSettings>;
}

export interface UpdateTenantData {
  name?: string;
  settings?: Partial<TenantSettings>;
}
