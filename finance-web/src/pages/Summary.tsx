import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';
import dayjs from 'dayjs';
import { transactionsApi } from '../api/transactions';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#ff7c7c'];

export const Summary = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [timeRange] = useState(30); // Last 30 days

  const { data: categoryData = [], isLoading: isLoadingCategory, error: categoryError } = useQuery({
    queryKey: ['summary', 'by-category'],
    queryFn: transactionsApi.getByCategory,
  });

  const { data: timeSeriesResponse, isLoading: isLoadingTimeSeries } = useQuery({
    queryKey: ['summary', 'time-series', selectedCategory],
    queryFn: () => transactionsApi.getByCategoryByDate(selectedCategory),
    enabled: !!selectedCategory,
  });

  // Debug logging
  console.log('Category Data:', categoryData);
  console.log('Category Error:', categoryError);

  // Extract ponumbers array from the response
  const timeSeriesData = timeSeriesResponse?.ponumbers || [];

  // Process data for pie chart - with better error handling
  const pieChartData = categoryData
    .filter((item: any) => item.kind === 'expense' && item.category && item.total)
    .map((item: any) => ({
      name: item.category || 'Unknown',
      value: Math.abs(Number(item.total) || 0), // Ensure positive values
    }))
    .filter(item => item.value > 0); // Remove zero values

  console.log('Pie Chart Data:', pieChartData);

  // Process data for line chart
  const lineChartData = timeSeriesData.map((item: any) => ({
    date: dayjs(item.date).format('MMM D'),
    amount: Number(item.total || 0),
  }));

  // Calculate totals
  const totalIncome = categoryData
    .filter((item: any) => item.kind === 'income')
    .reduce((sum: number, item: any) => sum + Number(item.total), 0);

  const totalExpenses = categoryData
    .filter((item: any) => item.kind === 'expense')
    .reduce((sum: number, item: any) => sum + Number(item.total), 0);

  const netBalance = totalIncome - totalExpenses;

  // Custom label function for pie chart
  const renderCustomLabel = (entry: any) => {
    return `${entry.name}: $${entry.value.toFixed(2)}`;
  };

  if (isLoadingCategory) {
    return <div>Loading...</div>;
  }


  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Financial Summary</h1>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Total Income</h3>
          <p className="text-2xl font-bold text-green-600">
            ${totalIncome.toFixed(2)}
          </p>
          <p className="text-sm text-gray-500 mt-1">Last {timeRange} days</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Total Expenses</h3>
          <p className="text-2xl font-bold text-red-600">
            ${totalExpenses.toFixed(2)}
          </p>
          <p className="text-sm text-gray-500 mt-1">Last {timeRange} days</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Net Balance</h3>
          <p className={`text-2xl font-bold ${netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            ${netBalance.toFixed(2)}
          </p>
          <p className="text-sm text-gray-500 mt-1">Last {timeRange} days</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Expenses by Category</h2>
          {pieChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieChartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-500">
              No expense data available
            </div>
          )}
        </div>

        {/* Line Chart */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold mb-2">Category Trend</h2>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">Select a category</option>
              {[...new Set(categoryData.map((item: any) => item.category))].map((category) => (
                <option key={category as string} value={category as string}>
                  {category as string}
                </option>
              ))}
            </select>
          </div>

          {selectedCategory && (
            <>
              {isLoadingTimeSeries ? (
                <div className="flex items-center justify-center h-[250px]">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                </div>
              ) : lineChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={lineChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
                    <Line
                      type="monotone"
                      dataKey="amount"
                      stroke="#8884d8"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[250px] text-gray-500">
                  No data available for this category
                </div>
              )}
            </>
          )}

          {!selectedCategory && (
            <div className="flex items-center justify-center h-[250px] text-gray-500">
              Select a category to view trends
            </div>
          )}
        </div>
      </div>

      {/* Transactions by Category Table */}
      <div className="mt-8 bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold">Transactions by Category</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Percentage
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {categoryData.map((item: any, index: number) => {
                const totalOfType = categoryData
                  .filter((d: any) => d.kind === item.kind)
                  .reduce((sum: number, d: any) => sum + Number(d.total), 0);
                const percentage = totalOfType > 0 ? (Number(item.total) / totalOfType) * 100 : 0;

                return (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {item.category}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          item.kind === 'income'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {item.kind}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ${Number(item.total).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {percentage.toFixed(1)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};