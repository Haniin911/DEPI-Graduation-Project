import { Link } from 'react-router-dom';
import { useAppSelector } from 'app/hooks';

const CARDS = [
  { to: '/admin-dashboard/ordersAdmin', title: 'Orders', text: 'Review and confirm new orders.', tone: 'pink' },
  { to: '/admin-dashboard/sales', title: 'Sales', text: 'Revenue and confirmed orders.', tone: 'blue' },
  { to: '/admin-dashboard/product', title: 'Products', text: 'Add, edit and remove products.', tone: 'yellow' },
  { to: '/admin-dashboard/category', title: 'Categories', text: 'Manage the shop categories.', tone: 'mint' },
  { to: '/admin-dashboard/user', title: 'Users', text: 'See who signed up.', tone: 'lilac' },
  { to: '/admin-dashboard/offers', title: 'Offers', text: 'Add and edit special offers.', tone: 'yellow' },
];

export default function AdminDashboard() {
  const user = useAppSelector((state) => state.auth.user);

  return (
    <section>
      <h1 className="admin-title">Welcome back, {user?.username || 'Admin'}</h1>
      <p className="admin-sub">Pick a section to get started.</p>
      <div className="admin-cards">
        {CARDS.map(({ to, title, text, tone }) => (
          <Link key={to} to={to} className={`admin-card tone-${tone}`}>
            <h3>{title}</h3>
            <p>{text}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}