// OrderAdmin.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { API_URL } from '../config';
import './css/OrderAdmin.css';

// MongoDB returns _id, so we support both
const getId = (obj) => obj?._id ?? obj?.id;

const authHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : undefined;
};

const formatDateTime = (iso) =>
    iso
        ? new Date(iso).toLocaleString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
          })
        : '—';

const PAYMENT_LABELS = {
    cashOnDelivery: 'Cash on delivery',
};

const OrderAdmin = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [confirmingId, setConfirmingId] = useState(null);

    useEffect(() => {
        const controller = new AbortController();

        const fetchOrders = async () => {
            try {
                setLoading(true);
                setError('');
                const { data } = await axios.get(`${API_URL}/ordersall`, {
                    signal: controller.signal,
                    headers: authHeaders(),
                });
                setOrders(Array.isArray(data) ? data : data.orders || data.data || []);
            } catch (err) {
                if (axios.isCancel(err)) return;
                console.error('Error fetching orders:', err);
                setError(err.response?.data?.error || 'Failed to fetch orders.');
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        };

        fetchOrders();
        return () => controller.abort();
    }, []);

    const confirmOrder = async (orderId) => {
        if (!orderId || confirmingId) return;

        try {
            setConfirmingId(orderId);
            await axios.put(
                `${API_URL}/orders/${orderId}`,
                { isSubmitted: true },
                { headers: authHeaders() }
            );

            Swal.fire({
                title: 'Order confirmed!',
                text: 'The order was sent to the sales team.',
                icon: 'success',
                confirmButtonText: 'Great',
                confirmButtonColor: '#7209b7',
            });

            // Remove the confirmed order from the list
            setOrders((prev) => prev.filter((order) => getId(order) !== orderId));
        } catch (err) {
            console.error('Error confirming order:', err);
            Swal.fire({
                title: 'Something went wrong',
                text: err.response?.data?.error || 'Could not confirm the order. Please try again.',
                icon: 'error',
                confirmButtonText: 'OK',
                confirmButtonColor: '#7209b7',
            });
        } finally {
            setConfirmingId(null);
        }
    };

    return (
        <div className="admin-orders container my-5">
            <div className="admin-orders-head">
                <h1 className="gradient-text">Orders</h1>
                {!loading && !error && (
                    <span className="admin-orders-count">
                        {orders.length} {orders.length === 1 ? 'order' : 'orders'}
                    </span>
                )}
            </div>

            {loading && (
                <div className="admin-orders-status" role="status">
                    <span className="admin-orders-spinner" aria-hidden="true" />
                    Loading orders…
                </div>
            )}

            {error && <p className="error-message">{error}</p>}

            {!loading && !error && orders.length === 0 && (
                <div className="admin-orders-empty">
                    <div className="admin-orders-empty-icon" aria-hidden="true">✓</div>
                    <h2>All caught up</h2>
                    <p>There are no orders to show right now.</p>
                </div>
            )}

            <div className="admin-order-rows">
                {!loading &&
                    orders.map((order, index) => {
                        const orderId = getId(order);
                        const confirmed = Boolean(order.isSubmitted);
                        const shortId = orderId ? String(orderId).slice(-6).toUpperCase() : index + 1;

                        return (
                            <article key={orderId ?? index} className="admin-order-card">
                                <header className="admin-order-header">
                                    <div>
                                        <h2 className="admin-order-id" title={orderId}>
                                            Order #{shortId}
                                        </h2>
                                        <span className="admin-order-date">
                                            {formatDateTime(order.orderDate)}
                                        </span>
                                    </div>
                                    <span className={`admin-order-badge ${confirmed ? 'done' : 'wait'}`}>
                                        {confirmed ? 'Confirmed' : 'Pending'}
                                    </span>
                                </header>

                                <dl className="admin-order-details">
                                    <div><dt>Customer</dt><dd>{order.name}</dd></div>
                                    <div><dt>Email</dt><dd>{order.email}</dd></div>
                                    <div><dt>Phone</dt><dd>{order.phone}</dd></div>
                                    <div><dt>Address</dt><dd>{order.address}</dd></div>
                                    <div>
                                        <dt>Payment</dt>
                                        <dd>{PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}</dd>
                                    </div>
                                    <div><dt>Notes</dt><dd>{order.notes || 'None'}</dd></div>
                                </dl>

                                <div className="admin-order-products">
                                    <h3>Products</h3>
                                    <ul>
                                        {(order.products || []).map((product, i) => (
                                            <li key={getId(product?.product) ?? product.productName ?? i}>
                                                <span>
                                                    {product?.product?.name ?? product.productName ?? product.name}
                                                </span>
                                                <em>× {product.quantity}</em>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <footer className="admin-order-footer">
                                    <div className="admin-order-money">
                                        <span>Shipping {order.shipping} EGP</span>
                                        <strong>Total {order.totalAmount} EGP</strong>
                                    </div>

                                    {!confirmed && (
                                        <button
                                            type="button"
                                            className="btn btn-primary"
                                            onClick={() => confirmOrder(orderId)}
                                            disabled={confirmingId === orderId}
                                        >
                                            {confirmingId === orderId ? 'Confirming…' : 'Confirm order'}
                                        </button>
                                    )}
                                </footer>
                            </article>
                        );
                    })}
            </div>
        </div>
    );
};

export default OrderAdmin;