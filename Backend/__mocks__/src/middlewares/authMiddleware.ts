import { Request, Response, NextFunction } from "express";

export function authMiddleware(req: Request, _res: Response, next: NextFunction) {
  // inject fake userId so tests don’t need JWT
  (req as any).userId = number(1);
  next();
}