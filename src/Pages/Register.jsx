// Register.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Spinner } from 'react-bootstrap';
import Swal from 'sweetalert2';
import { registerUser } from '../Rtk/Slices/Auth';
import './Css/Register.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const DUPLICATE_EMAIL_MSG = 'البريد الإلكتروني مستخدم بالفعل';

const validate = ({ username, email, password }) => {
    const errors = {};
    if (!username.trim()) errors.username = 'اسم المستخدم مطلوب';
    if (!EMAIL_REGEX.test(email.trim())) errors.email = 'البريد الإلكتروني غير صالح';
    if (password.length < MIN_PASSWORD_LENGTH) {
        errors.password = `كلمة المرور يجب أن تكون ${MIN_PASSWORD_LENGTH} أحرف على الأقل`;
    }
    return errors;
};

export default function Register() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { loading } = useSelector((state) => state.auth);

    const [formData, setFormData] = useState({ username: '', email: '', password: '' });
    const [formErrors, setFormErrors] = useState({});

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
                title: 'خطأ',
                text: message.includes(DUPLICATE_EMAIL_MSG)
                    ? 'البريد الإلكتروني مستخدم بالفعل. الرجاء اختيار بريد إلكتروني آخر.'
                    : 'حدث خطأ أثناء التسجيل. الرجاء المحاولة مرة أخرى لاحقًا.',
            });
            return;
        }

        // وصلنا هنا يبقى التسجيل نجح فعلًا
        await Swal.fire({
            icon: 'success',
            title: 'نجاح',
            text: 'تم تسجيلك بنجاح!',
            confirmButtonText: 'متابعة',
        });
        navigate('/Account');
    };

    return (
        <div className="container form-container">
            <div className="form-box">
                <h3>تسجيل جديد</h3>
                <form onSubmit={handleSubmit} noValidate>
                    <div className="mb-3">
                        <label htmlFor="username" className="form-label">
                            اسم المستخدم <span className="text-danger">*</span>
                        </label>
                        <input
                            type="text"
                            className={`form-control ${formErrors.username ? 'is-invalid' : ''}`}
                            id="username"
                            name="username"
                            value={username}
                            onChange={handleChange}
                            autoComplete="username"
                        />
                        {formErrors.username && (
                            <div className="invalid-feedback">{formErrors.username}</div>
                        )}
                    </div>

                    <div className="mb-3">
                        <label htmlFor="email" className="form-label">
                            البريد الإلكتروني <span className="text-danger">*</span>
                        </label>
                        <input
                            type="email"
                            className={`form-control ${formErrors.email ? 'is-invalid' : ''}`}
                            id="email"
                            name="email"
                            value={email}
                            onChange={handleChange}
                            autoComplete="email"
                        />
                        {formErrors.email && (
                            <div className="invalid-feedback">{formErrors.email}</div>
                        )}
                    </div>

                    <div className="mb-3">
                        <label htmlFor="password" className="form-label">
                            كلمة المرور <span className="text-danger">*</span>
                        </label>
                        <input
                            type="password"
                            className={`form-control ${formErrors.password ? 'is-invalid' : ''}`}
                            id="password"
                            name="password"
                            value={password}
                            onChange={handleChange}
                            autoComplete="new-password"
                        />
                        {formErrors.password && (
                            <div className="invalid-feedback">{formErrors.password}</div>
                        )}
                    </div>

                    <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                        {loading ? (
                            <>
                                <Spinner
                                    as="span"
                                    animation="border"
                                    size="sm"
                                    role="status"
                                    aria-hidden="true"
                                />{' '}
                                جاري التسجيل...
                            </>
                        ) : (
                            'تسجيل جديد'
                        )}
                    </button>

                    <Link to="/Login" className="text-center d-block mt-3">
                        لديك حساب؟ تسجيل الدخول
                    </Link>
                </form>
            </div>
        </div>
    );
}