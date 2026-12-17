// AccountDetails.js
import React, { useState, useEffect } from 'react';
import { Col, Container, Row } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { FaCheckCircle, FaRegCircle, FaEye, FaEyeSlash } from 'react-icons/fa';
import axios from 'axios';
import Swal from 'sweetalert2';
import { fetchUser, logout } from '../Rtk/Slices/Auth';
import AccountSidebar from '../components/AccountSidebar';
import './Css/Account.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';
const SWAL_COLOR = '#7209b7';

// Regular expression for password validation
const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

// Live checklist shown under the new password field
const PASSWORD_RULES = [
    { label: 'At least 8 characters', test: (p) => p.length >= 8 },
    { label: 'An uppercase letter', test: (p) => /[A-Z]/.test(p) },
    { label: 'A lowercase letter', test: (p) => /[a-z]/.test(p) },
    { label: 'A number', test: (p) => /\d/.test(p) },
    { label: 'A symbol (@$!%*?&)', test: (p) => /[@$!%*?&]/.test(p) },
];

export default function AccountDetails() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user, token } = useSelector((state) => state.auth);

    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [showOld, setShowOld] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Fetch user details
    useEffect(() => {
        if (token) {
            dispatch(fetchUser());
        }
    }, [dispatch, token]);

    const handlePasswordUpdate = async (e) => {
        e.preventDefault();

        if (!passwordRegex.test(newPassword)) {
            Swal.fire({
                icon: 'error',
                title: 'Invalid password',
                text: 'Your password must be at least 8 characters and include an uppercase letter, a lowercase letter, a number and a symbol (@$!%*?&).',
                confirmButtonColor: SWAL_COLOR,
            });
            return;
        }

        if (!user || !user.id) {
            console.error('User or User ID is missing');
            return;
        }

        setSubmitting(true);
        try {
            await axios.put(
                `${API_URL}/users/${user.id}/password`,
                { oldPassword, newPassword },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setOldPassword('');
            setNewPassword('');

            Swal.fire({
                icon: 'success',
                title: 'Password updated',
                text: 'Your password has been updated successfully!',
                confirmButtonColor: SWAL_COLOR,
            });
        } catch (error) {
            console.error('Error updating password:', error);
            Swal.fire({
                icon: 'error',
                title: 'Could not update password',
                text:
                    error.response?.data?.message ||
                    'Something went wrong while updating your password. Please try again.',
                confirmButtonColor: SWAL_COLOR,
            });
        } finally {
            setSubmitting(false);
        }
    };

    const handleLogout = () => {
        dispatch(logout());
        Swal.fire({
            icon: 'success',
            title: 'Logged out',
            text: 'You have been logged out successfully!',
            confirmButtonColor: SWAL_COLOR,
        }).then(() => {
            navigate('/login');
        });
    };

    if (!user) {
        return (
            <Container className="account-page my-5">
                <div className="account-loading" role="status">
                    <span className="account-loading-emoji" aria-hidden="true">🧦</span>
                    <p>Loading...</p>
                </div>
            </Container>
        );
    }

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
                            <span className="gradient-text">Account Details</span>
                        </h1>
                        <p className="account-subtext">
                            You can change your password here. Your name and email are display-only.
                        </p>

                        <form onSubmit={handlePasswordUpdate} className="account-form">
                            <div className="account-field">
                                <label htmlFor="name" className="account-label">
                                    Full name <span className="account-required">*</span>
                                </label>
                                <input
                                    type="text"
                                    className="account-input"
                                    id="name"
                                    value={user.username || ''}
                                    disabled
                                />
                            </div>

                            <div className="account-field">
                                <label htmlFor="email" className="account-label">
                                    Email <span className="account-required">*</span>
                                </label>
                                <input
                                    type="email"
                                    className="account-input"
                                    id="email"
                                    value={user.email || ''}
                                    disabled
                                />
                            </div>

                            <hr className="account-divider" />
                            <h2 className="account-section-title">Change password</h2>

                            <div className="account-field">
                                <label htmlFor="oldPassword" className="account-label">
                                    Old password <span className="account-required">*</span>
                                </label>
                                <div className="account-input-wrap">
                                    <input
                                        type={showOld ? 'text' : 'password'}
                                        className="account-input"
                                        id="oldPassword"
                                        value={oldPassword}
                                        onChange={(e) => setOldPassword(e.target.value)}
                                        autoComplete="current-password"
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="account-eye"
                                        onClick={() => setShowOld((s) => !s)}
                                        aria-label={showOld ? 'Hide old password' : 'Show old password'}
                                    >
                                        {showOld ? <FaEyeSlash /> : <FaEye />}
                                    </button>
                                </div>
                            </div>

                            <div className="account-field">
                                <label htmlFor="newPassword" className="account-label">
                                    New password <span className="account-required">*</span>
                                </label>
                                <div className="account-input-wrap">
                                    <input
                                        type={showNew ? 'text' : 'password'}
                                        className="account-input"
                                        id="newPassword"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        autoComplete="new-password"
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="account-eye"
                                        onClick={() => setShowNew((s) => !s)}
                                        aria-label={showNew ? 'Hide new password' : 'Show new password'}
                                    >
                                        {showNew ? <FaEyeSlash /> : <FaEye />}
                                    </button>
                                </div>

                                <ul className="account-rules" aria-label="Password requirements">
                                    {PASSWORD_RULES.map(({ label, test }) => {
                                        const ok = test(newPassword);
                                        return (
                                            <li key={label} className={ok ? 'ok' : ''}>
                                                {ok ? <FaCheckCircle /> : <FaRegCircle />} {label}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>

                            <button type="submit" className="account-btn" disabled={submitting}>
                                {submitting ? 'Updating...' : 'Update account'}
                            </button>
                        </form>
                    </motion.section>
                </Col>
            </Row>
        </Container>
    );
}