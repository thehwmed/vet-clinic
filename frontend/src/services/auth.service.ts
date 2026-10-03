import api from './api';
import { User } from '../types';

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export const authService = {
  async login(email: string, password: string):Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/login', { email, password });
    if (response.data.access_token) {
      localStorage.setItem('vet_clinic_token', response.data.access_token);
      localStorage.setItem('vet_clinic_user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  async register(data: any): Promise<User> {
    const response = await api.post<User>('/auth/register', data);
    return response.data;
  },

  async getMe(): Promise<User> {
    const response = await api.get<User>('/auth/me');
    localStorage.setItem('vet_clinic_user', JSON.stringify(response.data));
    return response.data;
  },

  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('vet_clinic_user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch {
        return null;
      }
    }
    return null;
  },

  logout(): void {
    localStorage.removeItem('vet_clinic_token');
    localStorage.removeItem('vet_clinic_user');
    window.location.href = '/login';
  }
};
