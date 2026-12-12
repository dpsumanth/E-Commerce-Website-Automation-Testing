import React, { useState } from 'react';

const TRACK_STEPS = ['Placed', 'Packed', 'Shipped', 'Delivered'];

export default function OrdersView({
  orders,
  user,
  onCancelOrder,
  onRequestReturn,
  onBackToStore,
}) {
  const [returnDraftId, setReturnDraftId] = useState(null);
  const [returnReason, setReturnReason] = useState('');
  const [returnError, setReturnError] = useState('');

  const handleOpenReturn = (orderId) => {
    setReturnDraftId(orderId);
    setReturnReason('');
    setReturnError('');
  };

  const handleSubmitReturn = (orderId) => {
    if (!returnReason.trim()) {
      setReturnError('Please provide a reason for the return/refund.');
      return;
    }
    onRequestReturn(orderId, returnReason.trim());
    setReturnDraftId(null);
    setReturnReason('');
    setReturnError('');
  };

  return (
    <section className="panel-section" data-testid="orders-view">
      <div className="section-header">
        <div>
          <h2>Order Management &amp; Tracking</h2>
          <p className="muted-subtitle">
            {user
              ? `Showing orders for ${user.email}`
              : 'Showing recent guest orders (Sign in to view saved account orders)'}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onBackToStore}
          data-testid="back-to-store-btn"
        >
          Back to Store
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state" data-testid="empty-orders">
          <h3>No orders yet</h3>
          <p>Add items from the catalog and complete checkout to track orders here.</p>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => {
            const stepIndex = TRACK_STEPS.indexOf(order.status);
            const canCancel = order.status === 'Placed' || order.status === 'Packed';
            const canReturn = order.status === 'Delivered';

            return (
              <article
                key={order.id}
                className="order-card"
                data-testid={`order-card-${order.id}`}
              >
                <div className="order-card-header">
                  <div>
                    <strong data-testid={`order-card-id-${order.id}`}>{order.id}</strong>
                    <span className="order-date"> · Placed on {order.createdAt}</span>
                  </div>
                  <span
                    className={`status-pill status-${order.status.toLowerCase().replace(/\s+/g, '-')}`}
                    data-testid={`order-status-${order.id}`}
                  >
                    {order.status}
                  </span>
                </div>

                {stepIndex >= 0 ? (
                  <div className="track-steps" data-testid={`track-steps-${order.id}`}>
                    {TRACK_STEPS.map((step, idx) => (
                      <div
                        key={step}
                        className={`track-step ${idx <= stepIndex ? 'completed' : ''}`}
                      >
                        <span className="track-dot">{idx <= stepIndex ? '✓' : idx + 1}</span>
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="order-special-status">
                    Status Update: <strong>{order.status}</strong>
                    {order.returnReason ? ` — Reason: "${order.returnReason}"` : ''}
                  </p>
                )}

                <ul className="order-items-mini">
                  {order.items.map((item) => (
                    <li key={`${order.id}-${item.id}`}>
                      {item.name} × {item.quantity} (${(item.price * item.quantity).toFixed(2)})
                    </li>
                  ))}
                </ul>

                <div className="order-card-footer">
                  <div className="order-meta-col">
                    <span>Ship to: {order.shippingAddress}</span>
                    <strong>Total: ${order.total.toFixed(2)}</strong>
                  </div>

                  <div className="order-actions">
                    {canCancel && (
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => onCancelOrder(order.id)}
                        data-testid={`cancel-order-${order.id}`}
                      >
                        Cancel Order
                      </button>
                    )}

                    {canReturn && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleOpenReturn(order.id)}
                        data-testid={`request-return-${order.id}`}
                      >
                        Request Return / Refund
                      </button>
                    )}
                  </div>
                </div>

                {returnDraftId === order.id && (
                  <div className="return-box" data-testid={`return-form-${order.id}`}>
                    <input
                      type="text"
                      placeholder="Reason for return or refund (e.g. Damaged item)"
                      value={returnReason}
                      onChange={(e) => setReturnReason(e.target.value)}
                      data-testid={`return-reason-${order.id}`}
                    />
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleSubmitReturn(order.id)}
                      data-testid={`submit-return-${order.id}`}
                    >
                      Submit Request
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setReturnDraftId(null)}
                    >
                      Cancel
                    </button>
                    {returnError && <p className="error-text">{returnError}</p>}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
