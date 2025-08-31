import type { Transaction } from "../utils/types";

interface TransactionSummaryProps {
  transactions: Transaction[];
}

export const TransactionSummary = ({ transactions }: TransactionSummaryProps) => {
  const pageIncome = transactions
    .filter((t) => t.kind === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const pageExpenses = transactions
    .filter((t) => t.kind === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const netBalance = pageIncome - pageExpenses;

  const summaryCards = [
    {
      title: "Page Income",
      amount: pageIncome,
      color: "green",
      icon: (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 6v6m0 0v6m0-6h6m-6 0H6"
        />
      )
    },
    {
      title: "Page Expenses",
      amount: pageExpenses,
      color: "red",
      icon: (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M20 12H4"
        />
      )
    },
    {
      title: "Page Net Balance",
      amount: netBalance,
      color: "indigo",
      icon: (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
        />
      )
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {summaryCards.map((card, index) => (
        <div key={index} className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className={`flex-shrink-0 bg-${card.color}-100 rounded-full p-3`}>
              <svg
                className={`h-6 w-6 text-${card.color}-600`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {card.icon}
              </svg>
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">{card.title}</h3>
              <p className={`text-lg font-semibold text-${card.color}-600`}>
                ₹{card.amount.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};