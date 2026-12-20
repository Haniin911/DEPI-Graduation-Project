import { useState, useEffect } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Spinner } from 'react-bootstrap';
import { FaEnvelope, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';
import { useAppDispatch, useAppSelector } from 'app/hooks';
import { loginUser, fetchUser } from 'features/auth/authSlice';
import { toast } from 'utils/toast';
import '../Css/Auth.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Field = 'email' | 'password';
type FormErrors = Partial<Record<Field, string>>;

const Login = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const { email, password } = formData;
  const [showPassword, setShowPassword] = useState(false);
  const [formErrors, setFormErrors] = useState<FormErrors>({});

  const { user, token, loading, error } = useAppSelector((state) => state.auth);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => (prev[name as Field] ? { ...prev, [name]: undefined } : prev));
  };

  const validate = (): boolean => {
    const errors: FormErrors = {};
    if (!EMAIL_REGEX.test(email)) errors.email = 'Please enter a valid email address';
    if (password.length < 8) errors.password = 'Password must be at least 8 characters';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await dispatch(loginUser({ email, password })).unwrap();
      await dispatch(fetchUser()); // تحديث بيانات اليوزر بعد الدخول
      toast('success', 'Logged in successfully');
    } catch (err) {
      // رسالة الخطأ بتظهر تحت في الـ auth-alert من الـ state
      console.error('Login failed:', err);
    }
  };

  // تحويل بعد تسجيل الدخول (أو لو اليوزر داخل أصلًا)
  useEffect(() => {
    if (token && user) {
      navigate(user.role === 'admin' ? '/admin-dashboard' : '/account', { replace: true });
    }
  }, [token, user, navigate]);

  return (
    <div className="auth-page">
      <div className="auth-card soft-in">
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-subtitle">Log in to keep shopping.</p>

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
                value={email}
                onChange={handleChange}
                autoComplete="email"
                aria-invalid={!!formErrors.email}
              />
            </div>
            {formErrors.email && <div className="auth-error" role="alert">{formErrors.email}</div>}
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
            {formErrors.password && <div className="auth-error" role="alert">{formErrors.password}</div>}
          </div>

          {error && <div className="auth-alert" role="alert">{error}</div>}

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? (
              <>
                <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" /> Logging in…
              </>
            ) : (
              'Log in'
            )}
          </button>

          <p className="auth-switch">
            New here? <Link to="/register">Create an account</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;