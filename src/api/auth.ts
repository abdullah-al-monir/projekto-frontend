import type { AuthResponse, User } from '../types';
import { apiClient } from './client';

interface LoginPayload {
  email: string;
  password: string;
}

interface RegisterPayload {
  token: string;
  name: string;
  password: string;
}

interface InvitePayload {
  email: string;
  role: 'MANAGER' | 'STAFF';
}

export const authApi = {
  login: async (payload: LoginPayload) => {
    const { data } = await apiClient.post<{ status: string; data: AuthResponse }>(
      '/auth/login',
      payload
    );
    return data.data;
  },

  registerViaInvite: async (payload: RegisterPayload) => {
    const { data } = await apiClient.post<{ status: string; data: AuthResponse }>(
      '/auth/register-via-invite',
      payload
    );
    return data.data;
  },

  inviteUser: async (payload: InvitePayload) => {
    const { data } = await apiClient.post('/auth/invite', payload);
    return data;
  },

  getCurrentUser: async () => {
    const { data } = await apiClient.get<{ status: string; data: { user: User } }>(
      '/auth/me'
    );
    return data.data.user;
  },
};

export default authApi;