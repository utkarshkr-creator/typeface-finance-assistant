// src/controllers/transactionController.ts
import { Request, Response } from "express";
import * as TxService from "../services/transactionService";

export async function create(req: Request, res: Response) {
  const userId:number = req.body.userId;
  const tx = await TxService.createTransaction(userId, req.body);
  return res.json(tx);
}

export async function list(req: Request, res: Response) {
  const userId = Number(req.query.userId);
  const q = req.query as any;
  const filters = {
    from: q.from ?? q.startDate,
    to: q.to ?? q.endDate,
    kind: q.kind,
    categoryId: q.categoryId ?(q.categoryId) : undefined,
    q: q.q,
    page: q.page ? Number(q.page) : undefined,
    limit: q.limit ? Number(q.limit) : undefined,
    sort: q.sort,
  } as any;
  const txs = await TxService.listTransactions(userId, filters);
  return res.json(txs);
}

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