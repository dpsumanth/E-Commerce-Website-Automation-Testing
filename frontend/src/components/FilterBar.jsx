import React from 'react';

export default function FilterBar({
  priceRange,
  onPriceRangeChange,
  sortBy,
  onSortByChange,
  inStockOnly,
  onInStockOnlyChange,
  totalMatched,
  onResetFilters,
}) {
  return (
    <div className="filter-bar" data-testid="filter-bar">
      <div className="filter-group">
        <label className="filter-label">
          Price:
          <select
            value={priceRange}
            onChange={(e) => onPriceRangeChange(e.target.value)}
            data-testid="price-filter"
          >
            <option value="all">All Prices</option>
            <option value="under50">Under $50</option>
            <option value="50to100">$50 – $100</option>
            <option value="over100">Over $100</option>
          </select>
        </label>

        <label className="filter-label">
          Sort By:
          <select
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value)}
            data-testid="sort-select"
          >
            <option value="default">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating-desc">Rating: High to Low</option>
          </select>
        </label>

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => onInStockOnlyChange(e.target.checked)}
            data-testid="in-stock-checkbox"
          />
          In Stock Only
        </label>
      </div>

      <div className="filter-meta">
        <span data-testid="product-count-label">{totalMatched} products</span>
        <button
          type="button"
          className="link-btn"
          onClick={onResetFilters}
          data-testid="clear-filters-btn"
        >
          Reset Filters
        </button>
      </div>
    </div>
  );
}
