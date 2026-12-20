import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from 'services/config';
import { formatDateTime, PAYMENT_LABELS } from 'utils/format';
import { toast } from 'utils/toast';
import { getOrderProductName } from 'types/order';
import type { Order } from 'types/order';
import 'styles/admin.css';

export default function OrderAdmin() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        setLoading(true);
        setError('');
        const { data } = await axios.get<Order[] | { orders?: Order[]; data?: Order[] }>(
          `${API_URL}/ordersall`,
          { signal: controller.signal }
        );
        setOrders(Array.isArray(data) ? data : data.orders || data.data || []);
      } catch (err) {
        if (axios.isCancel(err)) return;
        console.error('Error fetching orders:', err);
        setError((axios.isAxiosError(err) && err.response?.data?.error) || 'Failed to fetch orders.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, []);

  const confirmOrder = async (orderId: string) => {
    if (!orderId || confirmingId) return;
    try {
      setConfirmingId(orderId);
      await axios.put(`${API_URL}/orders/${orderId}`, { isSubmitted: true });
      toast('success', 'Order confirmed and sent to sales');
      // الأوردر المؤكد بيتشال من القايمة
      setOrders((prev) => prev.filter((o) => o._id !== orderId));
    } catch (err) {
      console.error('Error confirming order:', err);
      toast('error', (axios.isAxiosError(err) && err.response?.data?.error) || 'Could not confirm the order');
    } finally {
      setConfirmingId(null);
    }
  };

  return (
    <section>
      <div className="admin-head">
        <h1 className="admin-title">Orders</h1>
        {!loading && !error && (
          <span className="admin-count">{orders.length} {orders.length === 1 ? 'order' : 'orders'}</span>
        )}
      </div>

      {loading && <p className="admin-note" role="status">Loading orders…</p>}
      {error && <p className="admin-error" role="alert">{error}</p>}

      {!loading && !error && orders.length === 0 && (
        <div className="admin-empty">
          <h2>All caught up</h2>
          <p>There are no orders to show right now.</p>
        </div>
      )}

      <div className="admin-grid">
        {!loading &&
          orders.map((order, index) => {
            const confirmed = Boolean(order.isSubmitted);
            const shortId = order._id ? order._id.slice(-6).toUpperCase() : String(index + 1);
            return (
              <article key={order._id ?? index} className="admin-item admin-order">
                <header className="admin-order-head">
                  <div>
                    <h2 title={order._id}>Order #{shortId}</h2>
                    <span className="admin-muted">{formatDateTime(order.orderDate)}</span>
                  </div>
                  <span className={`admin-badge ${confirmed ? 'done' : 'wait'}`}>
                    {confirmed ? 'Confirmed' : 'Pending'}
                  </span>
                </header>

                <dl className="admin-details">
                  <div><dt>Customer</dt><dd>{order.name}</dd></div>
                  <div><dt>Email</dt><dd>{order.email}</dd></div>
                  <div><dt>Phone</dt><dd>{order.phone}</dd></div>
                  <div><dt>Address</dt><dd>{order.address}</dd></div>
                  <div><dt>Payment</dt><dd>{PAYMENT_LABELS[order.paymentMethod ?? ''] ?? order.paymentMethod}</dd></div>
                  <div><dt>Notes</dt><dd>{order.notes || 'None'}</dd></div>
                </dl>

                <ul className="admin-lines">
                  {(order.products || []).map((p, i) => (
                    <li key={i}><span>{getOrderProductName(p)}</span><em>× {p.quantity}</em></li>
                  ))}
                </ul>

                <footer className="admin-order-foot">
                  <div>
                    <span className="admin-muted">Shipping {order.shipping} EGP</span>
                    <strong> Total {order.totalAmount} EGP</strong>
                  </div>
                  {!confirmed && (
                    <button
                      type="button"
                      className="admin-btn"
                      onClick={() => confirmOrder(order._id)}
                      disabled={confirmingId === order._id}
                    >
                      {confirmingId === order._id ? 'Confirming…' : 'Confirm order'}
                    </button>
                  )}
                </footer>
              </article>
            );
          })}
      </div>
    </section>
  );
}