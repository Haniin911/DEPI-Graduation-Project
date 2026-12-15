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
  { to: '/admin-dashboard/category', label: 'تعديل التصنيفات', Icon: FaEdit },
  { to: '/admin-dashboard/product', label: 'تعديل المنتجات', Icon: FaBoxOpen },
  { to: '/admin-dashboard/user', label: 'عرض المستخدمين', Icon: FaUsers },
  { to: '/admin-dashboard/sales', label: 'المبيعات', Icon: FaShoppingCart },
  { to: '/admin-dashboard/OrdersAdmin', label: 'الطلبات', Icon: FaClipboardList },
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
        <h1 className="admin-welcome-title">مرحبًا بك في لوحة التحكم</h1>
        <p className="admin-welcome-text">
          استخدم الروابط أدناه للوصول إلى الميزات المختلفة لإدارة التطبيق الخاص بك.
        </p>
      </div>

      <nav className="admin-nav" aria-label="قائمة لوحة التحكم">
        <h2 className="admin-nav-title">القائمة</h2>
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
              <span>تسجيل الخروج</span>
            </button>
          </li>
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;