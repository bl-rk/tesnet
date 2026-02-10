
/**
 * BACKEND API CLIENT
 * Connects the frontend to the FastAPI Python server.
 */

import { User, Wallet, Transaction, ApiResponse } from './types';

const API_BASE_URL = 'http://192.168.0.165:8000';

const apiFetch = async <T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data.detail || 'Request failed' };
    }

    return { success: true, data };
  } catch (error) {
    console.error(`API Error (${endpoint}):`, error);
    return { success: false, error: 'Cannot connect to server. Please ensure backend.py is running.' };
  }
};

export const mockBackend = {
  // POST /auth/register
  register: async (email: string, password: string): Promise<ApiResponse<{user: User, wallet: Wallet}>> => {
    return apiFetch<{user: User, wallet: Wallet}>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  // POST /auth/login
  login: async (email: string, password: string): Promise<ApiResponse<{user: User, wallet: Wallet}>> => {
    return apiFetch<{user: User, wallet: Wallet}>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  // POST /transfer
  transfer: async (senderId: string, receiverAddress: string, amount: number): Promise<ApiResponse<Transaction>> => {
    return apiFetch<Transaction>('/transfer', {
      method: 'POST',
      body: JSON.stringify({
        sender_id: senderId,
        receiver_address: receiverAddress,
        amount: amount
      }),
    });
  },

  // GET /transactions/:userId
  getTransactions: async (userId: string): Promise<Transaction[]> => {
    const res = await apiFetch<Transaction[]>(`/transactions/${userId}`);
    return res.success && res.data ? res.data : [];
  },

  // GET /wallet/:userId
  getWallet: async (userId: string): Promise<ApiResponse<Wallet>> => {
    return apiFetch<Wallet>(`/wallet/${userId}`);
  }
};
