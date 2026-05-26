import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import API from '../services/api';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load initial cart
  useEffect(() => {
    const loadCart = async () => {
      if (user) {
        // Authenticated flow - Fetch from Database
        setLoading(true);
        try {
          const { data } = await API.get('/cart');
          const formattedItems = data.items.map((item) => ({
            product: item.product._id || item.product,
            title: item.product.title,
            price: item.product.price,
            stock: item.product.stock,
            image: item.product.images?.[0] || '',
            category: item.product.category,
            quantity: item.quantity,
          }));
          setCartItems(formattedItems);
        } catch (error) {
          console.error('Error fetching cart from database', error);
        } finally {
          setLoading(false);
        }
      } else {
        // Guest flow - Fetch from LocalStorage
        const localCart = localStorage.getItem('cartItems');
        setCartItems(localCart ? JSON.parse(localCart) : []);
      }
    };
    loadCart();
  }, [user]);

  // Sync Guest Cart to LocalStorage
  useEffect(() => {
    if (!user) {
      localStorage.setItem('cartItems', JSON.stringify(cartItems));
    }
  }, [cartItems, user]);

  const addToCart = async (product, quantity = 1) => {
    const qty = Number(quantity);

    if (user) {
      // Authenticated flow
      try {
        const { data } = await API.post('/cart', {
          productId: product._id || product.product,
          quantity: qty,
        });
        
        // Map response
        const formattedItems = data.items.map((item) => ({
          product: item.product._id || item.product,
          title: item.product.title,
          price: item.product.price,
          stock: item.product.stock,
          image: item.product.images?.[0] || '',
          category: item.product.category,
          quantity: item.quantity,
        }));
        setCartItems(formattedItems);
        return { success: true };
      } catch (error) {
        console.error('Error adding to database cart', error);
        return { success: false, error: error.response?.data?.message || 'Failed to add item' };
      }
    } else {
      // Guest flow
      setCartItems((prevItems) => {
        const exists = prevItems.find((item) => item.product === product._id);
        if (exists) {
          return prevItems.map((item) =>
            item.product === product._id
              ? { ...item, quantity: Math.min(item.quantity + qty, product.stock) }
              : item
          );
        } else {
          return [
            ...prevItems,
            {
              product: product._id,
              title: product.title,
              price: product.price,
              stock: product.stock,
              image: product.images?.[0] || '',
              category: product.category,
              quantity: Math.min(qty, product.stock),
            },
          ];
        }
      });
      return { success: true };
    }
  };

  const updateQuantity = async (productId, quantity) => {
    const qty = Number(quantity);
    if (qty <= 0) return;

    if (user) {
      try {
        const { data } = await API.put('/cart', { productId, quantity: qty });
        const formattedItems = data.items.map((item) => ({
          product: item.product._id || item.product,
          title: item.product.title,
          price: item.product.price,
          stock: item.product.stock,
          image: item.product.images?.[0] || '',
          category: item.product.category,
          quantity: item.quantity,
        }));
        setCartItems(formattedItems);
      } catch (error) {
        console.error('Error updating cart database item', error);
      }
    } else {
      setCartItems((prevItems) =>
        prevItems.map((item) =>
          item.product === productId ? { ...item, quantity: Math.min(qty, item.stock) } : item
        )
      );
    }
  };

  const removeFromCart = async (productId) => {
    if (user) {
      try {
        const { data } = await API.delete(`/cart/${productId}`);
        const formattedItems = data.items.map((item) => ({
          product: item.product._id || item.product,
          title: item.product.title,
          price: item.product.price,
          stock: item.product.stock,
          image: item.product.images?.[0] || '',
          category: item.product.category,
          quantity: item.quantity,
        }));
        setCartItems(formattedItems);
      } catch (error) {
        console.error('Error deleting cart database item', error);
      }
    } else {
      setCartItems((prevItems) => prevItems.filter((item) => item.product !== productId));
    }
  };

  const clearCart = async () => {
    if (user) {
      try {
        await API.post('/cart/clear');
        setCartItems([]);
      } catch (error) {
        console.error('Error clearing database cart', error);
      }
    } else {
      setCartItems([]);
      localStorage.removeItem('cartItems');
    }
  };

  const getCartTotal = () => {
    return cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  };

  const getCartItemsCount = () => {
    return cartItems.reduce((acc, item) => acc + item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        loading,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        getCartTotal,
        getCartItemsCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
