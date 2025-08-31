interface TransactionPageHeaderProps {
    showPDFUpload: boolean;
    onTogglePDFUpload: () => void;
  }
  
  export const TransactionPageHeader = ({
    showPDFUpload,
    onTogglePDFUpload
  }: TransactionPageHeaderProps) => {
    return (
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Transactions</h1>
        <button
          onClick={onTogglePDFUpload}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition"
        >
          {showPDFUpload ? "Hide PDF Import" : "Import from PDF"}
        </button>
      </div>
    );
  };