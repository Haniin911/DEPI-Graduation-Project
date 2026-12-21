import { NavLink, Outlet } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import 'styles/admin.css';

const TABS = [
  { to: '/admin-dashboard', label: 'Overview', end: true },
  { to: '/admin-dashboard/ordersAdmin', label: 'Orders', end: false },
  { to: '/admin-dashboard/sales', label: 'Sales', end: false },
  { to: '/admin-dashboard/product', label: 'Products', end: false },
  { to: '/admin-dashboard/category', label: 'Categories', end: false },
  { to: '/admin-dashboard/user', label: 'Users', end: false },
  { to: '/admin-dashboard/offers', label: 'Offers', end: false },
];

export default function AdminLayout() {
  return (
    <Container className="admin-page my-4">
      <nav className="admin-tabs" aria-label="Admin">
        {TABS.map(({ to, label, end }) => (
          <NavLink key={to} to={to} end={end} className="admin-tab">{label}</NavLink>
        ))}
      </nav>
      <div className="soft-in">
        <Outlet />
      </div>
    </Container>
  );
}