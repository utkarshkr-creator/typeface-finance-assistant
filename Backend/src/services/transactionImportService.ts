import { prisma } from '../config/prisma';
import { parseCommonBankFormats } from './simplePdfParserService';
import { parsePDFWithVision } from './pdfVisionParserService';
import { Kind } from '@prisma/client';

interface ImportResult {
  count: number;
  imported: number;
  skipped: number;
  errors: string[];
}

export async function importTransactionsFromPDF(
  userId: number | string,
  buffer: Buffer
): Promise<ImportResult> {
  const userIdNum = typeof userId === 'string' ? parseInt(userId, 10) : userId;
  
  if (isNaN(userIdNum)) {
    throw new Error('Invalid userId provided');
  }

  const result: ImportResult = {
    count: 0,
    imported: 0,
    skipped: 0,
    errors: []
  };

  try {
    console.log('Starting PDF import for user:', userIdNum);
    
    // First try simple parser (faster for text-based PDFs)
    console.log('Trying simple PDF parser...');
    let parsedTransactions = await parseCommonBankFormats(buffer);
    
    // If simple parser found no transactions, try Vision API
    if (parsedTransactions.length === 0 && process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      console.log('Simple parser found no transactions, trying Google Vision API...');
      try {
        parsedTransactions = await parsePDFWithVision(buffer);
        console.log(`Vision API found ${parsedTransactions.length} transactions`);
      } catch (visionError) {
        console.error('Vision API error:', visionError);
        result.errors.push('Failed to process with OCR. The document might be corrupted.');
      }
    }
    
    result.count = parsedTransactions.length;
    console.log(`Total found ${parsedTransactions.length} potential transactions`);
    
    if (parsedTransactions.length === 0) {
      result.errors.push('No transactions found. Please check the PDF format or try a different file.');
      return result;
    }

    // Get categories for mapping
    const categories = await prisma.category.findMany();
    
    // Import transactions
    for (const tx of parsedTransactions) {
      try {
        // Check for duplicates
        const existing = await prisma.transaction.findFirst({
          where: {
            userId: userIdNum,
            amount: tx.amount,
            txDate: {
              gte: new Date(tx.date.getTime() - 24 * 60 * 60 * 1000),
              lte: new Date(tx.date.getTime() + 24 * 60 * 60 * 1000),
            },
            OR: [
              { description: { contains: tx.description.substring(0, 20) } },
              { merchant: { contains: tx.description.substring(0, 20) } }
            ]
          }
        });

        if (existing) {
          console.log(`Skipping duplicate: ${tx.description}`);
          result.skipped++;
          continue;
        }

        // Determine category
        const categoryId = determineCategoryId(tx.description, tx.kind, categories);

        // Create transaction
        await prisma.transaction.create({
          data: {
            userId: userIdNum,
            kind: tx.kind,
            amount: tx.amount,
            txDate: tx.date,
            description: tx.description.substring(0, 255),
            categoryId,
            merchant: extractMerchant(tx.description).substring(0, 100)
          }
        });

        console.log(`Imported: ${tx.date.toLocaleDateString()} - ${tx.description} - $${tx.amount}`);
        result.imported++;
      } catch (error: any) {
        console.error(`Failed to import: ${tx.description}`, error.message);
        result.errors.push(`${tx.description.substring(0, 30)}...`);
      }
    }

    return result;
  } catch (error: any) {
    console.error('PDF import error:', error);
    throw new Error(`Import failed: ${error.message}`);
  }
}

// ... rest of the functions remain the same

function determineCategoryId(description: string, kind: Kind, categories: any[]): number {
  const lowerDesc = description.toLowerCase();
  
  const categoryMappings: Record<string, string[]> = {
    'Food': ['restaurant', 'food', 'pizza', 'coffee', 'lunch', 'dinner', 'starbucks', 'mcdonald', 'subway'],
    'Shopping': ['amazon', 'walmart', 'target', 'store', 'shop', 'ebay'],
    'Transport': ['uber', 'lyft', 'gas', 'parking', 'shell', 'chevron'],
    'Bills': ['electric', 'water', 'internet', 'phone', 'rent', 'utility'],
    'Health': ['pharmacy', 'doctor', 'hospital', 'medical', 'cvs', 'walgreens'],
    'Entertainment': ['movie', 'netflix', 'spotify', 'game', 'steam'],
    'Salary': ['salary', 'payroll', 'direct deposit', 'wages'],
    'Freelance': ['freelance', 'contract', 'consulting', 'client'],
    'Investments': ['dividend', 'interest', 'investment', 'trading']
  };
  
  for (const [categoryName, keywords] of Object.entries(categoryMappings)) {
    if (keywords.some(keyword => lowerDesc.includes(keyword))) {
      const category = categories.find(c => c.name === categoryName && c.kind === kind);
      if (category) return category.id;
    }
  }
  
  // Default category
  const defaultCategory = categories.find(c => 
    c.kind === kind && (c.name === 'Other' || c.name === 'General')
  ) || categories.find(c => c.kind === kind);
  
  return defaultCategory?.id || (kind === 'expense' ? 1 : 7);
}

function extractMerchant(description: string): string {
  let merchant = description;
  
  // Clean up common patterns
  merchant = merchant.replace(/\b\d{4,}\b/g, '').trim(); // Remove long numbers
  merchant = merchant.replace(/\#\d+/g, '').trim(); // Remove #numbers
  merchant = merchant.replace(/\*+/g, '').trim(); // Remove asterisks
  
  // Take first part before separators
  const parts = merchant.split(/[-–—|]/);
  if (parts.length > 0) {
    merchant = parts[0].trim();
  }
  
  return merchant;
}