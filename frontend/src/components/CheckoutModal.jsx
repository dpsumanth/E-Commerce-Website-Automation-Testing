import React, { useState } from 'react';
import { PROMO_CODES } from '../data/initialData';
import { calculateOrderTotals } from '../utils/commerce';

export default function CheckoutModal({
  isOpen,
  items,
  appliedPromo,
  onApplyPromo,
  user,
  onClose,
  onOrderPlaced,
  onViewOrders,
}) {
  const [fullName, setFullName] = useState(user ? user.name : '');
  const [email, setEmail] = useState(user ? user.email : '');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [couponInput, setCouponInput] = useState(appliedPromo || '');
  const [couponFeedback, setCouponFeedback] = useState('');
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [error, setError] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  if (!isOpen) return null;

  const { subtotal, discount, tax, total } = calculateOrderTotals(items, appliedPromo);

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      onApplyPromo('');
      setCouponFeedback('');
      return;
    }
    if (!PROMO_CODES[code]) {
      setCouponFeedback('Invalid coupon code.');
      return;
    }
    onApplyPromo(code);
    setCouponFeedback(`Coupon ${code} applied!`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setPaymentError('');

    if (!fullName.trim() || !email.trim() || !address.trim()) {
      setError('Please complete all required shipping fields.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');

    if (simulateFailure) {
      setPaymentError(
        'Payment declined by gateway. Please retry or choose another payment method.'
      );
      return;
    }

    const generatedId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const newOrder = {
      id: generatedId,
      userEmail: (user ? user.email : email.trim()).toLowerCase(),
      customerName: fullName.trim(),
      customerEmail: email.trim().toLowerCase(),
      shippingAddress: address.trim(),
      paymentMethod,
      items: items.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
      subtotal,
      discount,
      promoCode: appliedPromo,
      tax,
      total,
      status: 'Placed',
      createdAt: new Date().toISOString().slice(0, 10),
      returnReason: '',
    };

    onOrderPlaced(newOrder);
    setConfirmedOrder(newOrder);
  };

  const handleCloseModal = () => {
    setConfirmedOrder(null);
    setError('');
    setPaymentError('');
    onClose();
  };

  return (
    <div className="overlay" data-testid="checkout-overlay">
      <div className="modal modal-wide" data-testid="checkout-modal">
        <div className="modal-header">
          <h2>{confirmedOrder ? 'Order Confirmed' : 'Checkout & Payment'}</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={handleCloseModal}
            data-testid="close-checkout-btn"
            aria-label="Close checkout"
          >
            ✕
          </button>
        </div>

        {confirmedOrder ? (
          <div className="order-success" data-testid="order-confirmation">
            <div className="success-icon">✓</div>
            <h3>Thank you for your order, {confirmedOrder.customerName}!</h3>
            <p>
              Order ID: <strong data-testid="order-id">{confirmedOrder.id}</strong>
            </p>
            <p className="order-meta">
              Total Paid: <strong>${confirmedOrder.total.toFixed(2)}</strong> · Status:{' '}
              <strong>{confirmedOrder.status}</strong>
            </p>
            <p>Confirmation details saved for {confirmedOrder.customerEmail}.</p>
            <div className="modal-actions-row">
              <button
                type="button"
                className="btn btn-secondary btn-full"
                onClick={() => {
                  handleCloseModal();
                  onViewOrders();
                }}
                data-testid="view-orders-after-checkout"
              >
                Track Order
              </button>
              <button
                type="button"
                className="btn btn-primary btn-full"
                onClick={handleCloseModal}
                data-testid="continue-shopping-btn"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="form-stack">
            <label>
              Full Name
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Alex Johnson"
                data-testid="checkout-name"
              />
            </label>

            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@example.com"
                data-testid="checkout-email"
              />
            </label>

            <label>
              Shipping Address
              <textarea
                rows="2"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="123 MG Road, Bangalore"
                data-testid="checkout-address"
              />
            </label>

            <label>
              Payment Method
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                data-testid="checkout-payment"
              >
                <option value="card">Credit / Debit Card</option>
                <option value="upi">UPI</option>
                <option value="cod">Cash on Delivery</option>
              </select>
            </label>

            <div className="promo-form">
              <input
                type="text"
                placeholder="Coupon code (SAVE10 / WELCOME20)"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                data-testid="checkout-coupon-input"
              />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleApplyCoupon}
                data-testid="checkout-apply-coupon-btn"
              >
                Apply
              </button>
            </div>
            {couponFeedback && (
              <p
                className={appliedPromo ? 'success-text' : 'error-text'}
                data-testid="checkout-coupon-feedback"
              >
                {couponFeedback}
              </p>
            )}

            <label className="checkbox-label failure-toggle">
              <input
                type="checkbox"
                checked={simulateFailure}
                onChange={(e) => setSimulateFailure(e.target.checked)}
                data-testid="simulate-payment-failure"
              />
              Simulate Payment Gateway Failure
            </label>

            <div className="checkout-breakdown">
              <div className="summary-row">
                <span>Subtotal</span>
                <span data-testid="checkout-subtotal">${subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="summary-row discount">
                  <span>Discount ({appliedPromo})</span>
                  <span data-testid="checkout-discount">-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="summary-row">
                <span>Tax (10%)</span>
                <span data-testid="checkout-tax">${tax.toFixed(2)}</span>
              </div>
              <div className="summary-row total">
                <span>Order Total</span>
                <span data-testid="checkout-total">${total.toFixed(2)}</span>
              </div>
            </div>

            {error && (
              <p className="error-text" data-testid="checkout-error">
                {error}
              </p>
            )}
            {paymentError && (
              <p className="error-text payment-error-box" data-testid="payment-error">
                {paymentError}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-full"
              data-testid="place-order-btn"
            >
              Place Order
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
