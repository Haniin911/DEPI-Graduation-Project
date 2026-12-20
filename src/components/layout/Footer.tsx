import { Link } from 'react-router-dom';
import { FaFacebookF, FaInstagram, FaEnvelope, FaArrowUp } from 'react-icons/fa';
import Logo from './Header/Logo';
import './Footer.css';

// حطي لينكات صفحاتك الحقيقية هنا. أي لينك فاضي بيتخفي لوحده.
const FACEBOOK_URL = '';
const INSTAGRAM_URL = '';

const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

const Footer = () => (
  <footer className="footer">
    <div className="container footer-body">
      <div className="footer-col footer-about">
        <Logo />
        <p>
          Classic socks, bold patterns or trendy ankle socks, we have something for everyone.
        </p>
      </div>

      <nav className="footer-col" aria-label="Footer">
        <h4>Explore</h4>
        <ul>
          <li><Link to="/">Home</Link></li>
          <li><Link to="/category/all">Shop</Link></li>
          <li><Link to="/contact">Contact</Link></li>
        </ul>
      </nav>

      <div className="footer-col">
        <h4>Get in touch</h4>
        <a className="footer-mail" href="mailto:info@doniccieg.com">
          <FaEnvelope /> info@doniccieg.com
        </a>
        <div className="socials">
          {FACEBOOK_URL && (
            <a href={FACEBOOK_URL} className="social" aria-label="Facebook" target="_blank" rel="noreferrer">
              <FaFacebookF />
            </a>
          )}
          {INSTAGRAM_URL && (
            <a href={INSTAGRAM_URL} className="social" aria-label="Instagram" target="_blank" rel="noreferrer">
              <FaInstagram />
            </a>
          )}
        </div>
      </div>
    </div>

    <div className="container footer-bottom">
      <p>© {new Date().getFullYear()} Donicci</p>
      <button type="button" className="to-top" onClick={scrollToTop} aria-label="Back to top">
        <FaArrowUp />
      </button>
    </div>
  </footer>
);

export default Footer;