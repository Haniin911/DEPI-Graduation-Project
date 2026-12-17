// OrderedForm.js
import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Form, Button } from 'react-bootstrap';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';
import { clearCart } from '../Rtk/Slices/CartSlice';
import { API_URL } from '../config';
import { Reveal } from '../components/MotionKit';
import './Css/OrderedForm.css';

const SHIPPING_COST = 40;
const FREE_SHIPPING_FROM = 350;
const PHONE_REGEX = /^\d{11}$/;

// Same logic as CartSlice: supports price or currentPrice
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
  const remainingForFree = Math.max(FREE_SHIPPING_FROM - total, 0);
  const progress = Math.min((total / FREE_SHIPPING_FROM) * 100, 100);

  // Pre-fill from the signed-in user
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
        title: 'Invalid phone number',
        text: 'The phone number must be exactly 11 digits.',
        confirmButtonColor: '#7209b7',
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
        title: 'Order placed!',
        text: 'We received your order.',
        confirmButtonText: 'Great',
        confirmButtonColor: '#7209b7',
      });
      navigate('/account/orders');
    } catch (err) {
      console.error('Error creating order:', err);
      setError(err.response?.data?.error || 'Something went wrong while placing your order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="checkout my-5">
      <Reveal>
        <h1 className="checkout-title">
          <span className="gradient-text">Checkout</span>
        </h1>
      </Reveal>

      <Row className="g-4">
        <Col lg={8}>
          <div className="checkout-card">
            <h2 className="checkout-heading">Billing and shipping</h2>
            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3" controlId="name">
                <Form.Label>Full name *</Form.Label>
                <Form.Control
                  type="text"
                  required
                  name="name"
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleChange}
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="address">
                <Form.Label>Full address *</Form.Label>
                <Form.Control
                  type="text"
                  required
                  name="address"
                  autoComplete="street-address"
                  value={formData.address}
                  onChange={handleChange}
                />
              </Form.Group>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3" controlId="phone">
                    <Form.Label>Phone number *</Form.Label>
                    <Form.Control
                      type="tel"
                      required
                      name="phone"
                      autoComplete="tel"
                      inputMode="numeric"
                      value={formData.phone}
                      onChange={handleChange}
                      pattern="\d{11}"
                      title="The phone number must be exactly 11 digits."
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3" controlId="email">
                    <Form.Label>Email *</Form.Label>
                    <Form.Control
                      type="email"
                      required
                      name="email"
                      autoComplete="email"
                      value={formData.email}
                      onChange={handleChange}
                      title="Enter a valid email address"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-4" controlId="notes">
                <Form.Label>Order notes (optional)</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                />
              </Form.Group>

              <label
                htmlFor="cashOnDelivery"
                className={`pay-option ${formData.paymentMethod === 'cashOnDelivery' ? 'active' : ''}`}
              >
                <Form.Check
                  type="radio"
                  id="cashOnDelivery"
                  name="paymentMethod"
                  value="cashOnDelivery"
                  checked={formData.paymentMethod === 'cashOnDelivery'}
                  onChange={handleChange}
                  label="Cash on delivery"
                />
                <span className="pay-note">Pay when your socks arrive.</span>
              </label>

              <Button
                type="submit"
                variant="primary"
                className="w-100 checkout-submit"
                disabled={loading || cartItems.length === 0}
              >
                {loading ? 'Placing order…' : 'Place order'}
              </Button>

              {cartItems.length === 0 && (
                <p className="checkout-hint">Your cart is empty. Add some socks first.</p>
              )}
              {error && <p className="error-message mt-3 mb-0">{error}</p>}
            </Form>
          </div>
        </Col>

        <Col lg={4}>
          <div className="checkout-card checkout-summary">
            <h2 className="checkout-heading">Your order</h2>

            <ul className="summary-list">
              {cartItems.map((item) => (
                <li key={item.id} className="summary-row">
                  <span className="summary-name">
                    {item.name} <em>× {item.quantity}</em>
                  </span>
                  <span className="summary-amount">{getPrice(item) * item.quantity} EGP</span>
                </li>
              ))}
            </ul>

            <div className="summary-row">
              <span>Subtotal</span>
              <span className="summary-amount">{total} EGP</span>
            </div>

            <div className="summary-row">
              <span>Shipping</span>
              <span className="summary-amount">{shipping === 0 ? 'Free' : `${shipping} EGP`}</span>
            </div>

            <div className="free-ship" aria-live="polite">
              <div className="free-ship-bar">
                <span style={{ width: `${progress}%` }} />
              </div>
              <small>
                {remainingForFree > 0
                  ? `Add ${remainingForFree} EGP more for free shipping`
                  : 'You unlocked free shipping'}
              </small>
            </div>

            <div className="summary-row summary-total">
              <span>Total</span>
              <span className="gradient-text">{totalWithShipping} EGP</span>
            </div>
          </div>
        </Col>
      </Row>
    </Container>
  );
}