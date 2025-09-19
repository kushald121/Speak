
export interface RegisterRequest {
  email: string;
  password: string;
  institutionId: number;
}

export interface AuthResponse {
  token: string;
  pseudoId: string;
}
