// AdminDashboard.js
import React from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import './Css/AdminDashboard.css';
import Sidebar from '../components/Sidebar';

const AdminDashboard = () => {
    const user = useSelector((state) => state.auth.user);
    const username = user?.username || 'Admin';

    return (
        <section className="admin-dashboard">
            {/* ===== Header banner ===== */}
            <div className="admin-banner">
                <div className="admin-blob admin-blob-1" />
                <div className="admin-blob admin-blob-2" />

                <div className="admin-banner-inner">
                    <motion.span
                        className="admin-badge"
                        initial={{ opacity: 0, y: -16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: 'spring', stiffness: 120, damping: 12 }}
                    >
                        ⚙️ Admin area
                    </motion.span>

                    <motion.h1
                        className="admin-title"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: 'spring', stiffness: 130, damping: 12, delay: 0.15 }}
                    >
                        <span className="gradient-text">Admin Dashboard</span>
                    </motion.h1>

                    <motion.p
                        className="admin-subtitle"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                    >
                        Welcome back, <strong>{username}</strong>{' '}
                        <span className="admin-wave" aria-hidden="true">👋</span>
                    </motion.p>
                </div>

                <span className="admin-float f1" aria-hidden="true">🧦</span>
                <span className="admin-float f2" aria-hidden="true">✨</span>
                <span className="admin-float f3" aria-hidden="true">📦</span>
            </div>

            {/* ===== Main content ===== */}
            <motion.div
                className="main-content"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, type: 'spring', stiffness: 100, damping: 14 }}
            >
                <Sidebar />
            </motion.div>
        </section>
    );
};

export default AdminDashboard;