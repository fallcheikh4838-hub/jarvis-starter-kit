export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: ApiError;
  meta?: ResponseMeta;
}

export interface ApiError {
  code: string;
  message: string;
  details?: any[];
}

export interface ResponseMeta {
  timestamp: string;
  request_id: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: Pagination;
}

export interface Pagination {
  cursor?: string;
  has_more: boolean;
  total?: number;
  page?: number;
  limit?: number;
}

export enum Currency {
  MRU = 'MRU',
  XOF = 'XOF',
  EUR = 'EUR',
  USD = 'USD'
}

export enum Language {
  FR = 'fr',
  AR = 'ar',
  WO = 'wo'
}

export enum UserRole {
  OWNER = 'owner',
  MANAGER = 'manager',
  CASHIER = 'cashier',
  VIEWER = 'viewer'
}

export interface BaseEntity {
  id: string;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date | null;
  version: number;
}

export interface TenantEntity extends BaseEntity {
  tenant_id: string;
}
