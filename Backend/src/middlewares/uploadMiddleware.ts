import multer from 'multer';
import { Request, Response, NextFunction } from 'express';

// Add logging middleware to see what's coming in
export const logUploadRequest = (req: Request, res: Response, next: NextFunction) => {
  console.log('=== Upload Request Debug ===');
  console.log('Method:', req.method);
  console.log('URL:', req.url);
  console.log('Headers:', req.headers);
  console.log('Content-Type:', req.get('content-type'));
  console.log('Body:', req.body);
  console.log('Files:', (req as any).files);
  console.log('File:', (req as any).file);
  console.log('===========================');
  next();
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    console.log('=== Multer FileFilter ===');
    console.log('File received:', {
      fieldname: file.fieldname,
      originalname: file.originalname,
      mimetype: file.mimetype,
      encoding: file.encoding,
    });
    
    const allowedMimes = [
      'application/pdf',
      'image/jpeg',
      'image/jpg',
      'image/png'
    ];
    
    if (allowedMimes.includes(file.mimetype)) {
      console.log('File type accepted:', file.mimetype);
      cb(null, true);
    } else {
      console.log('File type rejected:', file.mimetype);
      cb(new Error(`Invalid file type: ${file.mimetype}. Allowed: PDF, JPG, PNG`));
    }
  },
});

export const uploadPDF = upload.single('file');

// Enhanced error handling middleware
export const handleMulterError = (err: any, req: Request, res: Response, next: NextFunction) => {
  console.log('=== Multer Error Handler ===');
  console.log('Error type:', err?.constructor?.name);
  console.log('Error message:', err?.message);
  console.log('Error code:', err?.code);
  console.log('Full error:', err);
  
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large. Maximum size is 10MB.' });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({ error: `Unexpected field name. Expected 'file', got '${err.field}'` });
    }
    return res.status(400).json({ error: `Upload error: ${err.message}` });
  } else if (err) {
    return res.status(400).json({ error: err.message || 'File upload failed' });
  }
  next();
};