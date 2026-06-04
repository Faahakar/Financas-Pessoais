export type TransactionType = 'income' | 'expense';

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
  icon?: string;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  date: string;
  categoryId?: string;
  category?: Category;
  createdAt: string;
}

export interface Summary {
  income: number;
  expense: number;
  balance: number;
}

export interface MonthlyData {
  month: number;
  income: number;
  expense: number;
}

export interface CategoryData {
  categoryId: string;
  categoryName: string;
  color: string;
  type: TransactionType;
  total: number;
}
