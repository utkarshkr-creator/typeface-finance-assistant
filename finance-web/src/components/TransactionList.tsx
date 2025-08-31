import { TransactionTable } from "./TransactionTable";
import { CursorPagination } from "./CursorPagination";
import type { Transaction } from "../utils/types";

interface TransactionListProps {
  transactions: Transaction[];
  isLoading: boolean;
  pagination: {
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  pageSize: number;
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: number) => void;
  onNext: () => void;
  onPrev: () => void;
  onPageSizeChange: (size: number) => void;
  isDeleting: boolean;
  isUpdating: boolean;
}

export const TransactionList = ({
  transactions,
  isLoading,
  pagination,
  pageSize,
  onEdit,
  onDelete,
  onNext,
  onPrev,
  onPageSizeChange,
  isDeleting,
  isUpdating
}: TransactionListProps) => {
  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <h2 className="text-lg font-semibold p-6 border-b">
        Transaction History
      </h2>
      
      <TransactionTable
        transactions={transactions}
        isLoading={isLoading}
        onEdit={onEdit}
        onDelete={onDelete}
        isDeleting={isDeleting}
        isUpdating={isUpdating}
      />

      {!isLoading && transactions.length > 0 && (
        <CursorPagination
          hasNextPage={pagination.hasNextPage}
          hasPrevPage={pagination.hasPrevPage}
          isLoading={isLoading}
          onNext={onNext}
          onPrev={onPrev}
          onPageSizeChange={onPageSizeChange}
          pageSize={pageSize}
          itemCount={transactions.length}
        />
      )}
    </div>
  );
};