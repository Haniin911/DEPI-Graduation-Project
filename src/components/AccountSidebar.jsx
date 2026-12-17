// components/AccountSidebar.js
// Shared sidebar for all /account pages (Account, AccountDetails, and later Orders / Address).
import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    FaTachometerAlt,
    FaBoxOpen,
    FaMapMarkerAlt,
    FaUserCog,
    FaSignOutAlt,
} from 'react-icons/fa';

const MENU_ITEMS = [
    { to: '/account/orders', label: 'Orders', icon: <FaBoxOpen />, tone: 'pink' },
    { to: '/account/address', label: 'Address', icon: <FaMapMarkerAlt />, tone: 'blue' },
    { to: '/account/AccountDetails', label: 'Account Details', icon: <FaUserCog />, tone: 'mint' },
];

export default function AccountSidebar({ user, onLogout }) {
    const username = user?.username || 'User';
    const initial = username.charAt(0).toUpperCase();

    return (
        <aside className="account-sidebar">
            <div className="account-user">
                <div className="account-avatar" aria-hidden="true">{initial}</div>
                <div className="account-user-text">
                    <strong className="account-username">{username}</strong>
                    <span className="account-role">My account</span>
                </div>
            </div>

            <NavLink to="/account" end className="account-sidebar-title account-sidebar-link">
                <FaTachometerAlt /> Dashboard
            </NavLink>

            <nav className="account-nav" aria-label="Account menu">
                {MENU_ITEMS.map(({ to, label, icon, tone }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                            `account-nav-link ${tone}${isActive ? ' active' : ''}`
                        }
                    >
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