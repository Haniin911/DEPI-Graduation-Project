// Header.js
import React, { useCallback, useMemo, useState } from 'react';
import './css/Header.css';
import { useDispatch, useSelector } from 'react-redux';
import { Navbar, Nav, NavDropdown, Container } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { FaShoppingCart, FaHeart, FaUser, FaTimes, FaPlus, FaMinus } from 'react-icons/fa';
import { increaseQuantity, decreaseQuantity, removeProduct } from '../Rtk/Slices/CartSlice';
import { Wiggle } from './MotionKit';

const FREE_SHIPPING_FROM = 350;
const SHIPPING_FEE = 40;

const TICKER_TEXT = '🚚 Free shipping + EGP 100 off on orders over EGP 999 🎁 ✦';

// كل حرف في اللوجو بلون (بيتحركوا واحد ورا التاني على الـ hover)
const LOGO_LETTERS = 'DONICCI'.split('');
const LOGO_COLORS = ['#ff5d8f', '#7209b7', '#4cc9f0', '#06d6a0', '#ff9f1c', '#ff5d8f', '#7209b7'];

// القوايم في مكان واحد بدل التكرار
const MENUS = [
  {
    id: 'men-dropdown',
    title: 'Men',
    emoji: '👨',
    items: [
      { to: '/men-Shoe', label: "Men's Shoes" },
      { to: '/category/2', label: "Men's Ankle Socks" },
      { to: '/category/1', label: "Men's Long Socks" },
      { to: '/category/6', label: "Men's No-Show Socks" },
      { to: '/category/5', label: "Men's Half Socks" },
    ],
  },
  {
    id: 'women-dropdown',
    title: 'Women',
    emoji: '👩',
    items: [
      { to: '/category/3', label: "Women's Ankle Socks" },
      { to: '/category/4', label: "Women's Long Socks" },
      { to: '/category/7', label: "Women's No-Show Socks" },
      { to: '/category/8', label: "Women's Half Socks" },
    ],
  },
  {
    id: 'kids-dropdown',
    title: 'Kids',
    emoji: '🧒',
    items: [
      { to: '/category/9', label: 'Boys (2 to 4 years)' },
      { to: '/category/10', label: 'Girls (2 to 4 years)' },
      { to: '/category/12', label: 'Boys (5 to 8 years)' },
      { to: '/category/11', label: 'Girls (5 to 8 years)' },
      { to: '/category/13', label: 'Boys (9 to 12 years)' },
      { to: '/category/14', label: 'Girls (9 to 12 years)' },
    ],
  },
];

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cartItems = useSelector((state) => state.cart.cartItems);
  const total = useSelector((state) => state.cart.total);
  const currentUser = useSelector((state) => state.auth.user);
  const favoritesCount = useSelector((state) => state.favorites.favoriteItems.length);

  const [isOfferActivated] = useState(false);
  const uniqueProductCount = cartItems.length;
  const isEmpty = uniqueProductCount === 0;

  // الشحن: مجاني لو العرض شغال أو الإجمالي وصل الحد، ومفيش شحن لسلة فاضية
  const shipping = isEmpty || isOfferActivated || total >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  const totalWithShipping = useMemo(() => total + shipping, [total, shipping]);

  // قفل مودال السلة بشكل صحيح (بيشيل الـ backdrop والـ modal-open) وبعدين التنقل
  const closeCartModal = useCallback(() => {
    const el = document.getElementById('cart');
    const modal = window.bootstrap?.Modal.getInstance(el);
    if (modal) {
      modal.hide();
    } else {
      // احتياطي لو bootstrap مش متاح على window
      el?.classList.remove('show');
      el?.setAttribute('aria-hidden', 'true');
      if (el) el.style.display = 'none';
      document.body.classList.remove('modal-open');
      document.body.style.removeProperty('overflow');
      document.body.style.removeProperty('padding-right');
      document.querySelectorAll('.modal-backdrop').forEach((b) => b.remove());
    }
  }, []);

  const goToCheckout = useCallback(
    (e) => {
      e.preventDefault();
      if (isEmpty) return;
      closeCartModal();
      navigate('/OrderedForm');
    },
    [isEmpty, closeCartModal, navigate]
  );

  return (
    <>
      <header className="header">
        {/* ===== شريط علوي متحرك ===== */}
        <div className="top-bar">
          <p className="visually-hidden">{TICKER_TEXT}</p>
          <div className="top-bar-track" aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => (
              <span key={i}>{TICKER_TEXT}</span>
            ))}
          </div>
        </div>

        <Navbar expand="lg" className="navbar">
          <Container>
            <Link to="/" className="brand" aria-label="Donicci home">
              <span className="brand-sock" aria-hidden="true">🧦</span>
              <span className="navbar-logo-text">
                {LOGO_LETTERS.map((letter, i) => (
                  <span
                    key={i}
                    className="logo-letter"
                    style={{ '--i': i, color: LOGO_COLORS[i] }}
                  >
                    {letter}
                  </span>
                ))}
              </span>
            </Link>

            <Navbar.Toggle aria-controls="navbar-nav" />
            <Navbar.Collapse id="navbar-nav" className="justify-content-center">
              <Nav className="nav-links">
                {MENUS.map(({ id, title, emoji, items }) => (
                  <NavDropdown
                    key={id}
                    id={id}
                    title={
                      <>
                        <span className="nav-emoji">{emoji}</span>
                        {title}
                      </>
                    }
                  >
                    {items.map(({ to, label }) => (
                      <NavDropdown.Item key={to} as={Link} to={to}>
                        {label}
                      </NavDropdown.Item>
                    ))}
                  </NavDropdown>
                ))}

                <Link to="/offers" className="nav-link nav-pill nav-pill-hot">
                  <span className="nav-emoji">🔥</span>Offers
                </Link>
                <Link to="/category/all" className="nav-link nav-pill">
                  <span className="nav-emoji">🛍️</span>All
                </Link>
              </Nav>
            </Navbar.Collapse>

            <div className="nav-icons">
              <button
                type="button"
                className="icon-btn icon-cart"
                data-bs-toggle="modal"
                data-bs-target="#cart"
                aria-label="Open cart"
              >
                <Wiggle><FaShoppingCart /></Wiggle>
                {uniqueProductCount > 0 && (
                  <span key={uniqueProductCount} className="count-badge">
                    {uniqueProductCount}
                  </span>
                )}
              </button>

              {currentUser?.role === 'admin' && (
                <Link className="link-admin" to="/admin-dashboard">⚙️ Admin</Link>
              )}

              <Link
                className={`icon-btn icon-fav ${favoritesCount > 0 ? 'has-items' : ''}`}
                to="/Fav"
                aria-label="Favorites"
              >
                <Wiggle><FaHeart /></Wiggle>
                {favoritesCount > 0 && (
                  <span key={favoritesCount} className="count-badge">
                    {favoritesCount}
                  </span>
                )}
              </Link>

              <Link className="icon-btn icon-user" to="/Login" aria-label="Account">
                <Wiggle><FaUser /></Wiggle>
              </Link>
            </div>
          </Container>
        </Navbar>
      </header>

      {/* ===== Modal السلة ===== */}
      <div className="modal fade" id="cart" tabIndex={-1} aria-labelledby="cartname" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable cart-modal">
          <div className="modal-content">
            <div className="cart-header">
              <h1 className="modal-title" id="cartname">
                <span aria-hidden="true">🛒</span> Shopping Cart
              </h1>
              <button type="button" className="cart-close" data-bs-dismiss="modal" aria-label="Close">
                <FaTimes />
              </button>
            </div>

            <div className="modal-body">
              {isEmpty ? (
                <div className="cart-empty">
                  <span className="cart-empty-emoji" aria-hidden="true">🧦</span>
                  <p>Your cart is empty</p>
                  <Link to="/category/all" className="cart-empty-btn" data-bs-dismiss="modal">
                    Start shopping
                  </Link>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div key={item.id} className="cart-item">
                    <button
                      type="button"
                      className="cart-remove"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => dispatch(removeProduct(item.id))}
                    >
                      <FaTimes />
                    </button>

                    <img className="cart-item-img" src={item.image} alt={item.name} title={item.name} />

                    <div className="cart-item-info">
                      <h4>{item.name}</h4>
                      <p>EGP {item.price}</p>
                    </div>

                    <div className="qty">
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="Decrease quantity"
                        onClick={() => dispatch(decreaseQuantity(item.id))}
                      >
                        <FaMinus />
                      </button>
                      <span className="qty-num">{item.quantity}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="Increase quantity"
                        onClick={() => dispatch(increaseQuantity(item.id))}
                      >
                        <FaPlus />
                      </button>
                    </div>
                  </div>
                ))
              )}

              <div className="cart-summary">
                <div className="cart-row">
                  <span>Subtotal</span>
                  <span>EGP {total}</span>
                </div>
                <div className="cart-row">
                  <span>Shipping</span>
                  <span>{!isEmpty && shipping === 0 ? 'Free 🎉' : `EGP ${shipping}`}</span>
                </div>
                <div className="cart-row cart-total">
                  <span>Total</span>
                  <span>EGP {totalWithShipping}</span>
                </div>
              </div>

              {/* زرار Checkout: بيقفل المودال الأول وبعدين بينتقل */}
              <a
                href="/OrderedForm"
                className={`btn-checkout ${isEmpty ? 'disabled' : ''}`}
                aria-disabled={isEmpty}
                tabIndex={isEmpty ? -1 : undefined}
                onClick={goToCheckout}
              >
                Checkout →
              </a>

              <div className="text-center mt-3">
                <Link to="/category/all" className="cart-continue" data-bs-dismiss="modal">
                  Continue shopping
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;