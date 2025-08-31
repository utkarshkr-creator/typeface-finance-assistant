import { Kind } from '@prisma/client';

export interface ParsedTransaction {
  date: Date;
  description: string;
  amount: number;
  kind: Kind;
}

export type DocumentType = 'receipt' | 'bank_statement';
export interface TransactionPattern {
  regex: RegExp;
  handler: (match: RegExpMatchArray) => {
    date: string;
    description: string;
    amount: string;
    kind: Kind;
  };
}
export const KindValues = {
  income: "income" as Kind,
  expense: "expense" as Kind,
};

export interface ListTxFilters{
  from?: string; 
  to?: string; 
  kind?: "income" | "expense";
  categoryId?: number;
  q?: string;  
  page?: number;
  limit?: number;
  sort?: "txDate" | "-txDate";
};