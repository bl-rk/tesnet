
export interface User {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  address: string;
}

export interface Transaction {
  id: string;
  senderId: string;
  senderEmail: string;
  receiverId: string;
  receiverEmail: string;
  amount: number;
  timestamp: string;
  status: 'completed' | 'failed' | 'pending';
  note?: string;
}

export interface AuthState {
  user: User | null;
  wallet: Wallet | null;
  isAuthenticated: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
