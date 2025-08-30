import { useQuery } from '@tanstack/react-query';
import { categoriesApi } from '../api/categories';

export const Categories = () => {
  const { data: categories = [], isLoading, error } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.getAll,
  });

  const incomeCategories = categories.filter(cat => cat.kind === 'income');
  const expenseCategories = categories.filter(cat => cat.kind === 'expense');

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-600">Error loading categories. Please try again.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Categories</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income Categories */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-green-50">
            <h2 className="text-lg font-semibold text-green-800">Income Categories</h2>
            <p className="text-sm text-green-600 mt-1">
              Categories for tracking your income sources
            </p>
          </div>

          {isLoading ? (
            <div className="p-6 text-center">Loading categories...</div>
          ) : incomeCategories.length === 0 ? (
            <div className="p-6 text-center text-gray-500">No income categories found</div>
          ) : (
            <div className="p-6 space-y-2">
              {incomeCategories.map((category) => (
                <div
                  key={category.id}
                  className="bg-green-50 rounded-lg px-4 py-3 border border-green-200 hover:border-green-300 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900">{category.name}</span>
                    <span className="text-sm text-gray-500">ID: {category.id}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Expense Categories */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-red-50">
            <h2 className="text-lg font-semibold text-red-800">Expense Categories</h2>
            <p className="text-sm text-red-600 mt-1">
              Categories for tracking your expenses
            </p>
          </div>

          {isLoading ? (
            <div className="p-6 text-center">Loading categories...</div>
          ) : expenseCategories.length === 0 ? (
            <div className="p-6 text-center text-gray-500">No expense categories found</div>
          ) : (
            <div className="p-6 space-y-2">
              {expenseCategories.map((category) => (
                <div
                  key={category.id}
                  className="bg-red-50 rounded-lg px-4 py-3 border border-red-200 hover:border-red-300 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900">{category.name}</span>
                    <span className="text-sm text-gray-500">ID: {category.id}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};