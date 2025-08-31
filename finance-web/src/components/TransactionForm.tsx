import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import dayjs from "dayjs";
import type { Transaction, TransactionForm as TransactionFormType, Category } from "../utils/types";

const transactionSchema = z.object({
  kind: z.enum(["income", "expense"]),
  amount: z.number().positive("Amount must be positive"),
  txDate: z.string(),
  categoryId: z.number(),
  merchant: z.string().optional(),
  description: z.string().optional(),
});

interface TransactionFormProps {
  editingTransaction?: Transaction | null;
  categories: Category[];
  isLoading: boolean;
  onSubmit: (data: TransactionFormType) => void;
  onCancel?: () => void;
}

export const TransactionForm = ({
  editingTransaction,
  categories,
  isLoading,
  onSubmit,
  onCancel
}: TransactionFormProps) => {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<TransactionFormType>({
    resolver: zodResolver(transactionSchema),
    defaultValues: editingTransaction ? {
      kind: editingTransaction.kind,
      amount: Number(editingTransaction.amount),
      txDate: dayjs(editingTransaction.txDate).format("YYYY-MM-DDTHH:mm"),
      categoryId: editingTransaction.categoryId || 0,
      merchant: editingTransaction.merchant || "",
      description: editingTransaction.description || "",
    } : {
      kind: "expense",
      txDate: dayjs().format("YYYY-MM-DDTHH:mm"),
    },
  });

  const selectedKind = watch("kind");

  const handleFormSubmit = (data: TransactionFormType) => {
    const formData = {
      ...data,
      amount: Number(data.amount),
    };
    onSubmit(formData);
    if (!editingTransaction) {
      reset();
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-lg font-semibold mb-4">
        {editingTransaction ? "Edit Transaction" : "Add New Transaction"}
      </h2>
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Type
            </label>
            <select
              {...register("kind")}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
            {errors.kind && (
              <p className="mt-1 text-sm text-red-600">
                {errors.kind.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount
            </label>
            <input
              {...register("amount", { valueAsNumber: true })}
              type="number"
              step="0.01"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="0.00"
            />
            {errors.amount && (
              <p className="mt-1 text-sm text-red-600">
                {errors.amount.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date & Time
            </label>
            <input
              {...register("txDate")}
              type="datetime-local"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            />
            {errors.txDate && (
              <p className="mt-1 text-sm text-red-600">
                {errors.txDate.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
              {...register("categoryId", { valueAsNumber: true })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">Select a category</option>
              {categories
                .filter((category) => category.kind === selectedKind)
                .map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
            </select>
            {errors.categoryId && (
              <p className="mt-1 text-sm text-red-600">
                {errors.categoryId.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Merchant (Optional)
            </label>
            <input
              {...register("merchant")}
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="e.g., Amazon, Walmart"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description (Optional)
            </label>
            <input
              {...register("description")}
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="Additional notes"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "Saving..." : editingTransaction ? "Update" : "Add"} Transaction
          </button>
          {editingTransaction && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};