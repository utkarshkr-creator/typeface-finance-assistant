import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import toast from "react-hot-toast";

import { transactionsApi } from "../api/transactions";
import { categoriesApi } from "../api/categories";
import { useCursorPagination } from "../hooks/useCursorPagination";

// Components
import { TransactionPageHeader } from "../components/TransactionPageHeader";
import { PDFUpload } from "../components/PDFUpload";
import { TransactionFilters } from "../components/TransactionFilters";
import { TransactionForm } from "../components/TransactionForm";
import { TransactionList } from "../components/TransactionList";
import { TransactionSummary } from "../components/TransactionSummary";

import type { Transaction, TransactionForm as TransactionFormType } from "../utils/types";

export const Transactions = () => {
  const queryClient = useQueryClient();
  
  // Component state
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [showPDFUpload, setShowPDFUpload] = useState(false);
  const [dateRange, setDateRange] = useState({
    startDate: dayjs().subtract(30, "days").format("YYYY-MM-DD"),
    endDate: dayjs().format("YYYY-MM-DD"),
  });
  const [search, setSearch] = useState("");
  const [kindFilter, setKindFilter] = useState<string>("");

  // Cursor pagination hook
  const {
    data: transactions,
    pagination,
    isLoading,
    isError,
    goNext,
    goPrev,
    changePageSize,
    pageSize,
    reset: resetPagination
  } = useCursorPagination({
    queryKey: ['transactions', 'cursor'],
    queryFn: transactionsApi.getAllPaginated,
    limit: 20,
    filters: {
      startDate: dateRange.startDate,
      endDate: dateRange.endDate,
      search: search || undefined,
      kind: kindFilter || undefined
    }
  });

  // Categories query
  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: categoriesApi.getAll,
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: transactionsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["summary"] });
      toast.success("Transaction added successfully");
      resetPagination();
    },
    onError: (error: any) => {
      console.error("Create transaction error:", error);
      toast.error(error.response?.data?.message || "Failed to add transaction");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Partial<TransactionFormType>;
    }) => transactionsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["summary"] });
      toast.success("Transaction updated successfully");
      setEditingTransaction(null);
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Failed to update transaction"
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: transactionsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["summary"] });
      toast.success("Transaction deleted successfully");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Failed to delete transaction"
      );
    },
  });

  // Event handlers
  const handleFormSubmit = (data: TransactionFormType) => {
    if (editingTransaction) {
      updateMutation.mutate({ id: editingTransaction.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
  };

  const handleCancelEdit = () => {
    setEditingTransaction(null);
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id);
  };

  const handleDateRangeChange = (field: 'startDate' | 'endDate', value: string) => {
    setDateRange(prev => ({ ...prev, [field]: value }));
    resetPagination();
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    resetPagination();
  };

  const handleKindFilterChange = (value: string) => {
    setKindFilter(value);
    resetPagination();
  };

  const handleTogglePDFUpload = () => {
    setShowPDFUpload(!showPDFUpload);
  };

  // Error state
  if (isError) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-600">
            Error loading transactions. Please try again.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <TransactionPageHeader
        showPDFUpload={showPDFUpload}
        onTogglePDFUpload={handleTogglePDFUpload}
      />

      {showPDFUpload && (
        <div className="mb-6">
          <PDFUpload />
        </div>
      )}

      <div className="space-y-6">
        <TransactionFilters
          dateRange={dateRange}
          search={search}
          kindFilter={kindFilter}
          onDateRangeChange={handleDateRangeChange}
          onSearchChange={handleSearchChange}
          onKindFilterChange={handleKindFilterChange}
        />

        <TransactionForm
          editingTransaction={editingTransaction}
          categories={categories}
          isLoading={createMutation.isPending || updateMutation.isPending}
          onSubmit={handleFormSubmit}
          onCancel={editingTransaction ? handleCancelEdit : undefined}
        />

        <TransactionList
          transactions={transactions}
          isLoading={isLoading}
          pagination={pagination}
          pageSize={pageSize}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onNext={goNext}
          onPrev={goPrev}
          onPageSizeChange={changePageSize}
          isDeleting={deleteMutation.isPending}
          isUpdating={updateMutation.isPending}
        />

        <TransactionSummary transactions={transactions} />
      </div>
    </div>
  );
};