import { useEffect, useState } from 'react';
import { Col, Container, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';
import { useAppSelector } from 'app/hooks';
import { useLogout } from 'features/auth/useLogout';
import AccountSidebar from 'components/layout/AccountSidebar/AccountSidebar';
import { API_URL } from 'services/config';
import type { Order, OrderProduct } from 'types/order';
import 'styles/account.css';
import './Orders.css';

const getProductName = (item: OrderProduct): string =>
  (typeof item.product === 'object' && item.product?.name) || item.name || 'Name unavailable';

export default function Orders() {
  const user = useAppSelector((state) => state.auth.user);
  const handleLogout = useLogout();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError('');
        const { data } = await axios.get<Order[] | { orders?: Order[]; data?: Order[] }>(
          `${API_URL}/orders`,
          { signal: controller.signal }
        );
        setOrders(Array.isArray(data) ? data : data.orders || data.data || []);
      } catch (err) {
        if (axios.isCancel(err)) return;
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          setOrders([]);
        } else {
          console.error('Error fetching orders:', err);
          setError('Something went wrong while loading your orders. Please try again.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchOrders();
    return () => controller.abort();
  }, []);

  const handleDelete = async (orderId: string) => {
    const { isConfirmed } = await Swal.fire({
      icon: 'warning',
      title: 'Delete this order?',
      text: 'This cannot be undone.',
      showCancelButton: true,
      confirmButtonText: 'Delete order',
      cancelButtonText: 'Keep it',
      confirmButtonColor: '#7a5ca8',
    });
    if (!isConfirmed) return;

    try {
      setDeletingId(orderId);
      setError('');
      await axios.delete(`${API_URL}/orders/${orderId}`);
      setOrders((prev) => prev.filter((order) => order._id !== orderId));
    } catch (err) {
      console.error('Error deleting order:', err);
      const message = axios.isAxiosError(err) ? err.response?.data?.error : undefined;
      setError(message || 'Could not delete the order. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <Container className="orders-page account-page my-5">
      <Row className="g-4">
        <Col md={3}>
          <AccountSidebar user={user} onLogout={handleLogout} />
        </Col>

        <Col md={9}>
          <h1 className="orders-title">Your orders</h1>

          {loading && <div className="orders-status" role="status">Loading your orders…</div>}
          {error && <p className="error-message" role="alert">{error}</p>}

          {!loading && !error && orders.length === 0 && (
            <div className="orders-empty">
              <h2>No orders yet</h2>
              <p>When you place an order it will show up here.</p>
              <Link to="/category/all" className="orders-btn">Start shopping</Link>
            </div>
          )}

          <Row className="g-4">
            {!loading &&
              orders.map((order, index) => {
                const confirmed = Boolean(order.isSubmitted);
                return (
                  <Col lg={6} xl={4} key={order._id}>
                    <article className="order-card">
                      <header className="order-top">
                        <h2 className="order-number">Order #{index + 1}</h2>
                        <span className={`order-badge ${confirmed ? 'done' : 'wait'}`}>
                          {confirmed ? 'Confirmed' : 'Pending'}
                        </span>
                      </header>

                      <ul className="order-items">
                        {order.products && order.products.length > 0 ? (
                          order.products.map((item, i) => (
                            <li key={i}>
                              <span>{getProductName(item)}</span>
                              <em>× {item.quantity}</em>
                            </li>
                          ))
                        ) : (
                          <li>No products in this order.</li>
                        )}
                      </ul>

                      <div className="order-total">
                        <span>Total</span>
                        <strong>{order.totalAmount} EGP</strong>
                      </div>

                      {confirmed ? (
                        <p className="order-note success">
                          Order confirmed. A delivery agent will contact you soon.
                        </p>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="order-delete"
                            onClick={() => handleDelete(order._id)}
                            disabled={deletingId === order._id}
                          >
                            {deletingId === order._id ? 'Deleting…' : 'Delete order'}
                          </button>
                          <p className="order-note">
                            You can delete an order only until the seller confirms it.
                          </p>
                        </>
                      )}
                    </article>
                  </Col>
                );
              })}
          </Row>
        </Col>
      </Row>
    </Container>
  );
}