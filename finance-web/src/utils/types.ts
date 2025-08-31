
export interface User {
  id: number;
  email: string;
  name: string;
  avatar?: string;
}

export interface AuthResponse {
  token: string;
  userId: number;
  user?: User; // Add full user object
}

export interface RegisterForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}
  
  export interface Transaction {
    id: number;
    userId: number;
    kind: 'income' | 'expense';
    amount: string | number;
    txDate: string;
    categoryId: number;
    merchant?: string;
    description?: string;
    category?: Category;
    receiptId?: number | null;
    createdAt: string;
  }
  
  export interface Category {
    id: number;
    name: string;
  }
  
  export interface TransactionForm {
    kind: 'income' | 'expense';
    amount: number;
    txDate: string;
    categoryId: number;
    merchant?: string;
    description?: string;
  }
  
  export interface SummaryData {
    categoryTotals: Array<{
      category: string;
      total: number;
    }>;
    timeSeriesData: Array<{
      date: string;
      [category: string]: number | string;
    }>;
  }
  
  export interface OAuthProvider {
    name: string;
    icon: string;
    authUrl: string;
  }