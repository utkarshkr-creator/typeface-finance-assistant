import { jwtDecode } from 'jwt-decode';
import type { User } from '../utils/types';

interface JWTPayload {
  uid: string;
  exp: number;
  iat: number;
}

class AuthStore {
  private TOKEN_KEY = 'auth_token';
  private USER_ID_KEY = 'user_id';
  private USER_KEY = 'user_data';

  setAuthData(token: string, userId: number, user?: User) {
    localStorage.setItem(this.TOKEN_KEY, token);
    localStorage.setItem(this.USER_ID_KEY, userId.toString());
    if (user) {
      localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    }
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getUserId(): number | null {
    const storedUserId = localStorage.getItem(this.USER_ID_KEY);
    if (storedUserId) {
      return parseInt(storedUserId);
    }

    const token = this.getToken();
    if (!token) return null;

    try {
      const decoded = jwtDecode<JWTPayload>(token);
      const userId = parseInt(decoded.uid);
      localStorage.setItem(this.USER_ID_KEY, userId.toString());
      return userId;
    } catch {
      return null;
    }
  }

  getUser(): User | null {
    const userStr = localStorage.getItem(this.USER_KEY);
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch {
        return null;
      }
    }
    return null;
  }

  removeAuthData() {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_ID_KEY);
    localStorage.removeItem(this.USER_KEY);
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;

    try {
      const decoded = jwtDecode<JWTPayload>(token);
      const currentTime = Date.now() / 1000;
      return decoded.exp > currentTime;
    } catch {
      return false;
    }
  }

  logout() {
    this.removeAuthData();
  }
}

export const authStore = new AuthStore();