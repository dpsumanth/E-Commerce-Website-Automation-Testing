import React, { useEffect, useMemo, useState } from 'react';
import {
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_USERS,
} from './data/initialData';
import {
  getCartKeyForUser,
  KEYS,
  loadFromStorage,
  mergeCarts,
  saveToStorage,
} from './utils/storage';
import Navbar from './components/Navbar';
import FilterBar from './components/FilterBar';
import ProductList from './components/ProductList';
import ProductDetailModal from './components/ProductDetailModal';
import CartDrawer from './components/CartDrawer';
import AuthModal from './components/AuthModal';
import CheckoutModal from './components/CheckoutModal';
import OrdersView from './components/OrdersView';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  const [products, setProducts] = useState(() =>
    loadFromStorage(KEYS.products, INITIAL_PRODUCTS)
  );
  const [users, setUsers] = useState(() =>
    loadFromStorage(KEYS.users, INITIAL_USERS)
  );
  const [orders, setOrders] = useState(() =>
    loadFromStorage(KEYS.orders, INITIAL_ORDERS)
  );
  const [user, setUser] = useState(() => loadFromStorage(KEYS.session, null));
  const [cartsByOwner, setCartsByOwner] = useState(() =>
    loadFromStorage(KEYS.carts, { guest: [] })
  );

  const [activeView, setActiveView] = useState('store'); // 'store' | 'orders' | 'admin'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [priceRange, setPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const [inStockOnly, setInStockOnly] = useState(false);

  const [appliedPromo, setAppliedPromo] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [detailProduct, setDetailProduct] = useState(null);

  useEffect(() => saveToStorage(KEYS.products, products), [products]);
  useEffect(() => saveToStorage(KEYS.users, users), [users]);
  useEffect(() => saveToStorage(KEYS.orders, orders), [orders]);
  useEffect(() => saveToStorage(KEYS.session, user), [user]);
  useEffect(() => saveToStorage(KEYS.carts, cartsByOwner), [cartsByOwner]);

  const activeCartKey = getCartKeyForUser(user);
  const cart = cartsByOwner[activeCartKey] || [];

  const setActiveCart = (updater) => {
    setCartsByOwner((prev) => {
      const current = prev[activeCartKey] || [];
      const next = typeof updater === 'function' ? updater(current) : updater;
      return { ...prev, [activeCartKey]: next };
    });
  };

  const categories = useMemo(
    () => ['All', ...new Set(products.map((p) => p.category))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All' || product.category === selectedCategory;
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query);
      const matchesPrice =
        priceRange === 'all' ||
        (priceRange === 'under50' && product.price < 50) ||
        (priceRange === '50to100' && product.price >= 50 && product.price <= 100) ||
        (priceRange === 'over100' && product.price > 100);
      const matchesStock = !inStockOnly || product.stock > 0;

      return matchesCategory && matchesSearch && matchesPrice && matchesStock;
    });

    if (sortBy === 'price-asc') {
      return [...filtered].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...filtered].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'rating-desc') {
      return [...filtered].sort((a, b) => b.rating - a.rating);
    }
    return filtered;
  }, [products, searchQuery, selectedCategory, priceRange, sortBy, inStockOnly]);

  const visibleOrders = useMemo(() => {
    if (!user) {
      return orders.filter(
        (order) =>
          order.userEmail !== 'user@shopsmart.com' &&
          order.userEmail !== 'admin@shopsmart.com'
      );
    }
    return orders.filter(
      (order) => order.userEmail.toLowerCase() === user.email.toLowerCase()
    );
  }, [orders, user]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const handleAddToCart = (product, qtyToAdd = 1) => {
    const liveProduct = products.find((p) => p.id === product.id);
    if (!liveProduct || liveProduct.stock <= 0) return;

    setActiveCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      const currentQty = existing ? existing.quantity : 0;
      const nextQty = Math.min(liveProduct.stock, currentQty + qtyToAdd);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: nextQty } : item
        );
      }
      return [...prev, { ...liveProduct, quantity: nextQty }];
    });
  };

  const handleUpdateQty = (productId, nextQty) => {
    if (nextQty <= 0) {
      handleRemoveItem(productId);
      return;
    }
    const liveProduct = products.find((p) => p.id === productId);
    const maxStock = liveProduct ? liveProduct.stock : nextQty;
    setActiveCart((prev) =>
      prev.map((item) =>
        item.id === productId
          ? { ...item, quantity: Math.min(maxStock, nextQty) }
          : item
      )
    );
  };

  const handleRemoveItem = (productId) => {
    setActiveCart((prev) => prev.filter((item) => item.id !== productId));
  };

  const handleLoginSuccess = (loggedInUser) => {
    const targetKey = getCartKeyForUser(loggedInUser);
    setCartsByOwner((prev) => {
      const guestCart = prev.guest || [];
      const userCart = prev[targetKey] || [];
      const merged = mergeCarts(userCart, guestCart, products);
      return { ...prev, guest: [], [targetKey]: merged };
    });
    setUser(loggedInUser);
  };

  const handleRegisterUser = ({ name, email, password }) => {
    const newUser = {
      id: `usr-${Date.now()}`,
      name,
      email,
      password,
      role: 'customer',
      status: 'Active',
    };
    setUsers((prev) => [...prev, newUser]);
    return newUser;
  };

  const handleResetPassword = (email, newPassword) => {
    const exists = users.some((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!exists) return false;
    setUsers((prev) =>
      prev.map((u) =>
        u.email.toLowerCase() === email.toLowerCase()
          ? { ...u, password: newPassword }
          : u
      )
    );
    return true;
  };

  const handleLogout = () => {
    setUser(null);
    if (activeView === 'admin') setActiveView('store');
  };

  const handleOrderPlaced = (newOrder) => {
    setProducts((prev) =>
      prev.map((product) => {
        const ordered = newOrder.items.find((item) => item.id === product.id);
        if (!ordered) return product;
        return { ...product, stock: Math.max(0, product.stock - ordered.quantity) };
      })
    );
    setOrders((prev) => [newOrder, ...prev]);
    setActiveCart([]);
    setAppliedPromo('');
  };

  const handleCancelOrder = (orderId) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target || (target.status !== 'Placed' && target.status !== 'Packed')) return;

    setProducts((prev) =>
      prev.map((product) => {
        const ordered = target.items.find((item) => item.id === product.id);
        if (!ordered) return product;
        return { ...product, stock: product.stock + ordered.quantity };
      })
    );
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status: 'Cancelled' } : order
      )
    );
  };

  const handleRequestReturn = (orderId, reason) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? { ...order, status: 'Return Requested', returnReason: reason }
          : order
      )
    );
  };

  const handleAddProduct = (payload) => {
    const nextId =
      products.length > 0 ? Math.max(...products.map((p) => p.id)) + 1 : 1;
    setProducts((prev) => [...prev, { id: nextId, ...payload }]);
  };

  const handleUpdateProduct = (productId, updates) => {
    setProducts((prev) =>
      prev.map((product) =>
        product.id === productId ? { ...product, ...updates } : product
      )
    );
  };

  const handleDeleteProduct = (productId) => {
    setProducts((prev) => prev.filter((product) => product.id !== productId));
  };

  const handleUpdateOrderStatus = (orderId, nextStatus) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status: nextStatus } : order
      )
    );
  };

  const handleToggleUserStatus = (userId) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, status: u.status === 'Active' ? 'Blocked' : 'Active' }
          : u
      )
    );
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setPriceRange('all');
    setSortBy('default');
    setInStockOnly(false);
  };

  return (
    <div className="app-shell">
      <Navbar
        categories={categories}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        user={user}
        onOpenLogin={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        activeView={activeView}
        onNavigate={setActiveView}
        ordersCount={visibleOrders.length}
      />

      <main className="main-content">
        {activeView === 'store' && (
          <>
            <section className="hero">
              <h1>Quality Tech &amp; Lifestyle Essentials</h1>
              <p>
                Full-featured React + JavaScript E-Commerce storefront with Auth,
                Inventory, Cart, Checkout, Order Tracking, and Admin Dashboard.
              </p>
            </section>

            <FilterBar
              priceRange={priceRange}
              onPriceRangeChange={setPriceRange}
              sortBy={sortBy}
              onSortByChange={setSortBy}
              inStockOnly={inStockOnly}
              onInStockOnlyChange={setInStockOnly}
              totalMatched={filteredProducts.length}
              onResetFilters={handleResetFilters}
            />

            <ProductList
              products={filteredProducts}
              cart={cart}
              onAddToCart={handleAddToCart}
              onViewDetails={setDetailProduct}
            />
          </>
        )}

        {activeView === 'orders' && (
          <OrdersView
            orders={visibleOrders}
            user={user}
            onCancelOrder={handleCancelOrder}
            onRequestReturn={handleRequestReturn}
            onBackToStore={() => setActiveView('store')}
          />
        )}

        {activeView === 'admin' && user?.role === 'admin' && (
          <AdminDashboard
            products={products}
            orders={orders}
            users={users}
            currentUser={user}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onToggleUserStatus={handleToggleUserStatus}
            onBackToStore={() => setActiveView('store')}
          />
        )}
      </main>

      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        products={products}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        appliedPromo={appliedPromo}
        onApplyPromo={setAppliedPromo}
        onCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      {detailProduct && (
        <ProductDetailModal
          product={detailProduct}
          qtyInCart={
            cart.find((item) => item.id === detailProduct.id)?.quantity || 0
          }
          onClose={() => setDetailProduct(null)}
          onAddToCart={handleAddToCart}
        />
      )}

      {isAuthOpen && (
        <AuthModal
          isOpen={isAuthOpen}
          users={users}
          onClose={() => setIsAuthOpen(false)}
          onLoginSuccess={handleLoginSuccess}
          onRegisterUser={handleRegisterUser}
          onResetPassword={handleResetPassword}
        />
      )}

      {isCheckoutOpen && (
        <CheckoutModal
          isOpen={isCheckoutOpen}
          items={cart}
          appliedPromo={appliedPromo}
          onApplyPromo={setAppliedPromo}
          user={user}
          onClose={() => setIsCheckoutOpen(false)}
          onOrderPlaced={handleOrderPlaced}
          onViewOrders={() => setActiveView('orders')}
        />
      )}
    </div>
  );
}
