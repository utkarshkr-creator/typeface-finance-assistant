import pdf from 'pdf-parse';
import { Kind } from '@prisma/client';

interface ParsedTransaction {
  date: Date;
  description: string;
  amount: number;
  kind: Kind;
}

export async function parsePDFTransactions(buffer: Buffer): Promise<ParsedTransaction[]> {
  try {
    const data = await pdf(buffer);
    const text = data.text;
    
    // Split text into lines
    const lines = text.split('\n').filter(line => line.trim());
    
    const transactions: ParsedTransaction[] = [];
    
    // Common date patterns
    const dateRegex = /(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})|(\d{4}[-\/]\d{1,2}[-\/]\d{1,2})/;
    const amountRegex = /([\d,]+\.?\d*)/;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // Try to extract date
      const dateMatch = line.match(dateRegex);
      if (!dateMatch) continue;
      
      // Try to extract amount
      const amountMatches = line.match(new RegExp(amountRegex, 'g'));
      if (!amountMatches || amountMatches.length === 0) continue;
      
      // Parse date
      const dateStr = dateMatch[0];
      const date = parseDate(dateStr);
      if (!date || isNaN(date.getTime())) continue;
      
      // Extract description (text between date and amount)
      const dateIndex = line.indexOf(dateMatch[0]);
      const firstAmountIndex = line.search(/\$?[\d,]+\.?\d*/);
      const description = line.substring(dateIndex + dateMatch[0].length, firstAmountIndex).trim();
      
      // Determine transaction type based on amount columns or keywords
      // This is a simplified version - you may need to adjust based on your bank's PDF format
      let amount = 0;
      let kind: Kind = 'expense';
      
      if (amountMatches.length >= 2) {
        // Assuming: debit (expense) | credit (income)
        const debit = parseFloat(amountMatches[0].replace(/[$,]/g, ''));
        const credit = amountMatches.length > 1 ? parseFloat(amountMatches[1].replace(/[$,]/g, '')) : 0;
        
        if (credit > 0) {
          amount = credit;
          kind = 'income';
        } else if (debit > 0) {
          amount = debit;
          kind = 'expense';
        }
      } else {
        // Single amount column - determine by keywords or assume expense
        amount = parseFloat(amountMatches[0].replace(/[$,]/g, ''));
        
        // Check for income keywords
        const incomeKeywords = ['deposit', 'credit', 'salary', 'payment received', 'refund'];
        const lowerDesc = description.toLowerCase();
        if (incomeKeywords.some(keyword => lowerDesc.includes(keyword))) {
          kind = 'income';
        }
      }
      
      if (amount > 0 && description) {
        transactions.push({
          date,
          description,
          amount,
          kind
        });
      }
    }
    
    return transactions;
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error('Failed to parse PDF file');
  }
}

function parseDate(dateStr: string): Date {
  // Handle different date formats
  const formats = [
    /(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/, // MM-DD-YYYY or MM/DD/YYYY
    /(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/, // YYYY-MM-DD or YYYY/MM/DD
    /(\d{1,2})[-\/](\d{1,2})[-\/](\d{2})/,  // MM-DD-YY or MM/DD/YY
  ];
  
  for (const format of formats) {
    const match = dateStr.match(format);
    if (match) {
      if (match[0].startsWith('20') || match[0].startsWith('19')) {
        // YYYY-MM-DD format
        return new Date(`${match[1]}-${match[2]}-${match[3]}`);
      } else if (match[3].length === 4) {
        // MM-DD-YYYY format
        return new Date(`${match[3]}-${match[1]}-${match[2]}`);
      } else {
        // MM-DD-YY format
        const year = parseInt(match[3]) < 50 ? `20${match[3]}` : `19${match[3]}`;
        return new Date(`${year}-${match[1]}-${match[2]}`);
      }
    }
  }
  
  return new Date(dateStr); // Fallback to default parsing
}