import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaBoxOpen, FaMapMarkerAlt, FaUserCog } from 'react-icons/fa';
import { useAppSelector } from 'app/hooks';
import { useLogout } from 'features/auth/useLogout';
import AccountSidebar from 'components/layout/AccountSidebar/AccountSidebar';
import 'styles/account.css';

const CARDS = [
  { to: '/account/orders', title: 'Orders', text: 'Track your orders and purchase history.', icon: <FaBoxOpen />, tone: 'pink' },
  { to: '/account/address', title: 'Addresses', text: 'Manage your shipping and contact details.', icon: <FaMapMarkerAlt />, tone: 'blue' },
  { to: '/account/AccountDetails', title: 'Account details', text: 'Edit your password.', icon: <FaUserCog />, tone: 'mint' },
];

export default function Account() {
  const user = useAppSelector((state) => state.auth.user);
  const handleLogout = useLogout();
  const username = user?.username || 'User';

  return (
    <Container className="account-page my-5">
      <Row className="g-4">
        <Col lg={3} md={4}>
          <AccountSidebar user={user} onLogout={handleLogout} />
        </Col>

        <Col lg={9} md={8}>
          <section className="account-content soft-in">
            <h1 className="account-welcome">Hi, {username}</h1>
            <p className="account-subtext">
              Not {username}?{' '}
              <button type="button" className="account-link-btn" onClick={handleLogout}>
                Log out
              </button>
            </p>

            <p className="account-description">
              From your dashboard you can view your recent orders, manage your shipping details,
              and change your password.
            </p>

            <div className="account-cards">
              {CARDS.map(({ to, title, text, icon, tone }) => (
                <Link key={to} to={to} className={`account-card tone-${tone}`}>
                  <span className="account-card-icon">{icon}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </Link>
              ))}
            </div>
          </section>
        </Col>
      </Row>
    </Container>
  );
}