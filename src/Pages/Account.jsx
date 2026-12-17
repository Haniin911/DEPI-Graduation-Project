// Account.js
import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { FaBoxOpen, FaMapMarkerAlt, FaUserCog } from 'react-icons/fa';
import { logout } from '../Rtk/Slices/Auth';
import AccountSidebar from '../components/AccountSidebar';
import './Css/Account.css';

const CARDS = [
    {
        to: '/account/orders',
        title: 'Orders',
        text: 'Track your orders and purchase history.',
        icon: <FaBoxOpen />,
        tone: 'pink',
    },
    {
        to: '/account/address',
        title: 'Addresses',
        text: 'Manage your shipping and billing addresses.',
        icon: <FaMapMarkerAlt />,
        tone: 'blue',
    },
    {
        to: '/account/AccountDetails',
        title: 'Account Details',
        text: 'Edit your info and password.',
        icon: <FaUserCog />,
        tone: 'mint',
    },
];

export default function Account() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const user = useSelector((state) => state.auth.user);

    const username = user?.username || 'User';

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login', { replace: true });
    };

    return (
        <Container className="account-page my-5">
            <Row className="g-4">
                <Col lg={3} md={4}>
                    <AccountSidebar user={user} onLogout={handleLogout} />
                </Col>

                <Col lg={9} md={8}>
                    <motion.section
                        className="account-content"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: 'spring', stiffness: 110, damping: 14 }}
                    >
                        <h1 className="account-welcome">
                            <span className="gradient-text">Hi, {username}!</span>{' '}
                            <span className="account-wave" aria-hidden="true">👋</span>
                        </h1>
                        <p className="account-subtext">
                            Not {username}?{' '}
                            <button type="button" className="account-link-btn" onClick={handleLogout}>
                                Log out
                            </button>
                        </p>

                        <p className="account-description">
                            From your account dashboard you can view your recent orders, manage your
                            shipping and billing addresses, and edit your password and account details.
                        </p>

                        <div className="account-cards">
                            {CARDS.map(({ to, title, text, icon, tone }, i) => (
                                <motion.div
                                    key={to}
                                    initial={{ opacity: 0, y: 24 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 + i * 0.1, type: 'spring', stiffness: 120, damping: 14 }}
                                >
                                    <Link to={to} className={`account-card ${tone}`}>
                                        <span className="account-card-icon">{icon}</span>
                                        <h3>{title}</h3>
                                        <p>{text}</p>
                                    </Link>
                                </motion.div>
                            ))}
                        </div>
                    </motion.section>
                </Col>
            </Row>
        </Container>
    );
}