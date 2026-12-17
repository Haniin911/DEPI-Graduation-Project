// Footer.js
import React from 'react';
import './css/Footer.css';
import { FaFacebookF, FaInstagram, FaEnvelope, FaHeart, FaArrowUp } from 'react-icons/fa';
import { Reveal } from './MotionKit';

const LOGO_LETTERS = 'DONICCI'.split('');
const LOGO_COLORS = ['#ff5d8f', '#ffd166', '#06d6a0', '#4cc9f0', '#ff9ec4', '#ffd166', '#06d6a0'];

// إيموجي عايمة في الخلفية (الكلاس بيحدد المكان والتوقيت في الـ CSS)
const FLOATERS = [
  { emoji: '🧦', className: 'f1' },
  { emoji: '✨', className: 'f2' },
  { emoji: '🎀', className: 'f3' },
  { emoji: '⭐', className: 'f4' },
  { emoji: '🧦', className: 'f5' },
  { emoji: '💜', className: 'f6' },
];

const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

const Footer = () => {
  return (
    <footer className="footer">
      {/* موجة فوق الفوتر */}
      <svg className="footer-wave" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,40 C240,90 480,0 720,40 C960,80 1200,10 1440,40 L1440,80 L0,80 Z" />
      </svg>

      <div className="footer-floaters" aria-hidden="true">
        {FLOATERS.map(({ emoji, className }, i) => (
          <span key={i} className={`floater ${className}`}>{emoji}</span>
        ))}
      </div>

      <div className="container-fluid footer-body">
        <div className="row">
          <Reveal className="col-lg-3 col-md-6 footer-col">
            <h4 className="footer-logo" aria-label="DONICCI">
              {LOGO_LETTERS.map((letter, i) => (
                <span
                  key={i}
                  className="logo-letter"
                  style={{ '--i': i, color: LOGO_COLORS[i] }}
                  aria-hidden="true"
                >
                  {letter}
                </span>
              ))}
            </h4>
            <p>
              Whether you're looking for classic socks, bold patterns, or trendy ankle socks,
              we have something for everyone.
            </p>
          </Reveal>

          <Reveal className="col-lg-3 col-md-6 footer-col" delay={0.1}>
            <h4>📌 Information</h4>
            <ul>
              <li>About Us</li>
              <li>Contact Us</li>
              <li>Shipping Policy</li>
            </ul>
          </Reveal>

          <Reveal className="col-lg-3 col-md-6 footer-col" delay={0.2}>
            <h4>💌 Contact</h4>
            <a className="footer-mail" href="mailto:info@doniccieg.com">
              <span className="footer-mail-icon"><FaEnvelope /></span>
              info@doniccieg.com
            </a>
          </Reveal>

          <Reveal className="col-lg-3 col-md-6 footer-col" delay={0.3}>
            <h4>🎈 Follow Us</h4>
            <div className="socials">
              {/* حطي لينكات الصفحات الحقيقية مكان الـ # */}
              <a href="#" className="social social-fb" aria-label="Facebook" target="_blank" rel="noreferrer">
                <FaFacebookF />
              </a>
              <a href="#" className="social social-ig" aria-label="Instagram" target="_blank" rel="noreferrer">
                <FaInstagram />
              </a>
            </div>
          </Reveal>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} Donicci. Made with <FaHeart className="beat" aria-label="love" /> for happy feet
        </p>
        <button type="button" className="to-top" onClick={scrollToTop} aria-label="Back to top">
          <FaArrowUp />
        </button>
      </div>
    </footer>
  );
};

export default Footer;