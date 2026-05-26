import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('userInfo');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [loading, setLoading] = useState(false);

  // Sync profile & wishlist on load or when user state changes
  useEffect(() => {
    const fetchProfile = async () => {
      if (user && user.token) {
        try {
          const { data } = await API.get('/auth/profile');
          setUser((prev) => ({
            ...prev,
            ...data,
          }));
        } catch (error) {
          console.error('Failed to sync profile', error);
          if (error.response && error.response.status === 401) {
            logout();
          }
        }
      }
    };
    fetchProfile();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data } = await API.post('/auth/login', { email, password });
      setUser(data);
      localStorage.setItem('userInfo', JSON.stringify(data));
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Login failed. Please try again.',
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    try {
      const { data } = await API.post('/auth/register', { name, email, password });
      setUser(data);
      localStorage.setItem('userInfo', JSON.stringify(data));
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Registration failed.',
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('userInfo');
    localStorage.removeItem('cartItems'); // Clear cart or sync
    window.location.href = '/login';
  };

  const forgotPassword = async (email) => {
    setLoading(true);
    try {
      const { data } = await API.post('/auth/forgot-password', { email });
      return { success: true, message: data.message };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Verification failed.',
      };
    } finally {
      setLoading(false);
    }
  };

  const toggleWishlist = async (productId) => {
    if (!user) return { success: false, error: 'Please login to add to wishlist' };
    try {
      const { data } = await API.post('/auth/wishlist', { productId });
      setUser((prev) => ({
        ...prev,
        wishlist: data.wishlist,
      }));
      return { success: true, message: data.message, wishlist: data.wishlist };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to update wishlist.',
      };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        forgotPassword,
        toggleWishlist,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
