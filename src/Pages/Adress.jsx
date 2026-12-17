// Address.js
import React, { useState, useEffect } from 'react';
import { Col, Container, Row } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import axios from 'axios';
import Swal from 'sweetalert2';
import { fetchUser, logout } from '../Rtk/Slices/Auth';
import AccountSidebar from '../components/AccountSidebar';
import './Css/Account.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';
const SWAL_COLOR = '#7209b7';

// Phone number validation (11 digits)
const PHONE_LENGTH = 11;
const phoneRegex = /^\d{11}$/;

export default function Address() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, token } = useSelector((state) => state.auth);

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (token) {
      dispatch(fetchUser());
    }
  }, [dispatch, token]);

  // Populate form once the user is fetched
  useEffect(() => {
    if (user) {
      setName(user.username || '');
      setAddress(user.address || '');
      setPhone(user.contact || '');
    }
  }, [user]);

  // Only digits, max 11
  const handlePhoneChange = (e) => {
    setPhone(e.target.value.replace(/\D/g, '').slice(0, PHONE_LENGTH));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!phoneRegex.test(phone)) {
      Swal.fire({
        icon: 'error',
        title: 'Invalid phone number',
        text: `Your phone number must be exactly ${PHONE_LENGTH} digits.`,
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
        `${API_URL}/users/${user.id}`,
        { username: name, address, contact: phone },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      Swal.fire({
        icon: 'success',
        title: 'Information updated',
        text: 'Your personal information has been updated successfully!',
        confirmButtonColor: SWAL_COLOR,
      });
    } catch (error) {
      console.error('Error updating user:', error);
      Swal.fire({
        icon: 'error',
        title: 'Something went wrong',
        text: 'Could not update your information. Please try again later.',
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

  const phoneComplete = phone.length === PHONE_LENGTH;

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
              <span className="gradient-text">Billing address</span>{' '}
              <span className="account-wave" aria-hidden="true">📍</span>
            </h1>
            <p className="account-subtext">
              Update your shipping and contact details here.
            </p>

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
                    ? `✓ ${PHONE_LENGTH} digits, looks good!`
                    : `Your phone number must be ${PHONE_LENGTH} digits (${phone.length}/${PHONE_LENGTH}).`}
                </small>
              </div>

              <button type="submit" className="account-btn" disabled={submitting}>
                {submitting ? 'Saving...' : 'Save'}
              </button>
            </form>
          </motion.section>
        </Col>
      </Row>
    </Container>
  );
}