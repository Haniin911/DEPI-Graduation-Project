import { Navbar, Nav, Container } from 'react-bootstrap';
import { Link, NavLink } from 'react-router-dom';
import { FaShoppingCart, FaHeart, FaUser } from 'react-icons/fa';
import { useAppSelector } from 'app/hooks';
import Logo from './Logo';
import ShopMenu from './ShopMenu';
import CartModal from './CartModal';
import './Header.css';

const Header = () => {
  const cartCount = useAppSelector((state) => state.cart.cartItems.length);
  const favCount = useAppSelector((state) => state.favorites.favoriteItems.length);
  const user = useAppSelector((state) => state.auth.user);

  return (
    <>
      <header className="header">
        <Navbar expand="lg" className="navbar">
          <Container>
            <Logo />

            <Navbar.Toggle aria-controls="navbar-nav" />
            <Navbar.Collapse id="navbar-nav" className="justify-content-center">
              <Nav className="nav-links">
                <NavLink to="/" end className="nav-link">Home</NavLink>
                <ShopMenu />
                <NavLink to="/contact" className="nav-link">Contact</NavLink>
              </Nav>
            </Navbar.Collapse>

            <div className="nav-icons">
              {user?.role === 'admin' && (
                <Link className="link-admin" to="/admin-dashboard">Admin</Link>
              )}

              <button type="button" className="icon-btn" data-bs-toggle="modal"
                data-bs-target="#cart" aria-label="Open cart">
                <FaShoppingCart />
                {cartCount > 0 && <span className="count-badge">{cartCount}</span>}
              </button>

              <Link className="icon-btn" to="/fav" aria-label="Favorites">
                <FaHeart />
                {favCount > 0 && <span className="count-badge">{favCount}</span>}
              </Link>

              <Link className="icon-btn" to={user ? '/account' : '/login'} aria-label="Account">
                <FaUser />
              </Link>
            </div>
          </Container>
        </Navbar>
      </header>

      <CartModal />
    </>
  );
};

export default Header;