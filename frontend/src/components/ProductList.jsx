import React from 'react';

export default function ProductList({
  products,
  cart,
  onAddToCart,
  onViewDetails,
}) {
  if (products.length === 0) {
    return (
      <div className="empty-state" data-testid="empty-products">
        <h3>No products found</h3>
        <p>Try adjusting your search term, category, or price filter.</p>
      </div>
    );
  }

  return (
    <section className="product-grid" data-testid="product-grid">
      {products.map((product) => {
        const cartItem = cart.find((item) => item.id === product.id);
        const qtyInCart = cartItem ? cartItem.quantity : 0;
        const outOfStock = product.stock <= 0;
        const maxReached = !outOfStock && qtyInCart >= product.stock;

        let stockLabel = `In Stock (${product.stock} left)`;
        let stockClass = 'stock-ok';
        if (outOfStock) {
          stockLabel = 'Out of Stock';
          stockClass = 'stock-out';
        } else if (product.stock <= 5) {
          stockLabel = `Low Stock (${product.stock} left)`;
          stockClass = 'stock-low';
        }

        return (
          <article
            key={product.id}
            className="product-card"
            data-testid={`product-card-${product.id}`}
          >
            <div className="product-emoji" aria-hidden="true">
              {product.image}
            </div>
            <div className="product-meta">
              <span className="badge">{product.category}</span>
              <span className="rating" data-testid={`product-rating-${product.id}`}>
                ★ {product.rating}
              </span>
            </div>
            <h2 className="product-title" data-testid={`product-title-${product.id}`}>
              {product.name}
            </h2>
            <p className="product-desc">{product.description}</p>
            <span
              className={`stock-badge ${stockClass}`}
              data-testid={`product-stock-${product.id}`}
            >
              {stockLabel}
            </span>
            <div className="product-footer">
              <span className="product-price" data-testid={`product-price-${product.id}`}>
                ${product.price.toFixed(2)}
              </span>
              <div className="card-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onViewDetails(product)}
                  data-testid={`view-details-${product.id}`}
                >
                  Details
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={outOfStock || maxReached}
                  onClick={() => onAddToCart(product, 1)}
                  data-testid={`add-to-cart-${product.id}`}
                >
                  {outOfStock ? 'Out of Stock' : maxReached ? 'Max in Cart' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}
