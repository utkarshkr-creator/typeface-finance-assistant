import { Request, Response, NextFunction } from "express";

export function createTxMiddleware(req: Request, res: Response, next: NextFunction) {
  const { userId, amount, txDate, categoryId } = req.body;

  if (userId === undefined) {
    return res.status(400).json({ message: "userId is required" });
  }
  if (typeof userId !== 'number') {
    return res.status(400).json({ message: "userId must be a number" });
  }
  if (!amount) {
    return res.status(400).json({ message: "amount is required" });
  }
  if (!txDate) {
    return res.status(400).json({ message: "date is required" });
  }
  if (!categoryId) {
    return res.status(400).json({ message: "kind is required (income or expense)" });
  }

  next();
}

/**
 * Middleware for listing transactions.
 * Validates: `userId` in the query parameters.
 */
export function listTxMiddleware(req: Request, res: Response, next: NextFunction) {
  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ message: "userId query parameter is required" });
  }
  if (isNaN(Number(userId))) {
    return res.status(400).json({ message: "userId must be a valid number" });
  }

  next();
}

/**
 * Middleware for `expensesByCategory`.
 * Validates: `userId` in the query parameters.
 * Corrected to make date ranges optional, as the service provides a default.
 */
export function byCategoryMiddleware(req: Request, res: Response, next: NextFunction) {
  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ message: "userId query parameter is required" });
  }
  if (isNaN(Number(userId))) {
    return res.status(400).json({ message: "userId must be a valid number" });
  }

  // Date checks removed as the service layer handles default values (last 30 days)
  next();
}

/**
 * Middleware for `expensesByDateForCategory`.
 * Validates: `userId` in query and `name` in params.
 * Corrected to make date ranges and granularity optional, as the service provides defaults.
 */
export function byCategoryByDateMiddleware(req: Request, res: Response, next: NextFunction) {
    const { userId } = req.query;
    const { name } = req.params;

    if (!userId) {
        return res.status(400).json({ message: "userId query parameter is required" });
    }
    if (isNaN(Number(userId))) {
        return res.status(400).json({ message: "userId must be a valid number" });
    }
    if (!name) {
        return res.status(400).json({ message: "Category 'name' URL parameter is required" });
    }

    // Date and granularity checks removed as the service layer handles default values
    next();
}

/**
 * Middleware for updating a transaction.
 * Validates: `userId` in the body and `id` in the URL parameters.
 */
export function updateTxMiddleware(req: Request, res: Response, next: NextFunction) {
  const { userId } = req.body;
  const { id } = req.params;

  if (userId === undefined) {
    return res.status(400).json({ message: "userId is required in the body" });
  }
  if (typeof userId !== 'number') {
    return res.status(400).json({ message: "userId must be a number" });
  }
  if (!id) {
    return res.status(400).json({ message: "Transaction id is required as a URL parameter" });
  }
  if (isNaN(Number(id))) {
    return res.status(400).json({ message: "Transaction id must be a valid number" });
  }

  next();
}

/**
 * Middleware for deleting a transaction.
 * Validates: `userId` in the query and `id` in the URL parameters.
 */
export function removeTxMiddleware(req: Request, res: Response, next: NextFunction) {
  const { userId } = req.query;
  const { id } = req.params;

  if (!userId) {
    return res.status(400).json({ message: "userId query parameter is required" });
  }
  if (isNaN(Number(userId))) {
    return res.status(400).json({ message: "userId must be a valid number" });
  }
  if (!id) {
    return res.status(400).json({ message: "Transaction id is required as a URL parameter" });
  }
  if (isNaN(Number(id))) {
    return res.status(400).json({ message: "Transaction id must be a valid number" });
  }

  next();
}
