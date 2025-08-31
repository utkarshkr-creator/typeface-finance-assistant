import pdf from 'pdf-parse';
import { Kind } from '@prisma/client';

interface ParsedTransaction {
  date: Date;
  description: string;
  amount: number;
  kind: Kind;
}

export async function parseCommonBankFormats(buffer: Buffer): Promise<ParsedTransaction[]> {
  console.log('=== Simple PDF Parser ===');
  
  try {
    const data = await pdf(buffer);
    const text = data.text;
    
    console.log('PDF text length:', text.length);
    console.log('First 500 chars:', text.substring(0, 500));
    
    // Parse the text
    const transactions = parseGenericFormat(text);
    
    console.log(`Parsed ${transactions.length} transactions`);
    return transactions;
    
  } catch (error) {
    console.error('Simple parser error:', error);
    return [];
  }
}

function parseGenericFormat(text: string): ParsedTransaction[] {
  const transactions: ParsedTransaction[] = [];
  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  console.log(`Processing ${lines.length} lines`);
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Skip headers, footers, and non-transaction lines
    if (shouldSkipLine(line)) {
      continue;
    }
    
    // Look for transaction patterns
    const transaction = parseTransactionLine(line);
    if (transaction) {
      console.log(`Parsed transaction: ${transaction.date.toLocaleDateString()} - ${transaction.description} - $${transaction.amount}`);
      transactions.push(transaction);
    }
  }
  
  return transactions;
}

function shouldSkipLine(line: string): boolean {
  const skipPatterns = [
    // Skip headers and metadata
    /^(page|sheet|statement|bank|account)/i,
    /period:/i,
    /\*{4}\d{4}/, // Account numbers like ****1234
    /^account\s*number/i,
    /^routing\s*number/i,
    /http:\/\//i, // URLs
    /^\d{2}\/\d{2}\/\d{2},/, // Timestamp like "30/08/25, 11:34"
    
    // Skip column headers
    /^(date|transaction|description|debit|credit|balance|amount)/i,
    /DateDescriptionDebitCredit/i, // Concatenated headers
    
    // Skip summary lines
    /^(beginning|ending|daily|monthly|opening|closing)\s*balance/i,
    /^(total|subtotal|summary)/i,
    
    // Skip separators and formatting
    /^[-=_\s]+$/,
    /^\s*$/,
    
    // Skip if too short
    line.length < 15,
  ];
  
  return skipPatterns.some(pattern => {
    if (typeof pattern === 'boolean') return pattern;
    return pattern.test(line);
  });
}

function parseTransactionLine(line: string): ParsedTransaction | null {
  // Handle concatenated format where there's no space between date, description, and amount
  // Example: "01/02/2024STARBUCKS COFFEE #1234$5.45"
  
  // Pattern for concatenated format
  const concatenatedPattern = /^(\d{1,2}\/\d{1,2}\/\d{2,4})([A-Z].+?)(\$[\d,]+\.?\d*)$/;
  const match = line.match(concatenatedPattern);
  
  if (match) {
    const [_, dateStr, description, amountStr] = match;
    
    // Parse date
    const date = parseDate(dateStr);
    if (!date) return null;
    
    // Clean amount
    const amount = parseFloat(amountStr.replace(/[$,]/g, ''));
    if (amount <= 0 || amount > 1000000) return null;
    
    // Determine transaction type
    const kind = determineTransactionKind(description);
    
    console.log(`Matched concatenated format: ${dateStr} | ${description} | ${amountStr}`);
    
    return {
      date,
      description: description.trim(),
      amount,
      kind
    };
  }
  
  // Try other patterns for lines with spaces
  const patterns = [
    // Standard format with spaces
    /^(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})\s+(.+?)\s+\$?([\d,]+\.?\d*)$/,
    // With separate debit/credit
    /^(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})\s+(.+?)\s+\$?([\d,]+\.?\d*)\s+\$?([\d,]+\.?\d*)$/,
  ];
  
  for (const pattern of patterns) {
    const match = line.match(pattern);
    if (match) {
      const date = parseDate(match[1]);
      if (!date) continue;
      
      const description = match[2].trim();
      if (description.length < 3) continue;
      
      let amount = 0;
      let kind: Kind = 'expense';
      
      if (match.length === 5) {
        // Debit/Credit format
        const debit = parseFloat(match[3].replace(/[$,]/g, '') || '0');
        const credit = parseFloat(match[4].replace(/[$,]/g, '') || '0');
        
        if (credit > 0) {
          amount = credit;
          kind = 'income';
        } else if (debit > 0) {
          amount = debit;
        }
      } else {
        // Single amount
        amount = parseFloat(match[3].replace(/[$,]/g, ''));
        kind = determineTransactionKind(description);
      }
      
      if (amount > 0) {
        return { date, description, amount, kind };
      }
    }
  }
  
  return null;
}

function parseDate(dateStr: string): Date | null {
  if (!dateStr) return null;
  
  const cleaned = dateStr.trim();
  
  // Date formats to try
  const formats = [
    // MM/DD/YYYY or MM-DD-YYYY
    {
      pattern: /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/,
      parse: (m: RegExpMatchArray) => {
        const month = parseInt(m[1]);
        const day = parseInt(m[2]);
        const year = parseInt(m[3]);
        return new Date(year, month - 1, day);
      }
    },
    // MM/DD/YY or MM-DD-YY
    {
      pattern: /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2})$/,
      parse: (m: RegExpMatchArray) => {
        const month = parseInt(m[1]);
        const day = parseInt(m[2]);
        const year = parseInt(m[3]) < 50 ? 2000 + parseInt(m[3]) : 1900 + parseInt(m[3]);
        return new Date(year, month - 1, day);
      }
    },
  ];
  
  for (const format of formats) {
    const match = cleaned.match(format.pattern);
    if (match) {
      try {
        const date = format.parse(match);
        
        // Validate the date
        if (!isNaN(date.getTime())) {
          const now = new Date();
          const tenYearsAgo = new Date(now.getFullYear() - 10, 0, 1);
          
          if (date <= now && date >= tenYearsAgo) {
            return date;
          }
        }
      } catch (error) {
        continue;
      }
    }
  }
  
  return null;
}

function determineTransactionKind(description: string): Kind {
  const lowerDesc = description.toLowerCase();
  
  const incomeKeywords = [
    'deposit',
    'credit',
    'salary',
    'payroll',
    'direct dep',
    'payment from',
    'payment received',
    'refund',
    'reimbursement',
    'transfer from',
    'transfer in',
    'interest earned',
    'interest paid',
    'dividend',
    'cashback',
    'cash back',
    'reward',
    'bonus',
    'commission',
    'income',
    'freelance payment',
  ];
  
  // Check for income indicators
  for (const keyword of incomeKeywords) {
    if (lowerDesc.includes(keyword)) {
      return 'income';
    }
  }
  
  // Default to expense
  return 'expense';
}