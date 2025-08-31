import { DocumentType } from './types';

export function detectDocumentType(text: string): DocumentType {
  const lowerText = text.toLowerCase();
  
  const receiptIndicators = [
    'receipt', 'invoice', 'bill', 'subtotal', 'tax',
    'thank you for', 'store #', 'cashier', 'served by'
  ];
  
  const bankIndicators = [
    'statement', 'account number', 'routing number',
    'beginning balance', 'ending balance', 'deposits', 'withdrawals'
  ];
  
  const receiptScore = receiptIndicators.filter(indicator => lowerText.includes(indicator)).length;
  const bankScore = bankIndicators.filter(indicator => lowerText.includes(indicator)).length;
  
  return receiptScore > bankScore ? 'receipt' : 'bank_statement';
}