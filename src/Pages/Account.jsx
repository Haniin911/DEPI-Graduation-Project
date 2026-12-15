// Account.js
import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../Rtk/Slices/Auth';
import './Css/Account.css';

const menuItems = [
  { to: '/account/orders', label: 'الطلبات' },
  { to: '/account/address', label: 'العنوان' },
  { to: '/account/AccountDetails', label: 'تفاصيل الحساب' },
];

export default function Account() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  const username = user?.username || 'User';
  const initial = username.charAt(0).toUpperCase();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login', { replace: true });
  };

  return (
    <Container className="account-page my-5">
      <Row className="g-4">
        {/* Sidebar */}
        <Col lg={3} md={4}>
          <aside className="account-sidebar">
            <div className="account-user">
              <div className="account-avatar" aria-hidden="true">{initial}</div>
              <div className="account-user-text">
                <strong className="account-username">{username}</strong>
                <span className="account-role">حسابي</span>
              </div>
            </div>

            <h2 className="account-sidebar-title">لوحة التحكم</h2>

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
            <h1 className="account-welcome">مرحبًا {username} 👋</h1>
            <p className="account-subtext">
              لست {username}؟{' '}
              <button type="button" className="account-link-btn" onClick={handleLogout}>
                تسجيل الخروج
              </button>
            </p>

            <p className="account-description">
              من خلال لوحة تحكم حسابك، يمكنك استعراض أحدث الطلبات، وإدارة عناوين
              الشحن والفواتير، وتعديل كلمة المرور وتفاصيل حسابك.
            </p>

            <div className="account-cards">
              <Link to="/account/orders" className="account-card">
                <h3>الطلبات</h3>
                <p>تابعي حالة طلباتك وسجل مشترياتك.</p>
              </Link>
              <Link to="/account/address" className="account-card">
                <h3>العناوين</h3>
                <p>إدارة عناوين الشحن والفواتير.</p>
              </Link>
              <Link to="/account/AccountDetails" className="account-card">
                <h3>تفاصيل الحساب</h3>
                <p>تعديل بياناتك وكلمة المرور.</p>
              </Link>
            </div>
          </section>
        </Col>
      </Row>
    </Container>
  );
}