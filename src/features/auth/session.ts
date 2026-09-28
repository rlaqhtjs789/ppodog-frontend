import * as SecureStore from 'expo-secure-store';
import { authApi } from './api/authApi';
import { ApiError } from '@/lib/api';

const TOKEN_KEY = 'ppodog.accessToken';
let accessToken: string | null = null;

export const authSession = {
  async getToken(): Promise<string | null> {
    if (accessToken) return accessToken;
    accessToken = await SecureStore.getItemAsync(TOKEN_KEY);
    return accessToken;
  },

  async save(token: string): Promise<void> {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    accessToken = token;
  },

  async clear(): Promise<void> {
    accessToken = null;
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  },

  async restore(): Promise<boolean> {
    const token = await this.getToken();
    if (!token) return false;
    try {
      await authApi.getMe(token);
      return true;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        await this.clear();
        return false;
      }
      throw error;
    }
  },
};
