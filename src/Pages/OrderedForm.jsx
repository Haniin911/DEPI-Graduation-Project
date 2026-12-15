// OrderedForm.js
import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Form, Button } from 'react-bootstrap';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';
import { clearCart } from '../Rtk/Slices/CartSlice';
import { API_URL } from '../config';
import './Css/OrderedForm.css';

const SHIPPING_COST = 40;
const FREE_SHIPPING_FROM = 350;
const PHONE_REGEX = /^\d{11}$/;

// نفس منطق CartSlice: بيدعم price أو currentPrice
const getPrice = (item) => Number(item.price ?? item.currentPrice ?? 0);

export default function OrderedForm() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const cartItems = useSelector((state) => state.cart.cartItems);
  const total = useSelector((state) => state.cart.total);
  const user = useSelector((state) => state.auth.user);

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
    notes: '',
    paymentMethod: 'cashOnDelivery',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const shipping = total >= FREE_SHIPPING_FROM ? 0 : SHIPPING_COST;
  const totalWithShipping = total + shipping;

  // تعبئة البيانات تلقائياً من بيانات المستخدم
  useEffect(() => {
    if (!user) return;
    setFormData((prev) => ({
      ...prev,
      name: user.username || '',
      address: user.address || '',
      phone: user.contact || '',
      email: user.email || '',
    }));
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError('');

    if (!PHONE_REGEX.test(formData.phone)) {
      Swal.fire({
        icon: 'error',
        title: 'رقم هاتف غير صالح',
        text: 'رقم الهاتف يجب أن يكون مكونًا من 11 رقمًا فقط.',
      });
      return;
    }

    try {
      setLoading(true);
      await axios.post(`${API_URL}/orders`, {
        user: user?.id ?? user?._id ?? null,
        name: formData.name,
        address: formData.address,
        phone: formData.phone,
        email: formData.email,
        notes: formData.notes,
        paymentMethod: formData.paymentMethod,
        products: cartItems.map((item) => ({
          product: item.id,
          name: item.name,
          quantity: item.quantity,
        })),
        totalAmount: totalWithShipping,
        shipping,
      });

      dispatch(clearCart());
      await Swal.fire({
        icon: 'success',
        title: 'تم تأكيد الطلب!',
        text: 'تم استلام طلبك بنجاح.',
        confirmButtonText: 'حسناً',
      });
      navigate('/account/orders');
    } catch (err) {
      console.error('Error creating order:', err);
      setError(err.response?.data?.error || 'حدث خطأ أثناء إرسال الطلب. حاول مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="my-5">
      <Row>
        <Col md={8}>
          <div className="form-section">
            <h4>الفاتورة والشحن</h4>
            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3" controlId="name">
                <Form.Label>الاسم *</Form.Label>
                <Form.Control
                  type="text"
                  required
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="address">
                <Form.Label>العنوان بالتفصيل *</Form.Label>
                <Form.Control
                  type="text"
                  required
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="phone">
                <Form.Label>رقم الهاتف *</Form.Label>
                <Form.Control
                  type="tel"
                  required
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  pattern="\d{11}"
                  title="رقم الهاتف يجب أن يكون مكونًا من 11 رقمًا فقط."
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="email">
                <Form.Label>البريد الإلكتروني *</Form.Label>
                <Form.Control
                  type="email"
                  required
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  title="يرجى إدخال بريد إلكتروني صحيح"
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="notes">
                <Form.Label>ملاحظات حول الطلب (اختياري)</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                />
              </Form.Group>

              <Form.Check
                type="radio"
                id="cashOnDelivery"
                label="الدفع نقدًا عند الاستلام"
                name="paymentMethod"
                value="cashOnDelivery"
                checked={formData.paymentMethod === 'cashOnDelivery'}
                onChange={handleChange}
                className="my-3"
              />

              <Button
                type="submit"
                variant="primary"
                className="w-100"
                disabled={loading || cartItems.length === 0}
              >
                {loading ? 'جاري تأكيد الطلب...' : 'اتمام الطلب'}
              </Button>

              {cartItems.length === 0 && (
                <p className="text-muted mt-3 mb-0">السلة فارغة، أضف منتجات أولاً.</p>
              )}
              {error && <p className="text-danger mt-3 mb-0">{error}</p>}
            </Form>
          </div>
        </Col>

        <Col md={4}>
          <div className="form-section">
            <h4>طلبك</h4>
            {cartItems.map((item) => (
              <div key={item.id} className="bottom-space">
                <p>{item.name} × {item.quantity}</p>
                <p className="total-font-bold">{getPrice(item) * item.quantity} جنيه</p>
              </div>
            ))}

            <div className="bottom-space">
              <p>المجموع بدون الشحن</p>
              <p className="total-font-bold">{total} جنيه</p>
            </div>

            <div className="bottom-space">
              <p>الشحن</p>
              <p>{shipping === 0 ? 'مجاني' : `${shipping.toFixed(2)} جنيه`}</p>
            </div>

            <div className="bottom-space">
              <p>الإجمالي مع الشحن</p>
              <p className="total-font-bold">{totalWithShipping} جنيه</p>
            </div>
          </div>
        </Col>
      </Row>
    </Container>
  );
}