// src/utils/auth.js

// Using a Singleton pattern to ensure we have one auth instance
class AuthService {
    constructor() {
      this.token = localStorage.getItem("authToken") || null;
      this.userId = localStorage.getItem("userId") || null;
    }
  
    setToken(token) {
      this.token = token;
      localStorage.setItem("authToken", token);
    }
  
    setUserId(userId) {
      this.userId = userId;
      localStorage.setItem("userId", String(userId));
    }
  
    getToken() {
      return this.token;
    }
  
    getUserId() {
      return this.userId;
    }
  
    logout() {
      this.token = null;
      this.userId = null;
      localStorage.removeItem("authToken");
      localStorage.removeItem("userId");
    }
  
    isLoggedIn() {
      return !!this.token;
    }
  }
  
  // Export a single instance for the entire application
  const auth = {
    get: () => new AuthService(),
  };
  
  export { auth };