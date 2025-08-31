import vision from '@google-cloud/vision';
import { PDFDocument } from 'pdf-lib';
import { Kind } from '@prisma/client';

const client = new vision.ImageAnnotatorClient();

export async function parsePDFWithVision(buffer: Buffer): Promise<ParsedTransaction[]> {
  try {
    // Convert PDF pages to images
    const pdfDoc = await PDFDocument.load(buffer);
    const pageCount = pdfDoc.getPageCount();
    
    const allTransactions: ParsedTransaction[] = [];
    
    for (let i = 0; i < pageCount; i++) {
      // Extract page as image
      const page = pdfDoc.getPage(i);
      // ... convert to image buffer
      
      // Use Google Vision API
      const [result] = await client.textDetection({
        image: { content: imageBuffer },
      });
      
      const detections = result.textAnnotations;
      const fullText = detections?.[0]?.description || '';
      
      // Parse transactions with better accuracy
      const transactions = parseVisionText(fullText);
      allTransactions.push(...transactions);
    }
    
    return allTransactions;
  } catch (error) {
    console.error('Vision API error:', error);
    throw new Error('Failed to parse PDF with Vision API');
  }
}