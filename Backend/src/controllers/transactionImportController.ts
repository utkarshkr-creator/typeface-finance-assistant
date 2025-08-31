import { Request, Response } from 'express';
import { importTransactionsFromPDF } from '../services/transactionImportService';

export async function importTransactions(req: Request, res: Response) {
  console.log("Import controller called");
  
  try {
    if (!req.file) {
      return res.status(400).json({ 
        error: 'No file uploaded'
      });
    }

    console.log("import: file mimetype=", req.file.mimetype, " size=", req.file.size);

    // Get userId and ensure it's a number
    let userId = (req as any).userId ?? (req as any).uid;
    
    if (!userId && req.query.userId) {
      userId = req.query.userId;
    }
    const userIdNum = typeof userId === 'string' ? parseInt(userId, 10) : userId;
    
    if (!userIdNum || isNaN(userIdNum)) {
      return res.status(401).json({ 
        error: 'Unauthorized: userId missing or invalid',
        debug: {
          receivedUserId: userId,
          type: typeof userId
        }
      });
    }

    console.log("Processing file for userId:", userIdNum, "type:", typeof userIdNum);
    const result = await importTransactionsFromPDF(userIdNum, req.file.buffer);
    
    res.json({
      success: true,
      ...result
    });
  } catch (error: any) {
    console.error('Import error:', error);
    
    // Error handling remains the same...
    return res.status(500).json({
      error: 'Failed to import transactions',
      message: error?.message || 'Unknown error',
    });
  }
}