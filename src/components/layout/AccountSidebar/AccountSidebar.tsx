import { NavLink } from 'react-router-dom';
import { FaThLarge, FaBoxOpen, FaMapMarkerAlt, FaUserCog, FaSignOutAlt } from 'react-icons/fa';
import type { User } from 'types/user';

const LINKS = [
  { to: '/account', label: 'Dashboard', icon: <FaThLarge />, end: true },
  { to: '/account/orders', label: 'Orders', icon: <FaBoxOpen />, end: false },
  { to: '/account/address', label: 'Addresses', icon: <FaMapMarkerAlt />, end: false },
  { to: '/account/AccountDetails', label: 'Account details', icon: <FaUserCog />, end: false },
];

type Props = {
  user: User | null;
  onLogout: () => void;
};

export default function AccountSidebar({ user, onLogout }: Props) {
  const name = user?.username || 'User';

  return (
    <aside className="account-sidebar">
      <div className="account-user">
        <span className="account-avatar" aria-hidden="true">{name.charAt(0).toUpperCase()}</span>
        <div className="account-user-text">
          <strong className="account-username">{name}</strong>
          <span className="account-role">{user?.role === 'admin' ? 'Admin' : 'Customer'}</span>
        </div>
      </div>

      <nav className="account-nav" aria-label="Account">
        {LINKS.map(({ to, label, icon, end }) => (
          <NavLink key={to} to={to} end={end} className="account-nav-link">
            <span className="account-nav-icon">{icon}</span>
            {label}
          </NavLink>
        ))}

        <button type="button" className="account-nav-link account-logout" onClick={onLogout}>
          <span className="account-nav-icon"><FaSignOutAlt /></span>
          Log out
        </button>
      </nav>
    </aside>
  );
}