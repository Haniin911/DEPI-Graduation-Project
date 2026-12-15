// Orders.js
import React, { useEffect, useState } from 'react';
import { Col, Container, Nav, Row, Card, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import axios from 'axios';
import Swal from 'sweetalert2';
import { API_URL } from '../config';

// MongoDB بيرجع _id، فبندعم الاتنين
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
                    setError('حدث خطأ أثناء تحميل الطلبات. حاول مرة أخرى.');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
        return () => controller.abort();
    }, []);

    const handleDelete = async (orderId) => {
        const { isConfirmed } = await Swal.fire({
            icon: 'warning',
            title: 'حذف الطلب؟',
            text: 'هل أنت متأكد من حذف هذا الطلب؟',
            showCancelButton: true,
            confirmButtonText: 'نعم، احذف',
            cancelButtonText: 'إلغاء',
        });
        if (!isConfirmed) return;

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                setError('يجب تسجيل الدخول أولاً.');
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
            setError(err.response?.data?.error || 'تعذر حذف الطلب. حاول مرة أخرى.');
        } finally {
            setDeletingId(null);
        }
    };

    const handleLogout = (e) => {
        e.preventDefault();
        dispatch({ type: 'auth/logout' });
        navigate('/');
    };

    return (
        <Container className="my-5">
            <Row className="g-3">
                <Col md={3}>
                    <div className="sidebar">
                        <div className="user-info mb-4">
                            <div className="d-flex align-items-center">
                                <div className="ms-2">
                                    <strong>{user?.username || 'مستخدم'}</strong>
                                </div>
                            </div>
                        </div>
                        <Link className="mb-4" to="/Account">لوحة التحكم</Link>
                        <Nav className="flex-column">
                            <Nav.Link as={Link} to="/Account/Orders" style={{ color: 'blue' }}>الطلبات</Nav.Link>
                            <Nav.Link as={Link} to="/Account/Address">العنوان</Nav.Link>
                            <Nav.Link as={Link} to="/Account/AccountDetails">تفاصيل الحساب</Nav.Link>
                            <Nav.Link href="#" onClick={handleLogout}>تسجيل الخروج</Nav.Link>
                        </Nav>
                    </div>
                </Col>

                <Col md={9}>
                    <div className="content">
                        {loading && <p>جاري تحميل الطلبات...</p>}
                        {error && <p className="text-danger">{error}</p>}
                        {!loading && !error && orders.length === 0 && (
                            <p className="user-welcome">لم يتم تسجيل أي طلبات بعد!</p>
                        )}

                        <Row className="g-3">
                            {!loading && orders.map((order, index) => {
                                const orderId = getId(order);
                                return (
                                    <Col md={4} key={orderId ?? index} className="mb-4">
                                        <Card className="h-100">
                                            <Card.Body className="d-flex flex-column">
                                                <Card.Title>طلب رقم: {index + 1}</Card.Title>
                                                <div className="flex-grow-1">
                                                    <strong>المنتجات:</strong>
                                                    <ul>
                                                        {order.products?.length > 0 ? (
                                                            order.products.map((item, i) => (
                                                                <li key={getId(item?.product) ?? i}>
                                                                    {item?.product?.name ?? item?.name ?? 'اسم غير متوفر'} × {item.quantity}
                                                                </li>
                                                            ))
                                                        ) : (
                                                            <li>لا توجد منتجات لهذا الطلب.</li>
                                                        )}
                                                    </ul>
                                                    <strong>الإجمالي:</strong> {order.totalAmount} جنيه
                                                </div>

                                                {order.isSubmitted ? (
                                                    <>
                                                        <p className="text-success mt-2">
                                                            تم تأكيد الطلب! سيتواصل مندوب التوصيل معك قريباً.
                                                        </p>
                                                        <Button variant="secondary" disabled>
                                                            حذف الطلب (تم تأكيد الطلب)
                                                        </Button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Button
                                                            variant="danger"
                                                            onClick={() => handleDelete(orderId)}
                                                            disabled={deletingId === orderId}
                                                        >
                                                            {deletingId === orderId ? 'جاري الحذف...' : 'حذف الطلب'}
                                                        </Button>
                                                        <p className="mt-2 mb-0 text-muted">
                                                            يمكنك التراجع في الطلب فقط في حال لم يتم تأكيده بواسطة البائع.
                                                        </p>
                                                    </>
                                                )}
                                            </Card.Body>
                                        </Card>
                                    </Col>
                                );
                            })}
                        </Row>
                    </div>
                </Col>
            </Row>
        </Container>
    );
}