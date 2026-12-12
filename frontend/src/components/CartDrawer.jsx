import React, { useState } from 'react';
import { PROMO_CODES } from '../data/initialData';
import { calculateOrderTotals } from '../utils/commerce';

export default function CartDrawer({
  isOpen,
  items,
  products,
  onClose,
  onUpdateQty,
  onRemoveItem,
  appliedPromo,
  onApplyPromo,
  onCheckout,
}) {
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');

  if (!isOpen) return null;

  const { subtotal, discount, discountRate, tax, total } = calculateOrderTotals(
    items,
    appliedPromo
  );

  const handlePromoSubmit = (e) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromoError('Please enter a promo code.');
      return;
    }
    if (!PROMO_CODES[code]) {
      setPromoError('Invalid promo code. Try SAVE10 or WELCOME20.');
      return;
    }
    setPromoError('');
    onApplyPromo(code);
  };

  return (
    <div className="overlay" data-testid="cart-overlay">
      <aside className="drawer" data-testid="cart-drawer">
        <div className="drawer-header">
          <h2>Shopping Cart</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            data-testid="close-cart-btn"
            aria-label="Close cart"
          >
            ✕
          </button>
        </div>

        {items.length === 0 ? (
          <div className="empty-cart" data-testid="empty-cart">
            <p>Your cart is empty.</p>
          </div>
        ) : (
          <>
            <ul className="cart-items">
              {items.map((item) => {
                const liveProduct = products.find((p) => p.id === item.id);
                const maxStock = liveProduct ? liveProduct.stock : item.quantity;
                const atStockLimit = item.quantity >= maxStock;

                return (
                  <li key={item.id} className="cart-item" data-testid={`cart-item-${item.id}`}>
                    <div className="cart-item-info">
                      <strong>{item.name}</strong>
                      <span>${item.price.toFixed(2)} each</span>
                    </div>
                    <div className="cart-item-controls">
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                        data-testid={`decrease-qty-${item.id}`}
                      >
                        -
                      </button>
                      <span data-testid={`item-qty-${item.id}`}>{item.quantity}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        disabled={atStockLimit}
                        onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                        data-testid={`increase-qty-${item.id}`}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="remove-btn"
                        onClick={() => onRemoveItem(item.id)}
                        data-testid={`remove-item-${item.id}`}
                      >
                        Remove
                      </button>
                    </div>
                    {atStockLimit && (
                      <span
                        className="stock-warning"
                        data-testid={`stock-limit-msg-${item.id}`}
                      >
                        Max stock reached ({maxStock} available)
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>

            <form className="promo-form" onSubmit={handlePromoSubmit}>
              <input
                type="text"
                placeholder="Promo code (e.g. SAVE10)"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                data-testid="promo-input"
              />
              <button
                type="submit"
                className="btn btn-secondary"
                data-testid="apply-promo-btn"
              >
                Apply
              </button>
            </form>
            {promoError && (
              <p className="error-text" data-testid="promo-error">
                {promoError}
              </p>
            )}
            {appliedPromo && (
              <p className="success-text" data-testid="promo-success">
                Applied {appliedPromo} ({Math.round(discountRate * 100)}% off)
              </p>
            )}

            <div className="cart-summary">
              <div className="summary-row">
                <span>Subtotal</span>
                <span data-testid="cart-subtotal">${subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="summary-row discount">
                  <span>Discount</span>
                  <span data-testid="cart-discount">-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="summary-row">
                <span>Tax (10%)</span>
                <span data-testid="cart-tax">${tax.toFixed(2)}</span>
              </div>
              <div className="summary-row total">
                <span>Total</span>
                <span data-testid="cart-total">${total.toFixed(2)}</span>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-full"
                onClick={onCheckout}
                data-testid="checkout-btn"
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
