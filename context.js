// context.js
import { createContext, useState, useEffect, useCallback } from 'react';
import { light, dark } from './theme';
import * as db from './database';

export const AppContext = createContext({});

export function AppProvider({ children }) {
  const [isDark, setIsDark] = useState(true);
  const [dbReady, setDbReady] = useState(false);
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [cart, setCart] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [selectedShop, setSelectedShop] = useState(null);
  const [purchases, setPurchases] = useState([]);
  const [shops, setShops] = useState([]);
  const [activeOrder, setActiveOrder] = useState(null);
  const [navResetKey, setNavResetKey] = useState(0);

  // FIX: Use light theme when isDark is false
  const theme = isDark ? dark : light;

  useEffect(() => { 
    db.initDatabase().then(() => setDbReady(true)).catch(console.error); 
  }, []);

  const loadShops = useCallback(async () => {
    try {
      const data = await db.getShops();
      setShops(data || []);
    } catch (err) {
      console.error('Load shops error:', err);
      setShops([]);
    }
  }, []);

  const login = useCallback(async (email, password) => { 
    const u = await db.loginUser(email, password); 
    setUser(u); 
    setIsAuthenticated(true); 
    return u; 
  }, []);
  
  const register = useCallback(async (name, email, password) => { 
    const u = await db.registerUser(name, email, password); 
    setUser(u); 
    setIsAuthenticated(true); 
    return u; 
  }, []);
  
  // FIX: Logout with navigation reset
  const logout = useCallback(() => { 
    setUser(null); 
    setIsAuthenticated(false); 
    setCart([]); 
    setCartCount(0); 
    setSelectedShop(null); 
    setPurchases([]); 
    setActiveOrder(null); 
    setNavResetKey(prev => prev + 1);
  }, []);
  
  const refreshUser = useCallback(async () => { 
    if (user) { 
      const u = await db.getUserById(user.id); 
      setUser(u); 
    } 
  }, [user]);

  const loadCart = useCallback(async () => { 
    if (!user) return; 
    const data = await db.getCartItems(user.id); 
    setCart(data); 
    const count = await db.getCartCount(user.id); 
    setCartCount(count); 
  }, [user]);
  
  const handleAddToCart = useCallback(async (itemId, shopId, options = {}) => { 
    if (!user) return; 
    await db.addToCart(user.id, itemId, shopId || selectedShop?.id, options); 
    await loadCart(); 
  }, [user, selectedShop, loadCart]);
  
  const handleUpdateCartQty = useCallback(async (cartId, newQty) => { 
    await db.updateCartQty(cartId, newQty); 
    await loadCart(); 
  }, [loadCart]);
  
  const handleRemoveFromCart = useCallback(async (cartId) => { 
    await db.removeFromCart(cartId); 
    await loadCart(); 
  }, [loadCart]);
  
  const handleClearCart = useCallback(async () => { 
    if (!user) return; 
    await db.clearCart(user.id); 
    setCart([]); 
    setCartCount(0); 
  }, [user]);
  
  const handleGetCartTotal = useCallback(async () => { 
    if (!user) return 0; 
    return await db.getCartTotal(user.id); 
  }, [user]);

  const handleCreatePurchase = useCallback(async (shopId, shopName, subtotal, fee, total, paymentMethod, items, meta) => {
    if (!user) throw new Error("Not logged in");
    const pId = await db.createPurchase(user.id, shopId, shopName, subtotal, fee, total, paymentMethod, items);
    setCart([]); 
    setCartCount(0);
    await refreshUser();
    const pData = await db.getPurchases(user.id);
    setPurchases(pData);
    
    if (meta) {
      setActiveOrder({
        orderId: pId, 
        shopName, 
        address: meta.address,
        deliveryMinutes: meta.deliveryMinutes, 
        placedAt: Date.now(),
      });
    }
    return pId;
  }, [user, refreshUser]);

  const handleLoadPurchases = useCallback(async () => { 
    if (!user) return; 
    setPurchases(await db.getPurchases(user.id)); 
  }, [user]);

  useEffect(() => { 
    if (dbReady) { 
      loadShops();
      if (user) { 
        loadCart(); 
        handleLoadPurchases(); 
      } 
    } 
  }, [dbReady, user, loadShops, loadCart, handleLoadPurchases]);

  return (
    <AppContext.Provider value={{
      theme, 
      isDark, 
      setIsDark, 
      dbReady,
      user, 
      isAuthenticated, 
      login, 
      register, 
      logout, 
      refreshUser,
      cart, 
      cartCount, 
      loadCart,
      addToCart: handleAddToCart, 
      updateCartQty: handleUpdateCartQty,
      removeFromCart: handleRemoveFromCart, 
      clearCart: handleClearCart,
      getCartTotal: handleGetCartTotal, 
      getOptionsPrice: db.calculateOptionsPrice,
      selectedShop, 
      setSelectedShop,
      shops,
      createPurchase: handleCreatePurchase, 
      purchases, 
      loadPurchases: handleLoadPurchases,
      getPurchaseItems: db.getPurchaseItems,
      activeOrder, 
      setActiveOrder,
      navResetKey,
    }}>
      {children}
    </AppContext.Provider>
  );
}