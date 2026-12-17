// Orders.js
import React, { useEffect, useState } from 'react';
import './Css/Orders.css';
import { Col, Container, Row } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import axios from 'axios';
import Swal from 'sweetalert2';
import { API_URL } from '../config';
import AccountSidebar from '../components/AccountSidebar';

// MongoDB returns _id, so we support both
const getId = (obj) => obj?.id ?? obj?._id;

export default function Orders() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const user = useSelector((state) => state.auth.user);

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        const controller = new AbortController();

        const fetchOrders = async () => {
            try {
                setLoading(true);
                setError('');
                const token = localStorage.getItem('token');
                const { data } = await axios.get(`${API_URL}/orders`, {
                    signal: controller.signal,
                    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
                });
                setOrders(Array.isArray(data) ? data : data.orders || data.data || []);
            } catch (err) {
                if (axios.isCancel(err)) return;
                if (err.response?.status === 404) {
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

    const handleDelete = async (orderId) => {
        const { isConfirmed } = await Swal.fire({
            icon: 'warning',
            title: 'Delete this order?',
            text: 'This cannot be undone.',
            showCancelButton: true,
            confirmButtonText: 'Delete order',
            cancelButtonText: 'Keep it',
            confirmButtonColor: '#ff5d8f',
        });
        if (!isConfirmed) return;

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                setError('Please log in first.');
                return;
            }

            setDeletingId(orderId);
            setError('');
            await axios.delete(`${API_URL}/orders/${orderId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            setOrders((prev) => prev.filter((order) => getId(order) !== orderId));
        } catch (err) {
            console.error('Error deleting order:', err);
            setError(err.response?.data?.error || 'Could not delete the order. Please try again.');
        } finally {
            setDeletingId(null);
        }
    };

    const handleLogout = () => {
        dispatch({ type: 'auth/logout' });
        navigate('/');
    };

    return (
        <Container className="orders-page my-5">
            <Row className="g-4">
                <Col md={3}>
                    <AccountSidebar user={user} onLogout={handleLogout} />
                </Col>

                <Col md={9}>
                    <h1 className="orders-title">
                        <span className="gradient-text">Your orders</span>
                    </h1>

                    {loading && (
                        <div className="orders-status" role="status">
                            <span className="orders-spinner" aria-hidden="true" />
                            Loading your orders…
                        </div>
                    )}

                    {error && <p className="error-message">{error}</p>}

                    {!loading && !error && orders.length === 0 && (
                        <div className="orders-empty">
                            <div className="orders-empty-icon" aria-hidden="true">📦</div>
                            <h2>No orders yet</h2>
                            <p>When you place an order it will show up here.</p>
                            <Link to="/" className="btn btn-primary">Start shopping</Link>
                        </div>
                    )}

                    <Row className="g-4">
                        {!loading && orders.map((order, index) => {
                            const orderId = getId(order);
                            const confirmed = Boolean(order.isSubmitted);
                            return (
                                <Col lg={6} xl={4} key={orderId ?? index}>
                                    <article className="order-card">
                                        <header className="order-top">
                                            <h2 className="order-number">Order #{index + 1}</h2>
                                            <span className={`order-badge ${confirmed ? 'done' : 'wait'}`}>
                                                {confirmed ? 'Confirmed' : 'Pending'}
                                            </span>
                                        </header>

                                        <ul className="order-items">
                                            {order.products?.length > 0 ? (
                                                order.products.map((item, i) => (
                                                    <li key={getId(item?.product) ?? i}>
                                                        <span>{item?.product?.name ?? item?.name ?? 'Name unavailable'}</span>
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
                                                    onClick={() => handleDelete(orderId)}
                                                    disabled={deletingId === orderId}
                                                >
                                                    {deletingId === orderId ? 'Deleting…' : 'Delete order'}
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