import { ParsedTransaction, TransactionPattern } from '../utils/types';
import { parseDate } from '../utils/dateParser';
import { shouldSkipLine, determineTransactionKind } from '../utils/transactionUtils';
import { Kind } from '@prisma/client';

export function parseTextForTransactions(text: string): ParsedTransaction[] {
  console.log('Parsing as bank statement...');
  
  const transactions: ParsedTransaction[] = [];
  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    if (shouldSkipLine(line)) continue;
    
    const transaction = parseTransactionLine(line, lines, i);
    if (transaction) {
      transactions.push(transaction);
    }
  }
  
  return transactions;
}

function parseTransactionLine(line: string, allLines: string[], currentIndex: number): ParsedTransaction | null {
  const patterns: TransactionPattern[] = [
    {
      regex: /^(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})\s+(.+?)\s+([\d,]+\.?\d*)$/,
      handler: (match) => ({
        date: match[1],
        description: match[2],
        amount: match[3],
        kind: determineTransactionKind(match[2])
      })
    },
    {
      regex: /^(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})\s+(.+?)\s+([\d,]+\.?\d*)\s+([\d,]+\.?\d*)$/,
      handler: (match) => {
        const debit = parseFloat(match[3].replace(/,/g, '') || '0');
        const credit = parseFloat(match[4].replace(/,/g, '') || '0');
        
        return {
          date: match[1],
          description: match[2],
          amount: credit > 0 ? credit.toString() : debit.toString(),
          kind: credit > 0 ? 'income' as Kind : 'expense' as Kind
        };
      }
    },
    {
      regex: /^(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})\s+(.+?)\s+([-+]?[\d,]+\.?\d*)$/,
      handler: (match) => {
        const amountStr = match[3];
        const isNegative = amountStr.startsWith('-');
        const amount = amountStr.replace(/[-+,]/g, '');
        
        return {
          date: match[1],
          description: match[2],
          amount: amount,
          kind: isNegative ? 'expense' as Kind : 'income' as Kind
        };
      }
    },
    {
      regex: /^(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})\s+(.+?)\s+(?:Rs\.?|₹)?\s*([\d,]+\.?\d*)$/,
      handler: (match) => ({
        date: match[1],
        description: match[2],
        amount: match[3],
        kind: determineTransactionKind(match[2])
      })
    }
  ];
  
  for (const pattern of patterns) {
    const match = line.match(pattern.regex);
    if (match) {
      const result = pattern.handler(match);
      
      const date = parseDate(result.date);
      if (!date) continue;
      
      const description = result.description.trim();
      if (description.length < 3) continue;
      
      const amount = parseFloat(result.amount.replace(/,/g, ''));
      if (amount <= 0 || amount > 1000000) continue;
      
      return { date, description, amount, kind: result.kind };
    }
  }
  
  return checkMultiLineTransaction(line, allLines, currentIndex);
}

function checkMultiLineTransaction(line: string, allLines: string[], currentIndex: number): ParsedTransaction | null {
  if (currentIndex < allLines.length - 1) {
    const dateMatch = line.match(/^(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})$/);
    if (dateMatch) {
      const nextLine = allLines[currentIndex + 1];
      const amountMatch = nextLine.match(/(.+?)\s+([\d,]+\.?\d*)$/);
      
      if (amountMatch) {
        const date = parseDate(dateMatch[1]);
        if (date) {
          return {
            date,
            description: amountMatch[1].trim(),
            amount: parseFloat(amountMatch[2].replace(/,/g, '')),
            kind: determineTransactionKind(amountMatch[1])
          };
        }
      }
    }
  }
  
  return null;
}