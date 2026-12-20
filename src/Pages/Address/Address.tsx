import { useState, useEffect } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Col, Container, Row } from 'react-bootstrap';
import axios from 'axios';
import { useAppDispatch, useAppSelector } from 'app/hooks';
import { fetchUser } from 'features/auth/authSlice';
import { useLogout } from 'features/auth/useLogout';
import AccountSidebar from 'components/layout/AccountSidebar/AccountSidebar';
import { API_URL } from 'services/config';
import { toast } from 'utils/toast';
import 'styles/account.css';

const PHONE_LENGTH = 11;
const PHONE_REGEX = /^\d{11}$/;

export default function Address() {
  const dispatch = useAppDispatch();
  const { user, token } = useAppSelector((state) => state.auth);
  const handleLogout = useLogout();

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (token) dispatch(fetchUser());
  }, [dispatch, token]);

  // تعبئة الفورم أول ما بيانات اليوزر توصل
  useEffect(() => {
    if (user) {
      setName(user.username || '');
      setAddress(user.address || '');
      setPhone(user.contact || '');
    }
  }, [user]);

  // أرقام بس، بحد أقصى 11
  const handlePhoneChange = (e: ChangeEvent<HTMLInputElement>) => {
    setPhone(e.target.value.replace(/\D/g, '').slice(0, PHONE_LENGTH));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!PHONE_REGEX.test(phone)) {
      setError(`Your phone number must be exactly ${PHONE_LENGTH} digits.`);
      return;
    }

    const userId = user?.id ?? user?._id;
    if (!userId) {
      setError('Could not find your account. Please log in again.');
      return;
    }

    setSubmitting(true);
    try {
      await axios.put(`${API_URL}/users/${userId}`, { username: name, address, contact: phone });
      toast('success', 'Information updated');
    } catch (err) {
      console.error('Error updating user:', err);
      setError('Could not update your information. Please try again later.');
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

  const phoneComplete = phone.length === PHONE_LENGTH;

  return (
    <Container className="account-page my-5">
      <Row className="g-4">
        <Col lg={3} md={4}>
          <AccountSidebar user={user} onLogout={handleLogout} />
        </Col>

        <Col lg={9} md={8}>
          <section className="account-content soft-in">
            <h1 className="account-welcome">Shipping details</h1>
            <p className="account-subtext">Update your shipping and contact details here.</p>

            <form onSubmit={handleSubmit} className="account-form">
              <div className="account-field">
                <label htmlFor="name" className="account-label">Name</label>
                <input
                  type="text"
                  className="account-input"
                  id="name"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="account-field">
                <label htmlFor="address" className="account-label">Address</label>
                <input
                  type="text"
                  className="account-input"
                  id="address"
                  placeholder="Enter your address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  autoComplete="street-address"
                  required
                />
              </div>

              <div className="account-field">
                <label htmlFor="phone" className="account-label">Phone number</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  className="account-input"
                  id="phone"
                  placeholder="Enter your phone number"
                  value={phone}
                  onChange={handlePhoneChange}
                  autoComplete="tel"
                  required
                />
                <small className={`account-hint ${phoneComplete ? 'ok' : ''}`}>
                  {phoneComplete
                    ? `${PHONE_LENGTH} digits, looks good`
                    : `Your phone number must be ${PHONE_LENGTH} digits (${phone.length}/${PHONE_LENGTH}).`}
                </small>
              </div>

              {error && <div className="account-error" role="alert">{error}</div>}

              <button type="submit" className="account-btn mt-3" disabled={submitting}>
                {submitting ? 'Saving…' : 'Save'}
              </button>
            </form>
          </section>
        </Col>
      </Row>
    </Container>
  );
}