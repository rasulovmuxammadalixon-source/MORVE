'use client';

import { createContext, useContext, useEffect, useState } from 'react';

const WishlistContext = createContext(undefined);

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState([]);
  const [unseenCount, setUnseenCount] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedWishlist = localStorage.getItem('wishlist');
    if (savedWishlist) {
      try {
        setWishlist(JSON.parse(savedWishlist));
      } catch (e) {
        console.error('Error parsing wishlist:', e);
      }
    }
    const savedUnseen = localStorage.getItem('wishlist_unseen');
    if (savedUnseen) {
      const parsed = parseInt(savedUnseen, 10);
      if (!Number.isNaN(parsed)) setUnseenCount(parsed);
    }
  }, []);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('wishlist', JSON.stringify(wishlist));
    }
  }, [wishlist, mounted]);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('wishlist_unseen', String(unseenCount));
    }
  }, [unseenCount, mounted]);

  const addToWishlist = (product) => {
    let added = false;
    setWishlist(prev => {
      if (prev.find(item => item.id === product.id)) {
        return prev;
      }
      added = true;
      return [...prev, product];
    });
    if (added) {
      setUnseenCount(prev => prev + 1);
    }
  };

  const removeFromWishlist = (productId) => {
    setWishlist(prev => prev.filter(item => item.id !== productId));
  };

  const isInWishlist = (productId) => {
    return wishlist.some(item => item.id === productId);
  };

  const toggleWishlist = (product) => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  const clearWishlist = () => {
    setWishlist([]);
  };

  const markWishlistSeen = () => {
    setUnseenCount(0);
  };

  return (
    <WishlistContext.Provider value={{
      wishlist,
      unseenCount,
      addToWishlist,
      removeFromWishlist,
      isInWishlist,
      toggleWishlist,
      clearWishlist,
      markWishlistSeen
    }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    return {
      wishlist: [],
      unseenCount: 0,
      addToWishlist: () => {},
      removeFromWishlist: () => {},
      isInWishlist: () => false,
      toggleWishlist: () => {},
      clearWishlist: () => {},
      markWishlistSeen: () => {}
    };
  }
  return context;
}
