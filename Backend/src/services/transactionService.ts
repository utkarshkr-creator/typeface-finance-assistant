// transaction.service.ts
import { prisma } from "../config/prisma";
export type ListTxFilters = {
  from?: string; 
  to?: string; 
  kind?: "income" | "expense";
  categoryId?: number;
  q?: string;  
  page?: number;
  limit?: number;
  sort?: "txDate" | "-txDate";
};

export async function createTransaction(userId: number, data: any) {
  const payload: any = { userId, ...data };
  if (typeof payload.amount === "string") payload.amount = Number(payload.amount);
  if (payload.categoryId != null) payload.categoryId = Number(payload.categoryId);
  if (payload.txDate != null) payload.txDate = normalizeTxDate(payload.txDate);
  return prisma.transaction.create({ data: payload });
}

export async function listTransactions(userId: number, filters: ListTxFilters = {}) {
  const { from, to, kind, categoryId, q, page = 1, limit = 20, sort = "-txDate" } = filters;
  const where: any = { userId: userId };
  if (from && to) where.txDate = { gte: normalizeTxDate(from), lte: normalizeTxDate(to) };
  if (kind) where.kind = kind;
  if (categoryId) where.categoryId = categoryId;
  if (q) where.OR = [ { merchant: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } } ];
  const orderBy = sort.startsWith("-") ? { [sort.slice(1)]: "desc" } : { [sort]: "asc" } as any;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    prisma.transaction.findMany({ where, orderBy, skip, take: limit, include: { category: true } }),
    prisma.transaction.count({ where })
  ]);
  return { items, total, page, limit };
}



export async function expensesByCategory(userId: number, from?: string, to?: string) {
  let fromDateObj: Date;
  let toDateObj: Date;

  if (from && to) {
    fromDateObj = new Date(from);
    toDateObj = new Date(to);
  } else {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 30);
    fromDateObj = start;
    toDateObj = end;
  }
  

  const aggregatedData = await prisma.transaction.groupBy({
    by: ['categoryId'],
    where: {
      userId: userId,
      kind: 'expense',
      txDate: {
        gte: fromDateObj, 
        lte: toDateObj,
      },
    },
    _sum: {
      amount: true, 
    },
    orderBy: {
      _sum: {
        amount: 'desc',
      },
    },
  });
  const categoryIds = aggregatedData.map(data => data.categoryId);

  if (categoryIds.length === 0) {
    return [];
  }

  const categories = await prisma.category.findMany({
    where: {
      id: {
        //@ts-ignore
        in: categoryIds,
      },
    },
  });
  
  const categoryMap = new Map(categories.map(c => [c.id, c]));

  const result = aggregatedData.map(data => {
    //@ts-ignore
    const categoryDetails = categoryMap.get(data.categoryId);
    const totalAmount = data._sum.amount ?? 0;

    return {
      categoryId: data.categoryId,
      category: categoryDetails?.name ?? 'Unknown',
      kind: (categoryDetails?.kind as "expense" | "income") ?? 'expense',
      total: typeof totalAmount === 'number' ? totalAmount : totalAmount.toNumber(),
    };
  });

  return result;
}

export async function getCategoryByName(name: string) {
  const cat = await prisma.category.findFirst({
    where: {name: { equals: name, mode: "insensitive" } },
    select: { id: true, name: true, kind: true },
  });
  return cat;
}

export async function expensesByDateForCategory(
  userId: number,
  categoryName: string,
  from?: string,
  to?: string,
  granularity: "day" | "week" | "month" = "day"
) {
  // 1. Resolve category
  const cat = await getCategoryByName(categoryName);
  if (!cat) {
    return { category: null, ponumbers: [] as Array<{ date: string; total: number }> };
  }

  // 2. Set default date range if not provided
  let fromDateObj: Date;
  let toDateObj: Date;

  if (from && to) {
    fromDateObj = new Date(from);
    toDateObj = new Date(to);
  } else {
    toDateObj = new Date();
    fromDateObj = new Date();
    fromDateObj.setDate(toDateObj.getDate() - 30);
  }

  // 3. Fetch all raw transactions within the date range
  const transactions = await prisma.transaction.findMany({
    where: {
      userId: userId,
      categoryId: cat.id,
      kind: 'expense',
      txDate: {
        gte: fromDateObj,
        lte: toDateObj,
      },
    },
    select: {
      amount: true,
      txDate: true,
    },
    orderBy: {
      txDate: 'asc',
    },
  });

  // 4. Group and sum the results in JavaScript
  const groupedTotals = new Map<string, number>();

  transactions.forEach(t => {
    const dateKey = getBucketKey(t.txDate, granularity);
    const currentTotal = groupedTotals.get(dateKey) ?? 0;
    // Prisma's Decimal type needs to be converted to a number for summation
    groupedTotals.set(dateKey, currentTotal + t.amount.toNumber());
  });

  // 5. Format the results into the desired array structure
  const ponumbers = Array.from(groupedTotals.entries()).map(([date, total]) => ({
    date,
    total: parseFloat(total.toFixed(2)), // Ensure two decimal places
  }));

  return {
    category: { id: cat.id, name: cat.name, kind: cat.kind },
    ponumbers,
  };
}


function getBucketKey(date: Date, granularity: "day" | "week" | "month"): string {
  const d = new Date(date);
  
  if (granularity === "month") {
    d.setDate(1);
    return d.toISOString().slice(0, 10);
  }
  
  if (granularity === "week") {
    const dayOfWeek = d.getDay();
    d.setDate(d.getDate() - dayOfWeek);
    return d.toISOString().slice(0, 10);
  }
  
  return d.toISOString().slice(0, 10);
}

function normalizeTxDate(input: any): Date {
  if (input instanceof Date) return input;
  if (typeof input === "string") {
    // Match YYYY-MM-DDTHH:mm (from <input type="datetime-local">)
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(input)) {
      const [d, t] = input.split("T");
      const [y, m, day] = d.split("-").map(Number);
      const [hh, mm] = t.split(":").map(Number);
      // Construct as local time so it represents the user-entered time correctly
      return new Date(y, m - 1, day, hh, mm, 0, 0);
    }
    // Match YYYY-MM-DD (date-only)
    if (/^\d{4}-\d{2}-\d{2}$/.test(input)) {
      const [y, m, day] = input.split("-").map(Number);
      return new Date(y, m - 1, day, 0, 0, 0, 0);
    }
    // Fallback to Date parser (ISO with seconds/timezone, etc.)
    const parsed = new Date(input);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  throw new Error("Invalid txDate format; expected ISO date or datetime (YYYY-MM-DD or YYYY-MM-DDTHH:mm)");
}

export async function updateTransaction(userId: number, id: number, data: any) {
  const patch: any = { ...data };
  if (typeof patch.amount === "string") patch.amount = Number(patch.amount);
  if (patch.categoryId != null) patch.categoryId = Number(patch.categoryId);
  if (patch.txDate != null) patch.txDate = normalizeTxDate(patch.txDate);

  const tx = await prisma.transaction.update({
    where: { id, userId: userId },
    data: patch,
  });
  return { success: true, mess: tx };
}

export async function deleteTransaction(userId: number, id: number) {
  const tx=await prisma.transaction.delete({
    where: { id, userId: userId },
  });
  return {"success":true,mess:tx};
}
