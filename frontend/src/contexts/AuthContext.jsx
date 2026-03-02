import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = () => {
    try {
      const token = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');
      
      if (token && savedUser) {
        // Parse only if it's valid JSON
        if (savedUser && savedUser !== 'undefined' && savedUser !== 'null') {
          try {
            const parsedUser = JSON.parse(savedUser);
            if (parsedUser && parsedUser.email) {
              setUser(parsedUser);
            } else {
              clearAuthData();
            }
          } catch (e) {
            console.error('Error parsing user:', e);
            clearAuthData();
          }
        } else {
          clearAuthData();
        }
      }
    } catch (error) {
      console.error('Auth init error:', error);
      clearAuthData();
    } finally {
      setLoading(false);
    }
  };

  const clearAuthData = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const login = async (email, password) => {
    try {
      setLoading(true);
      console.log('Attempting login for:', email);
      
      const response = await authAPI.login(email, password);
      console.log('Login response:', response);
      
      // Extract token and user data
      const token = response.access_token || response.token;
      let userData = response.user || response;
      
      if (!token) {
        throw new Error('No access token received');
      }

      // Ensure user object has required fields
      if (!userData.role) {
        // Try to determine role from email or response
        userData.role = email.includes('admin') ? 'admin' : 'doctor';
      }
      
      if (!userData.user_id) {
        userData.user_id = userData.id || userData._id || `user_${Date.now()}`;
      }
      
      if (!userData.username) {
        userData.username = email.split('@')[0];
      }
      
      userData.email = email;

      // Store in localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      
      toast.success('Login successful!');
      
      // Redirect based on role
      setTimeout(() => {
        if (userData.role === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/doctor/dashboard');
        }
      }, 500);
      
      return { access_token: token, user: userData };
    } catch (error) {
      console.error('Login error:', error);
      
      let errorMessage = 'Login failed. Please check your credentials.';
      if (error.detail) {
        errorMessage = error.detail;
      } else if (error.message) {
        errorMessage = error.message;
      } else if (error.error) {
        errorMessage = error.error;
      }
      
      toast.error(errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.warn('Logout API error:', error);
    } finally {
      clearAuthData();
      toast.success('Logged out successfully');
      navigate('/login');
    }
  };

  const isAuthenticated = () => {
    return !!user && !!localStorage.getItem('token');
  };

  const hasRole = (role) => {
    return user?.role === role;
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      logout, 
      loading, 
      isAuthenticated,
      hasRole,
      clearAuthData
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};