// Address.js
import React, { useState, useEffect } from 'react';
import { Col, Container, Row } from 'react-bootstrap';
import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUser, logout } from '../Rtk/Slices/Auth';
import axios from 'axios';
import Swal from 'sweetalert2';
import './Css/Account.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

const menuItems = [
  { to: '/account/orders', label: 'الطلبات' },
  { to: '/account/address', label: 'العنوان' },
  { to: '/account/AccountDetails', label: 'تفاصيل الحساب' },
];

// Phone number validation (11 digits)
const phoneRegex = /^\d{11}$/;

export default function Address() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, token } = useSelector((state) => state.auth);

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (token) {
      dispatch(fetchUser());
    }
  }, [dispatch, token]);

  // Populate form once the user is fetched
  useEffect(() => {
    if (user) {
      setName(user.username || '');
      setAddress(user.address || '');
      setPhone(user.contact || '');
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!phoneRegex.test(phone)) {
      Swal.fire({
        icon: 'error',
        title: 'رقم هاتف غير صالح',
        text: 'رقم الهاتف يجب أن يكون مكونًا من 11 رقمًا فقط.',
      });
      return;
    }

    if (!user || !user.id) {
      console.error('User or User ID is missing');
      return;
    }

    setSubmitting(true);
    try {
      await axios.put(
        `${API_URL}/users/${user.id}`,
        { username: name, address, contact: phone },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      Swal.fire({
        icon: 'success',
        title: 'تم تحديث المعلومات بنجاح',
        text: 'تم تحديث معلوماتك الشخصية بنجاح!',
      });
    } catch (error) {
      console.error('Error updating user:', error);
      Swal.fire({
        icon: 'error',
        title: 'حدث خطأ',
        text: 'فشل تحديث معلوماتك. حاول مرة أخرى لاحقًا.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    Swal.fire({
      icon: 'success',
      title: 'تم تسجيل الخروج',
      text: 'تم تسجيل الخروج بنجاح!',
    }).then(() => {
      navigate('/login');
    });
  };

  if (!user) {
    return (
      <Container className="account-page my-5">
        <div className="account-loading">جاري التحميل...</div>
      </Container>
    );
  }

  const initial = (name || user.username || 'U').charAt(0).toUpperCase();

  return (
    <Container className="account-page my-5">
      <Row className="g-4">
        {/* Sidebar */}
        <Col lg={3} md={4}>
          <aside className="account-sidebar">
            <div className="account-user">
              <div className="account-avatar" aria-hidden="true">{initial}</div>
              <div className="account-user-text">
                <strong className="account-username">{name}</strong>
                <span className="account-role">حسابي</span>
              </div>
            </div>

            <NavLink to="/account" end className="account-sidebar-title account-sidebar-link">
              لوحة التحكم
            </NavLink>

            <nav className="account-nav" aria-label="قائمة الحساب">
              {menuItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `account-nav-link${isActive ? ' active' : ''}`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <button
                type="button"
                className="account-nav-link account-logout"
                onClick={handleLogout}
              >
                تسجيل الخروج
              </button>
            </nav>
          </aside>
        </Col>

        {/* Content */}
        <Col lg={9} md={8}>
          <section className="account-content">
            <h1 className="account-welcome">عنوان الفاتورة</h1>
            <p className="account-subtext">
              حدّثي بيانات الشحن والتواصل الخاصة بك من هنا.
            </p>

            <form onSubmit={handleSubmit} className="account-form">
              <div className="account-field">
                <label htmlFor="name" className="account-label">الاسم</label>
                <input
                  type="text"
                  className="account-input"
                  id="name"
                  placeholder="أدخل اسمك"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="account-field">
                <label htmlFor="address" className="account-label">العنوان</label>
                <input
                  type="text"
                  className="account-input"
                  id="address"
                  placeholder="أدخل عنوانك"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  autoComplete="street-address"
                  required
                />
              </div>

              <div className="account-field">
                <label htmlFor="phone" className="account-label">رقم الهاتف</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  className="account-input"
                  id="phone"
                  placeholder="أدخل رقم هاتفك"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="tel"
                  required
                />
                <small className="account-hint">رقم الهاتف يتكون من 11 رقمًا.</small>
              </div>

              <button type="submit" className="account-btn" disabled={submitting}>
                {submitting ? 'جاري الحفظ...' : 'حفظ'}
              </button>
            </form>
          </section>
        </Col>
      </Row>
    </Container>
  );
}