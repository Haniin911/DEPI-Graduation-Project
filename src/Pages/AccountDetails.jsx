// AccountDetails.js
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

// Regular expression for password validation
const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

export default function AccountDetails() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, token } = useSelector((state) => state.auth);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch user details
  useEffect(() => {
    if (token) {
      dispatch(fetchUser());
    }
  }, [dispatch, token]);

  // Populate user info once it's fetched
  useEffect(() => {
    if (user) {
      setFullName(user.username || '');
      setEmail(user.email || '');
    }
  }, [user]);

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();

    if (!passwordRegex.test(newPassword)) {
      Swal.fire({
        icon: 'error',
        title: 'كلمة مرور غير صالحة',
        text: 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل، وتحتوي على حرف كبير وحرف صغير ورقم ورمز (@$!%*?&).',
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
        `${API_URL}/users/${user.id}/password`,
        { oldPassword, newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setOldPassword('');
      setNewPassword('');

      Swal.fire({
        icon: 'success',
        title: 'تم تحديث كلمة المرور',
        text: 'تم تحديث كلمة المرور الخاصة بك بنجاح!',
      });
    } catch (error) {
      console.error('Error updating password:', error);
      Swal.fire({
        icon: 'error',
        title: 'فشل في تحديث كلمة المرور',
        text:
          error.response?.data?.message ||
          'حدث خطأ أثناء محاولة تحديث كلمة المرور. حاول مرة أخرى.',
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

  const initial = (user.username || 'U').charAt(0).toUpperCase();

  return (
    <Container className="account-page my-5">
      <Row className="g-4">
        {/* Sidebar */}
        <Col lg={3} md={4}>
          <aside className="account-sidebar">
            <div className="account-user">
              <div className="account-avatar" aria-hidden="true">{initial}</div>
              <div className="account-user-text">
                <strong className="account-username">{user.username}</strong>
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
            <h1 className="account-welcome">تفاصيل الحساب</h1>
            <p className="account-subtext">
              يمكنك تغيير كلمة المرور من هنا. الاسم والبريد الإلكتروني للعرض فقط.
            </p>

            <form onSubmit={handlePasswordUpdate} className="account-form">
              <div className="account-field">
                <label htmlFor="name" className="account-label">
                  الاسم الكامل <span className="account-required">*</span>
                </label>
                <input
                  type="text"
                  className="account-input"
                  id="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  disabled
                  required
                />
              </div>

              <div className="account-field">
                <label htmlFor="email" className="account-label">
                  البريد الإلكتروني <span className="account-required">*</span>
                </label>
                <input
                  type="email"
                  className="account-input"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled
                  required
                />
              </div>

              <hr className="account-divider" />
              <h2 className="account-section-title">تغيير كلمة المرور</h2>

              <div className="account-field">
                <label htmlFor="oldPassword" className="account-label">
                  كلمة المرور القديمة <span className="account-required">*</span>
                </label>
                <input
                  type="password"
                  className="account-input"
                  id="oldPassword"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>

              <div className="account-field">
                <label htmlFor="newPassword" className="account-label">
                  كلمة المرور الجديدة <span className="account-required">*</span>
                </label>
                <input
                  type="password"
                  className="account-input"
                  id="newPassword"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
                <small className="account-hint">
                  8 أحرف على الأقل، مع حرف كبير وصغير ورقم ورمز (@$!%*?&).
                </small>
              </div>

              <button type="submit" className="account-btn" disabled={submitting}>
                {submitting ? 'جاري التحديث...' : 'تحديث الحساب'}
              </button>
            </form>
          </section>
        </Col>
      </Row>
    </Container>
  );
}