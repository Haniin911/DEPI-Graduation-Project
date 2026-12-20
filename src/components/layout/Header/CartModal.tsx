import { useCallback, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaTimes, FaPlus, FaMinus } from 'react-icons/fa';
import { useAppDispatch, useAppSelector } from 'app/hooks';
import { increaseQuantity, decreaseQuantity, removeProduct } from 'features/cart/cartSlice';
// import './CartModal.css';

const FREE_SHIPPING_FROM = 350;
const SHIPPING_FEE = 40;

const CartModal = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const cartItems = useAppSelector((state) => state.cart.cartItems);
  const total = useAppSelector((state) => state.cart.total);

  const isEmpty = cartItems.length === 0;
  const shipping = isEmpty || total >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  const totalWithShipping = useMemo(() => total + shipping, [total, shipping]);

  const closeCartModal = useCallback(() => {
    const el = document.getElementById('cart');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const modal = (window as any).bootstrap?.Modal.getInstance(el);
    if (modal) {
      modal.hide();
    } else if (el) {
      el.classList.remove('show');
      el.setAttribute('aria-hidden', 'true');
      el.style.display = 'none';
      document.body.classList.remove('modal-open');
      document.body.style.removeProperty('overflow');
      document.body.style.removeProperty('padding-right');
      document.querySelectorAll('.modal-backdrop').forEach((b) => b.remove());
    }
  }, []);

  const goToCheckout = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (isEmpty) return;
    closeCartModal();
    navigate('/OrderedForm');
  };

  return (
    <div className="modal fade" id="cart" tabIndex={-1} aria-labelledby="cartname" aria-hidden="true">
      <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable cart-modal">
        <div className="modal-content">
          <div className="cart-header">
            <h1 className="modal-title" id="cartname">Shopping cart</h1>
            <button type="button" className="cart-close" data-bs-dismiss="modal" aria-label="Close">
              <FaTimes />
            </button>
          </div>

          <div className="modal-body">
            {isEmpty ? (
              <div className="cart-empty">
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
                  <img className="cart-item-img" src={item.image} alt={item.name} />
                  <div className="cart-item-info">
                    <h4>{item.name}</h4>
                    <p>EGP {item.price}</p>
                  </div>
                  <div className="qty">
                    <button type="button" className="qty-btn" aria-label="Decrease quantity"
                      onClick={() => dispatch(decreaseQuantity(item.id))}>
                      <FaMinus />
                    </button>
                    <span className="qty-num">{item.quantity}</span>
                    <button type="button" className="qty-btn" aria-label="Increase quantity"
                      onClick={() => dispatch(increaseQuantity(item.id))}>
                      <FaPlus />
                    </button>
                  </div>
                </div>
              ))
            )}

            <div className="cart-summary">
              <div className="cart-row"><span>Subtotal</span><span>EGP {total}</span></div>
              <div className="cart-row">
                <span>Shipping</span>
                <span>{!isEmpty && shipping === 0 ? 'Free' : `EGP ${shipping}`}</span>
              </div>
              <div className="cart-row cart-total"><span>Total</span><span>EGP {totalWithShipping}</span></div>
            </div>

            <a
              href="/OrderedForm"
              className={`btn-checkout ${isEmpty ? 'disabled' : ''}`}
              aria-disabled={isEmpty}
              tabIndex={isEmpty ? -1 : undefined}
              onClick={goToCheckout}
            >
              Checkout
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
  );
};

export default CartModal;