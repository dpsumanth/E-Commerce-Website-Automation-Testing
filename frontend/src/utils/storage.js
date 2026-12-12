const KEYS = {
  products: 'shopsmart_products_v2',
  users: 'shopsmart_users_v2',
  orders: 'shopsmart_orders_v2',
  session: 'shopsmart_session_v2',
  carts: 'shopsmart_carts_v2',
};

export function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browser environments.
  }
}

export function getCartKeyForUser(user) {
  return user ? user.email.toLowerCase() : 'guest';
}

export function mergeCarts(baseCart, incomingCart, products) {
  const merged = [...baseCart];
  for (const incoming of incomingCart) {
    const product = products.find((p) => p.id === incoming.id);
    const maxStock = product ? product.stock : incoming.quantity;
    if (maxStock <= 0) continue;

    const existingIndex = merged.findIndex((item) => item.id === incoming.id);
    if (existingIndex >= 0) {
      merged[existingIndex] = {
        ...merged[existingIndex],
        quantity: Math.min(maxStock, merged[existingIndex].quantity + incoming.quantity),
      };
    } else {
      merged.push({
        ...incoming,
        quantity: Math.min(maxStock, incoming.quantity),
      });
    }
  }
  return merged;
}

export { KEYS };
