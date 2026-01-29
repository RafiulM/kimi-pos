import { fetchJson, fetchApi } from '../../../shared/api/client';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'cashier';
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  name: string;
}

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    // Cookies are set automatically by better-auth via Set-Cookie header
    // with httpOnly flag (cannot be accessed by JavaScript for security)
    return fetchJson<AuthResponse>('/auth/sign-in/email', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  register: async (credentials: RegisterCredentials): Promise<AuthResponse> => {
    // Cookies are set automatically by better-auth via Set-Cookie header
    return fetchJson<AuthResponse>('/auth/sign-up/email', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  logout: async (): Promise<void> => {
    // better-auth will clear the cookies server-side
    await fetchApi('/auth/sign-out', { method: 'POST' });
  },

  getSession: async (): Promise<{ user: User } | null> => {
    try {
      return await fetchJson<{ user: User }>('/auth/session');
    } catch {
      return null;
    }
  },
};
