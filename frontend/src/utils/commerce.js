import { PROMO_CODES, TAX_RATE } from '../data/initialData';

/**
 * Validates password strength: >= 8 chars, uppercase, lowercase, digit, and special character.
 */
export function validatePassword(password) {
  if (!password || password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must include at least one uppercase letter.';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must include at least one lowercase letter.';
  }
  if (!/[0-9]/.test(password)) {
    return 'Password must include at least one number.';
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return 'Password must include at least one special character.';
  }
  return '';
}

/**
 * Computes consistent subtotal, coupon discount, tax, and grand total for cart & checkout.
 */
export function calculateOrderTotals(items, promoCode) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountRate = promoCode ? PROMO_CODES[promoCode] || 0 : 0;
  const discount = Number((subtotal * discountRate).toFixed(2));
  const taxableAmount = Math.max(0, subtotal - discount);
  const tax = Number((taxableAmount * TAX_RATE).toFixed(2));
  const total = Number((taxableAmount + tax).toFixed(2));

  return { subtotal, discount, discountRate, tax, total };
}
