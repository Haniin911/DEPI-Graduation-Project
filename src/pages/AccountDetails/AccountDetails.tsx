import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { Col, Container, Row } from 'react-bootstrap';
import { FaCheckCircle, FaRegCircle, FaEye, FaEyeSlash } from 'react-icons/fa';
import axios from 'axios';
import { useAppDispatch, useAppSelector } from 'app/hooks';
import { fetchUser } from 'features/auth/authSlice';
import { useLogout } from 'features/auth/useLogout';
import AccountSidebar from 'components/layout/AccountSidebar/AccountSidebar';
import { API_URL } from 'services/config';
import { toast } from 'utils/toast';
import 'styles/account.css';

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

const PASSWORD_RULES: { label: string; test: (p: string) => boolean }[] = [
  { label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { label: 'An uppercase letter', test: (p) => /[A-Z]/.test(p) },
  { label: 'A lowercase letter', test: (p) => /[a-z]/.test(p) },
  { label: 'A number', test: (p) => /\d/.test(p) },
  { label: 'A symbol (@$!%*?&)', test: (p) => /[@$!%*?&]/.test(p) },
];

export default function AccountDetails() {
  const dispatch = useAppDispatch();
  const { user, token } = useAppSelector((state) => state.auth);
  const handleLogout = useLogout();

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (token) dispatch(fetchUser());
  }, [dispatch, token]);

  const handlePasswordUpdate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!PASSWORD_REGEX.test(newPassword)) {
      setError('Your new password does not meet all the requirements below.');
      return;
    }

    const userId = user?.id ?? user?._id;
    if (!userId) {
      setError('Could not find your account. Please log in again.');
      return;
    }

    setSubmitting(true);
    try {
      await axios.put(`${API_URL}/users/${userId}/password`, { oldPassword, newPassword });
      setOldPassword('');
      setNewPassword('');
      toast('success', 'Password updated');
    } catch (err) {
      console.error('Error updating password:', err);
      const message = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
      setError(message || 'Something went wrong while updating your password. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <Container className="account-page my-5">
        <div className="account-loading" role="status">Loading…</div>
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
          <section className="account-content soft-in">
            <h1 className="account-welcome">Account details</h1>
            <p className="account-subtext">
              You can change your password here. Your name and email are display-only.
            </p>

            <form onSubmit={handlePasswordUpdate} className="account-form">
              <div className="account-field">
                <label htmlFor="name" className="account-label">Full name</label>
                <input type="text" className="account-input" id="name" value={user.username || ''} disabled />
              </div>

              <div className="account-field">
                <label htmlFor="email" className="account-label">Email</label>
                <input type="email" className="account-input" id="email" value={user.email || ''} disabled />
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

              {error && <div className="account-error" role="alert">{error}</div>}

              <button type="submit" className="account-btn mt-3" disabled={submitting}>
                {submitting ? 'Updating…' : 'Update password'}
              </button>
            </form>
          </section>
        </Col>
      </Row>
    </Container>
  );
}