import { Kind } from '@prisma/client';

export function determineTransactionKind(description: string): Kind {
  const lowerDesc = description.toLowerCase();
  
  const incomeKeywords = [
    'deposit', 'credit', 'salary', 'payroll', 'direct dep',
    'payment from', 'payment received', 'refund', 'reimbursement',
    'reversal', 'transfer from', 'transfer in', 'interest',
    'dividend', 'cashback', 'cash back', 'reward', 'bonus',
    'commission', 'neft cr', 'imps cr', 'upi cr', 'rtgs cr',
    'credited', 'cr',
  ];
  
  const expenseKeywords = [
    'debit', 'purchase', 'payment to', 'withdrawal', 'atm',
    'pos', 'neft dr', 'imps dr', 'upi dr', 'rtgs dr',
    'debited', 'dr', 'emi', 'charge', 'fee',
  ];
  
  if (incomeKeywords.some(keyword => lowerDesc.includes(keyword))) {
    return 'income';
  }
  
  if (expenseKeywords.some(keyword => lowerDesc.includes(keyword))) {
    return 'expense';
  }
  
  return 'expense';
}

export function shouldSkipLine(line: string): boolean {
  const skipPatterns = [
    /^(bank|statement|account|page|sheet)/i,
    /period:/i,
    /\*{4}\d{4}/,
    /^(date|transaction|description|debit|credit|balance|amount)/i,
    /^(posted|pending|reference)/i,
    /^(beginning|ending|opening|closing|daily|monthly)\s*(balance|total)/i,
    /^(deposits?|withdrawals?)\s*total/i,
    /^[-=_\s]+$/,
    /^\s*$/,
    line.length < 10,
  ];
  
  return skipPatterns.some(pattern => {
    if (typeof pattern === 'boolean') return pattern;
    return pattern.test(line);
  });
}