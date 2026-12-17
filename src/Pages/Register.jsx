// Register.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Spinner } from 'react-bootstrap';
import { motion } from 'framer-motion';
import { FaUser, FaEnvelope, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';
import Swal from 'sweetalert2';
import { registerUser } from '../Rtk/Slices/Auth';
import './Css/Auth.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const SWAL_COLOR = '#7209b7';

// NOTE: this is matched against the message the BACKEND sends back, so it must
// stay equal to the backend's text. If you translate the backend message to
// English, change this constant too.
const DUPLICATE_EMAIL_MSG = 'البريد الإلكتروني مستخدم بالفعل';

const isDuplicateEmail = (message) =>
    message.includes(DUPLICATE_EMAIL_MSG) || /already (in use|exists|registered|used)/i.test(message);

const validate = ({ username, email, password }) => {
    const errors = {};
    if (!username.trim()) errors.username = 'Username is required';
    if (!EMAIL_REGEX.test(email.trim())) errors.email = 'Please enter a valid email address';
    if (password.length < MIN_PASSWORD_LENGTH) {
        errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
    }
    return errors;
};

export default function Register() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { loading } = useSelector((state) => state.auth);

    const [formData, setFormData] = useState({ username: '', email: '', password: '' });
    const [formErrors, setFormErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);

    const { username, email, password } = formData;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        setFormErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (loading) return;

        const errors = validate(formData);
        setFormErrors(errors);
        if (Object.keys(errors).length > 0) return;

        try {
            await dispatch(
                registerUser({ username: username.trim(), email: email.trim(), password })
            ).unwrap();
        } catch (err) {
            const message = typeof err === 'string' ? err : err?.message || '';
            Swal.fire({
                icon: 'error',
                title: 'Oops!',
                text: isDuplicateEmail(message)
                    ? 'This email is already in use. Please choose a different email.'
                    : 'Something went wrong while signing up. Please try again later.',
                confirmButtonColor: SWAL_COLOR,
            });
            return;
        }

        // If we got here, the registration really succeeded
        await Swal.fire({
            icon: 'success',
            title: 'Welcome aboard!',
            text: 'You have signed up successfully!',
            confirmButtonText: 'Continue',
            confirmButtonColor: SWAL_COLOR,
        });
        navigate('/Account');
    };

    return (
        <div className="auth-page">
            <span className="auth-float a1" aria-hidden="true">🧦</span>
            <span className="auth-float a2" aria-hidden="true">🎉</span>
            <span className="auth-float a3" aria-hidden="true">💜</span>
            <span className="auth-float a4" aria-hidden="true">⭐</span>

            <motion.div
                className="auth-card"
                initial={{ opacity: 0, y: 40, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 110, damping: 14 }}
            >
                <div className="auth-logo" aria-hidden="true">🎁</div>
                <h1 className="auth-title gradient-text">Join the fun!</h1>
                <p className="auth-subtitle">Create your account and start collecting cozy socks.</p>

                <form onSubmit={handleSubmit} noValidate>
                    <div className="auth-field">
                        <label htmlFor="username" className="auth-label">
                            Username <span className="req">*</span>
                        </label>
                        <div className={`auth-input ${formErrors.username ? 'invalid' : ''}`}>
                            <FaUser className="auth-input-icon" />
                            <input
                                type="text"
                                id="username"
                                name="username"
                                placeholder="Your name"
                                value={username}
                                onChange={handleChange}
                                autoComplete="username"
                                aria-invalid={!!formErrors.username}
                            />
                        </div>
                        {formErrors.username && (
                            <div className="auth-error" role="alert">{formErrors.username}</div>
                        )}
                    </div>

                    <div className="auth-field">
                        <label htmlFor="email" className="auth-label">
                            Email <span className="req">*</span>
                        </label>
                        <div className={`auth-input ${formErrors.email ? 'invalid' : ''}`}>
                            <FaEnvelope className="auth-input-icon" />
                            <input
                                type="email"
                                id="email"
                                name="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={handleChange}
                                autoComplete="email"
                                aria-invalid={!!formErrors.email}
                            />
                        </div>
                        {formErrors.email && (
                            <div className="auth-error" role="alert">{formErrors.email}</div>
                        )}
                    </div>

                    <div className="auth-field">
                        <label htmlFor="password" className="auth-label">
                            Password <span className="req">*</span>
                        </label>
                        <div className={`auth-input ${formErrors.password ? 'invalid' : ''}`}>
                            <FaLock className="auth-input-icon" />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                id="password"
                                name="password"
                                placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
                                value={password}
                                onChange={handleChange}
                                autoComplete="new-password"
                                aria-invalid={!!formErrors.password}
                            />
                            <button
                                type="button"
                                className="auth-eye"
                                onClick={() => setShowPassword((s) => !s)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                                {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </button>
                        </div>
                        {formErrors.password && (
                            <div className="auth-error" role="alert">{formErrors.password}</div>
                        )}
                    </div>

                    <button type="submit" className="auth-btn" disabled={loading}>
                        {loading ? (
                            <>
                                <Spinner
                                    as="span"
                                    animation="border"
                                    size="sm"
                                    role="status"
                                    aria-hidden="true"
                                />{' '}
                                Signing up...
                            </>
                        ) : (
                            'Sign up'
                        )}
                    </button>

                    <p className="auth-switch">
                        Already have an account? <Link to="/Login">Log in</Link>
                    </p>
                </form>
            </motion.div>
        </div>
    );
}