import { authStore } from "../auth/authStore";
import dayjs from "dayjs";

export const Dashboard = () => {
  const user = authStore.getUser();
  const today = dayjs().format("MMMM D, YYYY");

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Welcome back, {user?.name || "User"}!
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-700">
                Today's Date
              </h2>
              <svg
                className="w-6 h-6 text-indigo-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <p className="text-2xl font-bold text-gray-900">{today}</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-700">Profile</h2>
              <svg
                className="w-6 h-6 text-indigo-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-gray-600">Name</p>
              <p className="text-lg font-semibold text-gray-900">
                {user?.name || "N/A"}
              </p>
              <p className="text-sm text-gray-600 mt-3">Email</p>
              <p className="text-lg font-semibold text-gray-900">
                {user?.email || "N/A"}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-indigo-50 rounded-lg p-6 border border-indigo-200">
            <h3 className="text-sm font-medium text-indigo-700 mb-2">
              Quick Actions
            </h3>
            <a
              href="/transactions"
              className="text-indigo-600 hover:text-indigo-800 font-semibold"
            >
              Add Transaction →
            </a>
          </div>

          <div className="bg-green-50 rounded-lg p-6 border border-green-200">
            <h3 className="text-sm font-medium text-green-700 mb-2">View</h3>
            <a
              href="/summary"
              className="text-green-600 hover:text-green-800 font-semibold"
            >
              Financial Summary →
            </a>
          </div>

          <div className="bg-purple-50 rounded-lg p-6 border border-purple-200">
            <h3 className="text-sm font-medium text-purple-700 mb-2">Manage</h3>
            <a
              href="/categories"
              className="text-purple-600 hover:text-purple-800 font-semibold"
            >
              Categories →
            </a>
          </div>

          <div className="bg-yellow-50 rounded-lg p-6 border border-yellow-200">
            <h3 className="text-sm font-medium text-yellow-700 mb-2">
              History
            </h3>
            <a
              href="/transactions"
              className="text-yellow-600 hover:text-yellow-800 font-semibold"
            >
              All Transactions →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
