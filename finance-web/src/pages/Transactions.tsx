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
      scrollToTable();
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

  // Helper functions for scrolling
  const scrollToForm = () => {
    const formElement = document.querySelector('[data-form-ref]');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToTable = () => {
    const tableElement = document.querySelector('[data-table-ref]');
    if (tableElement) {
      tableElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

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
    // Small delay to ensure DOM is updated before scrolling
    setTimeout(() => {
      scrollToForm();
    }, 100);
  };

  const handleCancelEdit = () => {
    setEditingTransaction(null);
    setTimeout(() => {
      scrollToTable();
    }, 100);
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync(id);
    } catch (error) {
      // Error handling is done in the mutation
    }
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

  // Auto-reset editing when pagination changes
  const handlePageChange = () => {
    if (editingTransaction) {
      setEditingTransaction(null);
    }
  };

  const handleNext = () => {
    handlePageChange();
    goNext();
  };

  const handlePrev = () => {
    handlePageChange();
    goPrev();
  };

  const handlePageSizeChange = (newSize: number) => {
    if (editingTransaction) {
      setEditingTransaction(null);
    }
    changePageSize(newSize);
  };

  // Error state
  if (isError) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">
                Error Loading Transactions
              </h3>
              <div className="mt-2 text-sm text-red-700">
                <p>There was an error loading your transactions. Please try refreshing the page.</p>
              </div>
              <div className="mt-4">
                <div className="-mx-2 -my-1.5 flex">
                  <button
                    onClick={() => window.location.reload()}
                    className="bg-red-50 px-2 py-1.5 rounded-md text-sm font-medium text-red-800 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-red-50 focus:ring-red-600"
                  >
                    Refresh Page
                  </button>
                </div>
              </div>
            </div>
          </div>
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
        {/* Filters Section */}
        <TransactionFilters
          dateRange={dateRange}
          search={search}
          kindFilter={kindFilter}
          onDateRangeChange={handleDateRangeChange}
          onSearchChange={handleSearchChange}
          onKindFilterChange={handleKindFilterChange}
        />

        {/* Transaction Form Section */}
        <div data-form-ref>
          <TransactionForm
            editingTransaction={editingTransaction}
            categories={categories}
            isLoading={createMutation.isPending || updateMutation.isPending}
            onSubmit={handleFormSubmit}
            onCancel={editingTransaction ? handleCancelEdit : undefined}
          />
        </div>

        {/* Editing Indicator */}
        {editingTransaction && (
          <div className="bg-indigo-50 border-l-4 border-indigo-400 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-indigo-700">
                  You are currently editing a transaction. Make your changes above and click "Update Transaction" to save, or "Cancel" to discard changes.
                </p>
              </div>
              <div className="ml-auto pl-3">
                <div className="-mx-1.5 -my-1.5">
                  <button
                    onClick={handleCancelEdit}
                    className="inline-flex bg-indigo-50 rounded-md p-1.5 text-indigo-500 hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-indigo-50 focus:ring-indigo-600"
                  >
                    <span className="sr-only">Dismiss</span>
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Transactions List Section */}
        <div data-table-ref>
          <TransactionList
            transactions={transactions}
            isLoading={isLoading}
            pagination={pagination}
            pageSize={pageSize}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onNext={handleNext}
            onPrev={handlePrev}
            onPageSizeChange={handlePageSizeChange}
            isDeleting={deleteMutation.isPending}
            isUpdating={updateMutation.isPending}
          />
        </div>

        {/* Summary Section */}
        {transactions.length > 0 && (
          <TransactionSummary transactions={transactions} />
        )}
      </div>

      {/* Global Loading Overlay */}
      {(createMutation.isPending || updateMutation.isPending || deleteMutation.isPending) && (
        <div className="fixed inset-0 bg-black bg-opacity-25 flex items-center justify-center z-40">
          <div className="bg-white rounded-lg p-6 flex items-center space-x-3 shadow-xl">
            <svg className="animate-spin h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span className="text-gray-700 font-medium">
              {createMutation.isPending && "Adding transaction..."}
              {updateMutation.isPending && "Updating transaction..."}
              {deleteMutation.isPending && "Deleting transaction..."}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};