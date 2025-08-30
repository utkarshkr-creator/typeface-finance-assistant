import { Link, useNavigate } from 'react-router-dom';
import { authStore } from '../auth/authStore';

export const Navbar = () => {
  const navigate = useNavigate();
  const isAuthenticated = authStore.isAuthenticated();
  const user = authStore.getUser();

  const handleLogout = () => {
    authStore.logout();
    navigate('/login');
  };

  return (
    <nav className="bg-indigo-600 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link to="/" className="text-xl font-bold">
              Finance Assistant
            </Link>
            {isAuthenticated && (
              <div className="flex space-x-4">
                <Link
                  to="/"
                  className="hover:bg-indigo-700 px-3 py-2 rounded-md transition"
                >
                  Dashboard
                </Link>
                <Link
                  to="/transactions"
                  className="hover:bg-indigo-700 px-3 py-2 rounded-md transition"
                >
                  Transactions
                </Link>
                <Link
                  to="/categories"
                  className="hover:bg-indigo-700 px-3 py-2 rounded-md transition"
                >
                  Categories
                </Link>
                <Link
                  to="/summary"
                  className="hover:bg-indigo-700 px-3 py-2 rounded-md transition"
                >
                  Summary
                </Link>
              </div>
            )}
          </div>
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <div className="flex items-center space-x-3">
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-8 h-8 rounded-full"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center">
                      <span className="text-sm font-medium">
                        {user?.name?.charAt(0).toUpperCase() || 'U'}
                      </span>
                    </div>
                  )}
                  <span className="text-sm font-medium">{user?.name || 'User'}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-indigo-700 hover:bg-indigo-800 px-4 py-2 rounded-md transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <span className="text-sm">Guest</span>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};