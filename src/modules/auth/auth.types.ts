export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResult {
  token: string;
}
