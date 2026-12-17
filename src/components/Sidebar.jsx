// src/components/Sidebar.js
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  FaEdit,
  FaBoxOpen,
  FaUsers,
  FaShoppingCart,
  FaClipboardList,
  FaSignOutAlt,
} from 'react-icons/fa';
import { logout } from '../Rtk/Slices/Auth';
import './css/Sidebar.css';

const links = [
  { to: '/admin-dashboard/category', label: 'Categories', Icon: FaEdit },
  { to: '/admin-dashboard/product', label: 'Products', Icon: FaBoxOpen },
  { to: '/admin-dashboard/user', label: 'Users', Icon: FaUsers },
  { to: '/admin-dashboard/sales', label: 'Sales', Icon: FaShoppingCart },
  { to: '/admin-dashboard/OrdersAdmin', label: 'Orders', Icon: FaClipboardList },
];

const Sidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login', { replace: true });
  };

  return (
    <aside className="admin-sidebar">
      <div className="admin-welcome">
        <h1 className="admin-welcome-title">Welcome to your dashboard</h1>
        <p className="admin-welcome-text">
          Use the menu to manage categories, products, users, sales and orders.
        </p>
      </div>

      <nav className="admin-nav" aria-label="Dashboard menu">
        <ul className="admin-nav-list">
          {links.map(({ to, label, Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `admin-nav-link${isActive ? ' active' : ''}`
                }
              >
                <Icon className="admin-nav-icon" aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={handleLogout}
              className="admin-nav-link admin-logout"
            >
              <FaSignOutAlt className="admin-nav-icon" aria-hidden="true" />
              <span>Log out</span>
            </button>
          </li>
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;