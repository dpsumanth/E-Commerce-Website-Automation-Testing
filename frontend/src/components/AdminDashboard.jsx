import React, { useState } from 'react';
import { ORDER_STATUSES } from '../data/initialData';

const EMPTY_PRODUCT_FORM = {
  id: null,
  name: '',
  category: 'Electronics',
  price: '',
  stock: '',
  rating: '4.5',
  description: '',
  image: '📦',
};

export default function AdminDashboard({
  products,
  orders,
  users,
  currentUser,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onToggleUserStatus,
  onBackToStore,
}) {
  const [activeTab, setActiveTab] = useState('products'); // 'products' | 'orders' | 'users'
  const [form, setForm] = useState(EMPTY_PRODUCT_FORM);
  const [formError, setFormError] = useState('');

  const handleSaveProduct = (e) => {
    e.preventDefault();
    const price = Number(form.price);
    const stock = Number(form.stock);
    const rating = Number(form.rating);

    if (!form.name.trim() || !form.description.trim() || Number.isNaN(price) || price <= 0) {
      setFormError('Valid product name, description, and positive price are required.');
      return;
    }
    if (Number.isNaN(stock) || stock < 0) {
      setFormError('Stock must be 0 or greater.');
      return;
    }

    setFormError('');
    const payload = {
      name: form.name.trim(),
      category: form.category,
      price,
      stock,
      rating: Number.isNaN(rating) ? 4.5 : Math.min(5, Math.max(1, rating)),
      description: form.description.trim(),
      image: form.image.trim() || '📦',
    };

    if (form.id) {
      onUpdateProduct(form.id, payload);
    } else {
      onAddProduct(payload);
    }
    setForm(EMPTY_PRODUCT_FORM);
  };

  const handleEditClick = (product) => {
    setForm({
      id: product.id,
      name: product.name,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock),
      rating: String(product.rating),
      description: product.description,
      image: product.image,
    });
    setFormError('');
  };

  return (
    <section className="panel-section" data-testid="admin-dashboard">
      <div className="section-header">
        <div>
          <h2>Admin Dashboard</h2>
          <p className="muted-subtitle">
            Manage products, inventory, customer orders, and user accounts.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onBackToStore}
          data-testid="admin-back-btn"
        >
          Back to Store
        </button>
      </div>

      <div className="admin-tabs">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
          data-testid="admin-tab-products"
        >
          Products &amp; Inventory ({products.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
          data-testid="admin-tab-orders"
        >
          Customer Orders ({orders.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
          data-testid="admin-tab-users"
        >
          Manage Users ({users.length})
        </button>
      </div>

      {activeTab === 'products' && (
        <div className="admin-grid">
          <form className="admin-card form-stack" onSubmit={handleSaveProduct}>
            <h3>{form.id ? `Edit Product #${form.id}` : 'Add New Product'}</h3>

            <label>
              Name
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Smart Webcam 1080p"
                data-testid="admin-product-name"
              />
            </label>

            <div className="two-col">
              <label>
                Category
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  data-testid="admin-product-category"
                >
                  <option value="Electronics">Electronics</option>
                  <option value="Accessories">Accessories</option>
                  <option value="Lifestyle">Lifestyle</option>
                  <option value="Home">Home</option>
                </select>
              </label>

              <label>
                Icon
                <input
                  type="text"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  data-testid="admin-product-image"
                />
              </label>
            </div>

            <div className="two-col">
              <label>
                Price ($)
                <input
                  type="number"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="55"
                  data-testid="admin-product-price"
                />
              </label>

              <label>
                Stock
                <input
                  type="number"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  placeholder="10"
                  data-testid="admin-product-stock"
                />
              </label>
            </div>

            <label>
              Description
              <textarea
                rows="2"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Short product description"
                data-testid="admin-product-desc"
              />
            </label>

            {formError && <p className="error-text">{formError}</p>}

            <div className="modal-actions-row">
              <button
                type="submit"
                className="btn btn-primary btn-full"
                data-testid="admin-save-product-btn"
              >
                {form.id ? 'Update Product' : 'Add Product'}
              </button>
              {form.id && (
                <button
                  type="button"
                  className="btn btn-secondary btn-full"
                  onClick={() => setForm(EMPTY_PRODUCT_FORM)}
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>

          <div className="admin-card table-wrap">
            <h3>Inventory Catalog</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} data-testid={`admin-product-row-${product.id}`}>
                    <td>{product.name}</td>
                    <td>{product.category}</td>
                    <td>${product.price.toFixed(2)}</td>
                    <td>
                      <div className="stock-controls">
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() =>
                            onUpdateProduct(product.id, {
                              stock: Math.max(0, product.stock - 1),
                            })
                          }
                          data-testid={`admin-stock-dec-${product.id}`}
                        >
                          -
                        </button>
                        <span data-testid={`admin-stock-val-${product.id}`}>
                          {product.stock}
                        </span>
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() =>
                            onUpdateProduct(product.id, { stock: product.stock + 1 })
                          }
                          data-testid={`admin-stock-inc-${product.id}`}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="table-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleEditClick(product)}
                        data-testid={`admin-edit-product-${product.id}`}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => onDeleteProduct(product.id)}
                        data-testid={`admin-delete-product-${product.id}`}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="admin-card table-wrap">
          <h3>Customer Orders</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Current Status</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} data-testid={`admin-order-row-${order.id}`}>
                  <td>{order.id}</td>
                  <td>{order.customerEmail || order.userEmail}</td>
                  <td>${order.total.toFixed(2)}</td>
                  <td>
                    <span className="status-pill">{order.status}</span>
                  </td>
                  <td>
                    <select
                      value={order.status}
                      onChange={(e) => onUpdateOrderStatus(order.id, e.target.value)}
                      data-testid={`admin-order-status-${order.id}`}
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="admin-card table-wrap">
          <h3>Registered Users</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isSelf = currentUser && u.email === currentUser.email;
                return (
                  <tr key={u.id} data-testid={`admin-user-row-${u.id}`}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.role}</td>
                    <td data-testid={`admin-user-status-${u.id}`}>{u.status}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={isSelf}
                        onClick={() => onToggleUserStatus(u.id)}
                        data-testid={`admin-toggle-user-${u.id}`}
                      >
                        {u.status === 'Active' ? 'Block' : 'Unblock'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
