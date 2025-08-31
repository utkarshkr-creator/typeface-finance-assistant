// src/app.ts
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import transactionRoutes from './routes/transactionRoutes';

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.use('/transactions', transactionRoutes);

export default app;