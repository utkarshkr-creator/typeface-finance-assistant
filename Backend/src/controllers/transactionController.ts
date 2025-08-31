// src/controllers/transactionController.ts
import { Request, Response } from "express";
import * as TxService from "../services/transactionService";
import { ListTxFilters } from "../utils/types";

export async function create(req: Request, res: Response) {
  const userId:number = req.body.userId;
  const tx = await TxService.createTransaction(userId, req.body);
  return res.json(tx);
}

// controllers/transactionController.ts
export const list = async (req: Request, res: Response) => {
  try {
    const userId = Number(req.query.userId);
    
    const filters: ListTxFilters = {
      from: req.query.startDate as string,
      to: req.query.endDate as string,
      kind: req.query.kind as string,
      categoryId: req.query.categoryId ? parseInt(req.query.categoryId as string) : undefined,
      q: req.query.q as string,
      cursor: req.query.cursor as string,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
      direction: (req.query.direction as 'next' | 'prev') || 'next'
    };

    const result = await TxService.listTransactionsCursor(userId, filters);

    res.json({
      success: true,
      ...result
    });

  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch transactions'
    });
  }
};

export async function byCategory(req: Request, res: Response) {
  const userId = Number(req.query.userId);
  const q = req.query as any;
  const from = q.from ?? q.startDate;
  const to = q.to ?? q.endDate;
  const stats = await TxService.expensesByCategory(userId, from, to);
  return res.json(stats);
}

export async function byCategoryByDate(req: Request, res: Response) {
  const userId = Number(req.query.userId);
  const name = (req.params as any).name as string;
  const q = req.query as any;
  const from = q.from ?? q.startDate;
  const to = q.to ?? q.endDate;
  const granularity = q.granularity;
  const out = await TxService.expensesByDateForCategory(userId, name, from, to, granularity);
  if (!out.category) return res.status(404).json({ message: `Category '${name}' not found` });
  return res.json(out);
}

export async function update(req: Request, res: Response) {
  const userId = Number(req.body.userId);
  const id = ((req.params as any).id);
  const tx = await TxService.updateTransaction(userId, id, req.body);
  return res.json(tx);
}

export async function remove(req: Request, res: Response) {
  const userId = Number(req.query.userId)
  const id = Number((req.params as any).id);
  console.log(userId,id);
  const tx=await TxService.deleteTransaction(userId, id);
  return res.json(tx);
}