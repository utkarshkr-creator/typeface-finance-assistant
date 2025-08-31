// validate.ts - generic Zod validation middleware
import { ZodObject, ZodError } from "zod";
import { Request, Response, NextFunction } from "express";

type Part = "body" | "query" | "params";

export function validate(schema: ZodObject, part: Part = "body") {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = schema.parse((req as any)[part]);
      (req as any)[part] = parsed; // replace with validated + normalized values
      next();
    } catch (err) {
      const e = err as ZodError;
      return res.status(400).json({
        message: "Validation error",
        issues: e.issues
      });
    }
  };
}