export const createTransaction = jest.fn(async (_userId: number, data: any) => ({
    id: 101,
    userId: 1n,
    ...data,
  }));
  
  export const listTransactions = jest.fn(async () => ({
    items: [
      { id: 1, userId: 1n, kind: "expense", amount: 100, txDate: new Date("2025-08-10"), categoryId: 11n, merchant: "Cafe" }
    ],
    total: 1,
    page: 1,
    limit: 20,
  }));
  
  export const expensesByCategory = jest.fn(async () => ([
    { categoryId: 11n, category: "Food", kind: "expense", total: 123.45 },
    { categoryId: 12n, category: "Shopping", kind: "expense", total: 77.00 }
  ]));
  
  export const expensesByDateForCategory = jest.fn(async (_userId: number, name: string) => {
    if (name.toLowerCase() === "missing") {
      return { category: null, points: [] };
    }
    return {
      category: { id: 11n, name, kind: "expense" },
      points: [
        { date: "2025-08-01", total: 10.0 },
        { date: "2025-08-02", total: 20.5 }
      ]
    };
  });