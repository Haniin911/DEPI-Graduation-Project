// Login.js
import React, { useState, useEffect } from 'react';
import './Css/Auth.css';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Spinner } from 'react-bootstrap';
import { motion } from 'framer-motion';
import { FaEnvelope, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';
import Swal from 'sweetalert2';
import { loginUser, fetchUser } from '../Rtk/Slices/Auth';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SWAL_COLOR = '#7209b7';

const Login = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({ email: '', password: '' });
    const { email, password } = formData;
    const [showPassword, setShowPassword] = useState(false);

    const user = useSelector((state) => state.auth.user);
    const token = useSelector((state) => state.auth.token);
    const loading = useSelector((state) => state.auth.loading);
    const error = useSelector((state) => state.auth.error);

    const [formErrors, setFormErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        setFormErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
    };

    const validate = () => {
        const errors = {};
        if (!emailRegex.test(email)) {
            errors.email = 'Please enter a valid email address';
        }
        if (password.length < 8) {
            errors.password = 'Password must be at least 8 characters';
        }
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        try {
            // unwrap() throws the payload itself (the backend message text)
            await dispatch(loginUser({ email, password })).unwrap();
            await dispatch(fetchUser()); // refresh the user data after login

            Swal.fire({
                title: 'Success!',
                text: 'You have logged in successfully.',
                icon: 'success',
                confirmButtonText: 'OK',
                confirmButtonColor: SWAL_COLOR,
            });
        } catch (err) {
            console.error('Login failed:', err);
            const message = typeof err === 'string' ? err : err?.message;
            Swal.fire({
                title: 'Oops!',
                text: message || 'Incorrect email or password.',
                icon: 'error',
                confirmButtonText: 'OK',
                confirmButtonColor: SWAL_COLOR,
            });
        }
    };

    // Redirect after login (or if the user is already logged in)
    useEffect(() => {
        if (token && user) {
            navigate(user.role === 'admin' ? '/admin-dashboard' : '/account', {
                replace: true,
            });
        }
    }, [token, user, navigate]);

    return (
        <div className="auth-page">
            <span className="auth-float a1" aria-hidden="true">🧦</span>
            <span className="auth-float a2" aria-hidden="true">✨</span>
            <span className="auth-float a3" aria-hidden="true">💜</span>
            <span className="auth-float a4" aria-hidden="true">🎀</span>

            <motion.div
                className="auth-card"
                initial={{ opacity: 0, y: 40, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 110, damping: 14 }}
            >
                <div className="auth-logo" aria-hidden="true">🧦</div>
                <h1 className="auth-title gradient-text">Welcome back!</h1>
                <p className="auth-subtitle">Log in to keep shopping for happy feet.</p>

                <form onSubmit={handleSubmit} noValidate>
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
                                required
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
                                placeholder="At least 8 characters"
                                required
                                value={password}
                                onChange={handleChange}
                                autoComplete="current-password"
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

                    {/* error in the state is now a plain string (not an object) */}
                    {error && (
                        <div className="auth-alert" role="alert">
                            {typeof error === 'string' ? error : error.message}
                        </div>
                    )}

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
                                Logging in...
                            </>
                        ) : (
                            'Log in'
                        )}
                    </button>

                    <p className="auth-switch">
                        New here? <Link to="/register">Create an account</Link>
                    </p>
                </form>
            </motion.div>
        </div>
    );
};

export default Login;