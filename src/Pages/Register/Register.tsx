import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Spinner } from 'react-bootstrap';
import { FaUser, FaEnvelope, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';
import { useAppDispatch, useAppSelector } from 'app/hooks';
import { registerUser } from 'features/auth/authSlice';
import { extractMessage } from '../../utils/errorMessage';
import { toast } from 'utils/toast';
import '../Css/Auth.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

// بيتقارن بالرسالة اللي بيرجّعها الباك إند، فلازم تفضل مطابقة لنصه.
// لو ترجمتي رسالة الباك إند للإنجليزي، غيّري الثابت ده كمان.
const DUPLICATE_EMAIL_MSG = 'البريد الإلكتروني مستخدم بالفعل';

const isDuplicateEmail = (message: string): boolean =>
  message.includes(DUPLICATE_EMAIL_MSG) || /already (in use|exists|registered|used)/i.test(message);

type FormData = { username: string; email: string; password: string };
type Field = keyof FormData;
type FormErrors = Partial<Record<Field, string>>;

const validate = ({ username, email, password }: FormData): FormErrors => {
  const errors: FormErrors = {};
  if (!username.trim()) errors.username = 'Username is required';
  if (!EMAIL_REGEX.test(email.trim())) errors.email = 'Please enter a valid email address';
  if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
  }
  return errors;
};

export default function Register() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading } = useAppSelector((state) => state.auth);

  const [formData, setFormData] = useState<FormData>({ username: '', email: '', password: '' });
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const { username, email, password } = formData;

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => (prev[name as Field] ? { ...prev, [name]: undefined } : prev));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;
    setSubmitError('');

    const errors = validate(formData);
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      await dispatch(
        registerUser({ username: username.trim(), email: email.trim(), password })
      ).unwrap();
    } catch (err) {
      const message = extractMessage(err);
      setSubmitError(
        isDuplicateEmail(message)
          ? 'This email is already in use. Please choose a different email.'
          : 'Something went wrong while signing up. Please try again later.'
      );
      return;
    }

    toast('success', 'Welcome aboard, your account is ready');
    navigate('/account');
  };

  return (
    <div className="auth-page">
      <div className="auth-card soft-in">
        <h1 className="auth-title">Create your account</h1>
        <p className="auth-subtitle">Join us and start collecting cozy socks.</p>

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
            {formErrors.username && <div className="auth-error" role="alert">{formErrors.username}</div>}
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
            {formErrors.password && <div className="auth-error" role="alert">{formErrors.password}</div>}
          </div>

          {submitError && <div className="auth-alert" role="alert">{submitError}</div>}

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? (
              <>
                <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" /> Signing up…
              </>
            ) : (
              'Sign up'
            )}
          </button>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}