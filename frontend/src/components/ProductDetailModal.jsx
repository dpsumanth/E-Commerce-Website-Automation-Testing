import React, { useState } from 'react';

export default function ProductDetailModal({
  product,
  qtyInCart,
  onClose,
  onAddToCart,
}) {
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const remainingAvailable = Math.max(0, product.stock - qtyInCart);

  const handleAdd = () => {
    if (remainingAvailable <= 0) return;
    onAddToCart(product, Math.min(quantity, remainingAvailable));
    onClose();
  };

  return (
    <div className="overlay" data-testid="product-detail-overlay">
      <div className="modal" data-testid="product-detail-modal">
        <div className="modal-header">
          <h2>Product Details</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            data-testid="close-detail-btn"
            aria-label="Close product details"
          >
            ✕
          </button>
        </div>

        <div className="detail-hero">
          <div className="detail-emoji">{product.image}</div>
          <div>
            <span className="badge">{product.category}</span>
            <h3 data-testid="detail-title">{product.name}</h3>
            <p className="rating">★ {product.rating} / 5.0</p>
          </div>
        </div>

        <p className="detail-desc" data-testid="detail-description">
          {product.description}
        </p>

        <div className="detail-stats">
          <div>
            <span className="muted-label">Price</span>
            <strong data-testid="detail-price">${product.price.toFixed(2)}</strong>
          </div>
          <div>
            <span className="muted-label">Availability</span>
            <strong data-testid="detail-stock">
              {product.stock > 0
                ? `${product.stock} in stock (${remainingAvailable} available to add)`
                : 'Out of Stock'}
            </strong>
          </div>
        </div>

        {remainingAvailable > 0 && (
          <div className="detail-qty-row">
            <span>Quantity:</span>
            <div className="cart-item-controls">
              <button
                type="button"
                className="qty-btn"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                data-testid="detail-qty-decrease"
              >
                -
              </button>
              <span data-testid="detail-qty-value">{quantity}</span>
              <button
                type="button"
                className="qty-btn"
                disabled={quantity >= remainingAvailable}
                onClick={() => setQuantity((q) => Math.min(remainingAvailable, q + 1))}
                data-testid="detail-qty-increase"
              >
                +
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          className="btn btn-primary btn-full"
          disabled={remainingAvailable <= 0}
          onClick={handleAdd}
          data-testid="detail-add-to-cart"
        >
          {product.stock === 0
            ? 'Out of Stock'
            : remainingAvailable <= 0
              ? 'Maximum Stock in Cart'
              : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}
