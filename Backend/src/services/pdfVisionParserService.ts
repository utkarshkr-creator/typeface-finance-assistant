import vision from '@google-cloud/vision';
import { ParsedTransaction } from '../utils/types';
import { detectDocumentType } from '../utils/documentDetector';
import { parseReceipt } from '../utils/receiptParser';
import { parseTextForTransactions } from '../utils/bankStatementParser';
import { debugParseFailure } from '../utils/debugUtils';

const visionClient = new vision.ImageAnnotatorClient();

export async function parsePDFWithVision(buffer: Buffer): Promise<ParsedTransaction[]> {
  console.log('=== Starting document parsing with Google Vision API ===');
  
  if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    console.log('Google Vision API not configured');
    throw new Error('OCR service not configured');
  }
  
  try {
    console.log('Calling Vision API for text detection...');
    
    const [result] = await visionClient.documentTextDetection({
      image: {
        content: buffer
      },
    });
    
    if (!result.textAnnotations || result.textAnnotations.length === 0) {
      console.log('No text found in document');
      return [];
    }
    
    const fullText = result.textAnnotations[0].description || '';
    console.log('Extracted text length:', fullText.length);
    console.log('First 500 chars:', fullText.substring(0, 500));
    
    const documentType = detectDocumentType(fullText);
    console.log('Detected document type:', documentType);
    
    if (documentType === 'receipt') {
      return parseReceipt(fullText);
    } else {
      return parseTextForTransactions(fullText);
    }
    
  } catch (error: any) {
    console.error('Vision API error:', error.message);
    throw new Error(`OCR failed: ${error.message}`);
  }
}

export async function testPDFParsing(buffer: Buffer): Promise<void> {
  console.log('\n=== TEST MODE: PDF PARSING ===\n');
  
  try {
    if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      try {
        console.log('Testing with Vision API...');
        const transactions = await parsePDFWithVision(buffer);
        console.log(`Vision API found ${transactions.length} transactions`);
        
        if (transactions.length > 0) {
          console.log('\nSample transactions:');
          transactions.slice(0, 5).forEach((tx, i) => {
            console.log(`${i + 1}. ${tx.date.toLocaleDateString()} - ${tx.description} - Rs.${tx.amount} (${tx.kind})`);
          });
        }
        
        if (transactions.length === 0) {
          const [result] = await visionClient.documentTextDetection({
            image: { content: buffer }
          });
          
          if (result.textAnnotations && result.textAnnotations.length > 0) {
            const fullText = result.textAnnotations[0].description || '';
            debugParseFailure(fullText);
          }
        }
      } catch (error) {
        console.error('Vision API test failed:', error);
      }
    }
    
    console.log('\nTesting with simple parser...');
    const pdfParse = await import('pdf-parse');
    const data = await pdfParse.default(buffer);
    
    console.log('PDF Info:');
    console.log('- Pages:', data.numpages);
    console.log('- Text length:', data.text.length);
    console.log('\nExtracted text (first 2000 chars):');
    console.log('------------------------');
    console.log(data.text.substring(0, 2000));
    console.log('------------------------\n');
    
  } catch (error) {
    console.error('Test failed:', error);
  }
}