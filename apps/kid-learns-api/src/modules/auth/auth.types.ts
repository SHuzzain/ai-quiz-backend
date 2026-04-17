import type { AppRole } from "./auth.repository";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  name: string;
  role: AppRole;
}

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  role: AppRole;
  avatarUrl?: string;
  grade?: number;
  createdAt: string;
  lastActiveAt: string;
}

export interface AuthResult {
  token: string;
  user: PublicUser;
}
