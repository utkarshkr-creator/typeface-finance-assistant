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

export interface ListTxFilters {
  from?: string;
  to?: string;
  kind?: string;
  categoryId?: number;
  q?: string;
  cursor?: string;
  limit?: number;
  direction?: 'next' | 'prev';
}


export interface CursorPaginationParams {
  cursor?: string;
  limit?: number;
  direction?: 'next' | 'prev';
}

export interface CursorPaginationResult<T> {
  items: T[];
  pagination: {
    hasNextPage: boolean;
    hasPrevPage: boolean;
    nextCursor: string | null;
    prevCursor: string | null;
    limit: number;
    totalCount?: number; // Optional, can be expensive for large datasets
  };
}