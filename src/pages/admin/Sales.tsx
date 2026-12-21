import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from 'services/config';
import { formatMoney, formatDateTime, PAYMENT_LABELS } from 'utils/format';
import { getOrderProductName } from 'types/order';
import type { Order } from 'types/order';
import 'styles/admin.css';

export default function Sales() {
  const [sales, setSales] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        setLoading(true);
        setError('');
        const { data } = await axios.get<Order[] | { orders?: Order[]; data?: Order[] }>(
          `${API_URL}/orderSubmited`,
          { signal: controller.signal }
        );
        setSales(Array.isArray(data) ? data : data.orders || data.data || []);
      } catch (err) {
        if (axios.isCancel(err)) return;
        console.error('Error fetching sales:', err);
        setError((axios.isAxiosError(err) && err.response?.data?.error) || 'Something went wrong while loading the sales.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, []);

  const totalRevenue = sales.reduce((sum, s) => sum + Number(s.totalAmount || 0), 0);
  const average = sales.length > 0 ? totalRevenue / sales.length : 0;

  return (
    <section>
      <h1 className="admin-title">Sales overview</h1>

      {loading && <p className="admin-note" role="status">Loading sales…</p>}
      {error && <p className="admin-error" role="alert">{error}</p>}

      {!loading && !error && (
        <>
          <div className="admin-stats">
            <div className="admin-stat tone-pink"><span>Total revenue</span><strong>{formatMoney(totalRevenue)} EGP</strong></div>
            <div className="admin-stat tone-blue"><span>Confirmed orders</span><strong>{sales.length}</strong></div>
            <div className="admin-stat tone-mint"><span>Average order</span><strong>{formatMoney(average)} EGP</strong></div>
          </div>

          {sales.length === 0 ? (
            <p className="admin-note">No confirmed orders yet.</p>
          ) : (
            <div className="admin-grid">
              {sales.map((sale, index) => {
                const shortId = sale._id ? sale._id.slice(-6).toUpperCase() : String(index + 1);
                return (
                  <article className="admin-item admin-order" key={sale._id ?? index}>
                    <header className="admin-order-head">
                      <div>
                        <h2 title={sale._id}>Order #{shortId}</h2>
                        <span className="admin-muted">{formatDateTime(sale.orderDate)}</span>
                      </div>
                      <strong>{formatMoney(sale.totalAmount)} EGP</strong>
                    </header>

                    <dl className="admin-details">
                      <div><dt>Customer</dt><dd>{sale.name || 'N/A'}</dd></div>
                      <div><dt>Email</dt><dd>{sale.email || 'N/A'}</dd></div>
                      <div><dt>Phone</dt><dd>{sale.phone || 'N/A'}</dd></div>
                      <div><dt>Address</dt><dd>{sale.address || 'N/A'}</dd></div>
                    </dl>

                    <ul className="admin-lines">
                      {sale.products && sale.products.length > 0 ? (
                        sale.products.map((p, i) => (
                          <li key={i}><span>{getOrderProductName(p)}</span><em>× {p.quantity}</em></li>
                        ))
                      ) : (
                        <li>No products listed.</li>
                      )}
                    </ul>

                    <footer className="admin-order-foot">
                      <span>{PAYMENT_LABELS[sale.paymentMethod ?? ''] ?? (sale.paymentMethod || 'N/A')}</span>
                      <span>Shipping {sale.shipping ?? 0} EGP</span>
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}