import request from 'supertest';

// ✅ Mock the exact modules your app imports BEFORE importing app
jest.mock('../src/middlewares/authMiddleware', () => ({
  authMiddleware: (req: any, _res: any, next: any) => { (req as any).userId = number(1); next(); }
}));

jest.mock('../src/services/transactionService', () => ({
  createTransaction: jest.fn(async (_userId: number, data: any) => {
    // sanitize any number so JSON serializes cleanly
    const sanitized: any = {};
    for (const [k, v] of Object.entries(data || {})) {
      sanitized[k] = typeof v === 'number' ? Number(v) : v;
    }
    return { id: 101, userId: 1, ...sanitized };
  }),
  listTransactions: jest.fn(async (_userId: number, _filters?: any) => ({
    items: [
      { id: 1, userId: 1, kind: 'expense', amount: 100, txDate: new Date('2025-08-10'), categoryId: 11, merchant: 'Cafe' }
    ],
    total: 1, page: 1, limit: 20
  })),
  expensesByCategory: jest.fn(async (_userId: number, _from?: string, _to?: string) => ([
    { categoryId: 11, category: 'Food', kind: 'expense', total: 123.45 },
    { categoryId: 12, category: 'Shopping', kind: 'expense', total: 77.00 }
  ])),
  expensesByDateForCategory: jest.fn(async (_userId: number, name: string, _f?: string, _t?: string, _g?: any) =>
    name.toLowerCase() === 'missing'
      ? { category: null, points: [] }
      : {
          category: { id: 11, name, kind: 'expense' },
          points: [{ date: '2025-08-01', total: 10.0 }, { date: '2025-08-02', total: 20.5 }]
        }
  ),
}));

// Optional: silence morgan logs in tests
jest.mock('morgan', () => () => (_req: any, _res: any, next: any) => next());

import app from '../src/app';

describe('/transactions routes (no Zod)', () => {
  it('POST /transactions – creates a transaction', async () => {
    const res = await request(app)
      .post('/transactions')
      .send({
        kind: 'expense',
        amount: 199.99,
        currency: 'INR',
        txDate: '2025-08-20',
        categoryId: '11', // string is fine; service mock sanitizes number
        merchant: 'Dominos',
        description: 'Pizza'
      });

    expect(res.status).toBe(200);
    expect(res.body.kind).toBe('expense');
    expect(res.body.amount).toBe(199.99);
  });

  it('GET /transactions – lists transactions (with query)', async () => {
    const res = await request(app)
      .get('/transactions')
      .query({ from: '2025-08-01', to: '2025-08-31', kind: 'expense', page: '1', limit: '10' });

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.items)).toBe(true);
    expect(res.body.total).toBe(1);
  });

  it('GET /transactions – lists transactions (no query)', async () => {
    const res = await request(app).get('/transactions');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.items)).toBe(true);
  });

  it('GET /transactions/by-category – grouped totals (no query)', async () => {
    const res = await request(app).get('/transactions/by-category');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body[0]).toHaveProperty('category', 'Food');
  });

  it('GET /transactions/by-category – grouped totals (with query)', async () => {
    const res = await request(app)
      .get('/transactions/by-category')
      .query({ from: '2025-08-01', to: '2025-08-31' });
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /transactions/by-category/:name/by-date – 404 when category not found', async () => {
    const res = await request(app)
      .get('/transactions/by-category/missing/by-date')
      .query({ from: '2025-08-01', to: '2025-08-31', granularity: 'day' });
    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/not found/i);
  });

  it('GET /transactions/by-category/:name/by-date – returns time-bucketed totals', async () => {
    const res = await request(app)
      .get('/transactions/by-category/Food/by-date')
      .query({ from: '2025-08-01', to: '2025-08-31', granularity: 'day' });
    expect(res.status).toBe(200);
    expect(res.body.category.name).toBe('Food');
    expect(Array.isArray(res.body.points)).toBe(true);
  });
});