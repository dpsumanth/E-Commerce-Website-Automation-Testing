import React from 'react';

export default function Navbar({
  categories,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  cartCount,
  onOpenCart,
  user,
  onOpenLogin,
  onLogout,
  activeView,
  onNavigate,
  ordersCount,
}) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button
          type="button"
          className="brand brand-btn"
          onClick={() => onNavigate('store')}
          data-testid="brand-logo"
        >
          <span className="brand-icon">🛒</span>
          <span>ShopSmart</span>
        </button>

        <div className="nav-controls">
          <input
            type="text"
            className="search-input"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => {
              onSearchChange(e.target.value);
              if (activeView !== 'store') onNavigate('store');
            }}
            data-testid="search-input"
            aria-label="Search products"
          />

          <select
            className="category-select"
            value={selectedCategory}
            onChange={(e) => {
              onCategoryChange(e.target.value);
              if (activeView !== 'store') onNavigate('store');
            }}
            data-testid="category-filter"
            aria-label="Filter by category"
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="nav-actions">
          <button
            type="button"
            className={`btn ${activeView === 'orders' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => onNavigate(activeView === 'orders' ? 'store' : 'orders')}
            data-testid="orders-nav-btn"
          >
            My Orders ({ordersCount})
          </button>

          {user?.role === 'admin' && (
            <button
              type="button"
              className={`btn ${activeView === 'admin' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => onNavigate(activeView === 'admin' ? 'store' : 'admin')}
              data-testid="admin-nav-btn"
            >
              Admin
            </button>
          )}

          {user ? (
            <div className="user-info">
              <span className="user-badge" data-testid="user-badge">
                Hi, {user.name}
              </span>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onLogout}
                data-testid="logout-btn"
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onOpenLogin}
              data-testid="login-btn"
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            className="btn btn-primary cart-btn"
            onClick={onOpenCart}
            data-testid="cart-btn"
          >
            Cart (<span data-testid="cart-count">{cartCount}</span>)
          </button>
        </div>
      </div>
    </header>
  );
}
