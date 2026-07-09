import { BaseEntity, UserRole } from './common.types';

export interface User extends BaseEntity {
  email: string;
  phone?: string | null;
  full_name: string;
  role: UserRole;
  locale: string;
  last_login_at?: Date | null;
  email_verified_at?: Date | null;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  full_name: string;
  phone?: string;
  locale?: string;
}

export interface JWTPayload {
  sub: string;
  email: string;
  tenant_id?: string;
  role: UserRole;
  exp: number;
}
