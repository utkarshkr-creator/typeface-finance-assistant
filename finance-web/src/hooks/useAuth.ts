import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/auth';
import { authStore } from '../auth/authStore';
import toast from 'react-hot-toast';

export const useAuth = () => {
  const navigate = useNavigate();

  const loginMutation = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      authApi.login(email, password),
    onSuccess: (data) => {
      authStore.setAuthData(data.token, data.userId, data.user);
      toast.success('Login successful!');
      navigate('/');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Login failed. Please check your credentials.';
      toast.error(message);
    },
  });

  const registerMutation = useMutation({
    mutationFn: ({ name, email, password }: { name: string; email: string; password: string }) =>
      authApi.register(name, email, password),
    onSuccess: (data) => {
      authStore.setAuthData(data.token, data.userId, data.user);
      toast.success('Registration successful!');
      navigate('/');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Registration failed. Email may already be in use.';
      toast.error(message);
    },
  });

  const logout = () => {
    authStore.logout();
    navigate('/login');
    toast.success('Logged out successfully');
  };

  return {
    loginMutation,
    registerMutation,
    logout,
    isAuthenticated: authStore.isAuthenticated(),
    userId: authStore.getUserId(),
    user: authStore.getUser(),
  };
};