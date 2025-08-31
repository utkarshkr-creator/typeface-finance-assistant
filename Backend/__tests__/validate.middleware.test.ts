import request from 'supertest';
import express from 'express';
import { z } from 'zod';
import { validate } from '../src/middlewares/validate';

const app = express();
app.use(express.json());

const schema = z.object({
  name: z.string().min(2),
  age: z.coerce.number().int().positive(),
});

app.post('/demo', validate(schema, 'body'), (req, res) => {
  // if we reach here, req.body is parsed/normalized
  res.json(req.body);
});

describe('validate middleware', () => {
  it('accepts valid body and normalizes types', async () => {
    const res = await request(app).post('/demo').send({ name: 'Al', age: '23' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ name: 'Al', age: 23 });
  });

  it('rejects invalid body with 400 + issues', async () => {
    const res = await request(app).post('/demo').send({ name: 'A', age: -1 });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Validation error');
    expect(Array.isArray(res.body.issues)).toBe(true);
  });
});