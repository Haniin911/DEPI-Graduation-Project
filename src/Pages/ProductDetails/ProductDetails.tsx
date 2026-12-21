import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Row, Col } from 'react-bootstrap';
import {
  FaStar, FaMedal, FaTruck, FaExchangeAlt, FaShoppingCart, FaCheck, FaArrowLeft, FaHeart, FaRegHeart,
} from 'react-icons/fa';
import axios from 'axios';
import SocksCard from 'components/common/SocksCard/SocksCard';
import { addProduct } from 'features/cart/cartSlice';
import { addFavorite, removeFavorite } from 'features/favorites/favSlice';
import { useAppDispatch, useAppSelector } from 'app/hooks';
import { API_URL, getImageUrl } from 'services/config';
import { extractList } from 'utils/extractList';
import type { Product } from 'types/product';
import './ProductDetails.css';

const FEATURES = [
  { icon: <FaMedal />, label: 'High quality', tone: 'pink' },
  { icon: <FaTruck />, label: 'Fast shipping', tone: 'blue' },
  { icon: <FaExchangeAlt />, label: 'Easy exchange', tone: 'mint' },
];

export default function ProductDetails() {
  const dispatch = useAppDispatch();
  const { id = '' } = useParams<{ id: string }>();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [added, setAdded] = useState(false);
  const addedTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const [customerRating, setCustomerRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [submittingRating, setSubmittingRating] = useState(false);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);
  const [ratingError, setRatingError] = useState('');

  // كل الـ hooks لازم تبقى فوق أي return شرطي
  const isFav = useAppSelector((state) =>
    state.favorites.favoriteItems.some((item) => item.id === id)
  );

  const fetchProduct = useCallback(
    async (signal?: AbortSignal): Promise<Product> => {
      const { data } = await axios.get<Product>(`${API_URL}/products/${id}`, { signal });
      return data;
    },
    [id]
  );

  // جلب المنتج
  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      try {
        setLoading(true);
        setError('');
        setProduct(null);
        setRelatedProducts([]);
        setAdded(false);
        setCustomerRating(0);
        setHoverRating(0);
        setRatingSubmitted(false);
        setRatingError('');
        setProduct(await fetchProduct(controller.signal));
      } catch (err) {
        if (axios.isCancel(err)) return;
        console.error('Error fetching product:', err);
        setError('Something went wrong while loading the product details.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    load();
    return () => controller.abort();
  }, [fetchProduct]);

  // المنتجات المشابهة (فشلها ما بيوقفش الصفحة)
  const category = product?.category;
  useEffect(() => {
    if (category === undefined || category === null || category === '') return;
    const controller = new AbortController();

    const loadRelated = async () => {
      try {
        const { data } = await axios.get<unknown>(`${API_URL}/products/category/${category}`, {
          signal: controller.signal,
        });
        setRelatedProducts(extractList<Product>(data).filter((p) => p._id !== id));
      } catch (err) {
        if (axios.isCancel(err)) return;
        console.error('Error fetching related products:', err);
        setRelatedProducts([]);
      }
    };

    loadRelated();
    return () => controller.abort();
  }, [category, id]);

  useEffect(() => () => clearTimeout(addedTimer.current), []);

  const outOfStock = product ? Number(product.stock) === 0 : false;

  const handleAddToCart = () => {
    if (!product || outOfStock) return;
    dispatch(
      addProduct({
        id: product._id,
        name: product.name,
        price: product.newPrice, // السلة بتخزن السعر في حقل price
        image: product.image,
      })
    );
    setAdded(true);
    clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setAdded(false), 1800);
  };

  const toggleFav = () => {
    if (!product) return;
    if (isFav) {
      dispatch(removeFavorite(product._id));
    } else {
      dispatch(
        addFavorite({
          id: product._id,
          name: product.name,
          image: getImageUrl(product.image),
          currentPrice: product.newPrice,
          addedAt: new Date().toISOString(),
        })
      );
    }
  };

  const submitRating = async () => {
    if (!customerRating || !product || submittingRating) return;

    try {
      setSubmittingRating(true);
      setRatingError('');
      // التوكن بيتضاف تلقائي من الـ interceptor في services/api
      await axios.post(`${API_URL}/reviews`, { product: product._id, rating: customerRating });
      setProduct(await fetchProduct());
      setRatingSubmitted(true);
    } catch (err) {
      console.error('Error submitting rating:', err);
      setRatingSubmitted(false);
      const message = axios.isAxiosError(err) ? err.response?.data?.error : undefined;
      setRatingError(message || 'Could not submit your rating. Please try again.');
    } finally {
      setSubmittingRating(false);
    }
  };

  /* ===== Loading / error / not found ===== */
  if (loading) {
    return (
      <Container className="pd-page">
        <div className="pd-state" role="status"><p>Loading product…</p></div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="pd-page">
        <div className="pd-state" role="alert">
          <p>{error}</p>
          <Link to="/" className="pd-btn">Back to home</Link>
        </div>
      </Container>
    );
  }

  if (!product) {
    return (
      <Container className="pd-page">
        <div className="pd-state">
          <p>Product not found.</p>
          <Link to="/" className="pd-btn">Back to home</Link>
        </div>
      </Container>
    );
  }

  const rating = Number(product.rating) || 0;
  const currentPrice = Number(product.newPrice);
  const oldPrice = Number(product.deletedPrice);
  const discount =
    oldPrice > currentPrice && currentPrice >= 0
      ? Math.round((1 - currentPrice / oldPrice) * 100)
      : 0;
  const activeRating = hoverRating || customerRating;

  return (
    <section className="pd-page soft-in">
      <Container>
        <Link to="/category/all" className="pd-back">
          <FaArrowLeft /> Back to shopping
        </Link>

        {/* ===== صورة + معلومات ===== */}
        <Row className="g-5 align-items-center pd-main">
          <Col xs={12} md={6}>
            <div className="pd-image-card">
              {discount > 0 && <span className="pd-discount">-{discount}%</span>}
              <img src={getImageUrl(product.image)} alt={product.name} />
            </div>
          </Col>

          <Col xs={12} md={6}>
            <div className="pd-info">
              <h1 className="pd-name">{product.name}</h1>

              <div className="pd-rating" aria-label={`Rated ${rating} out of 5`}>
                {Array.from({ length: 5 }, (_, index) => (
                  <FaStar key={index} className={index < Math.round(rating) ? 'star on' : 'star'} />
                ))}
                {rating > 0 && <span className="pd-rating-num">{rating.toFixed(1)}</span>}
              </div>

              <p className="pd-price">
                <span className="pd-price-now">EGP {product.newPrice}</span>
                {oldPrice > 0 && <del className="pd-price-old">EGP {product.deletedPrice}</del>}
              </p>

              <div className="pd-actions">
                <button
                  type="button"
                  className={`pd-cart-btn ${added ? 'added' : ''}`}
                  onClick={handleAddToCart}
                  disabled={outOfStock}
                >
                  {outOfStock ? (
                    'Out of stock'
                  ) : added ? (
                    <><FaCheck /> Added to cart</>
                  ) : (
                    <><FaShoppingCart /> Add to cart</>
                  )}
                </button>

                <button
                  type="button"
                  className={`pd-fav-btn ${isFav ? 'on' : ''}`}
                  onClick={toggleFav}
                  aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
                  aria-pressed={isFav}
                >
                  {isFav ? <FaHeart /> : <FaRegHeart />}
                </button>
              </div>

              <Row className="g-3 mt-2">
                {FEATURES.map(({ icon, label, tone }) => (
                  <Col xs={4} key={label}>
                    <div className={`pd-feature tone-${tone}`}>
                      <span className="pd-feature-icon">{icon}</span>
                      <h3>{label}</h3>
                    </div>
                  </Col>
                ))}
              </Row>
            </div>
          </Col>
        </Row>

        {/* ===== الوصف ===== */}
        <div className="pd-section">
          <h2 className="pd-section-title">Description</h2>
          <p className="pd-description">
            {product.description || 'No description available for this product yet.'}
          </p>
        </div>

        {/* ===== التقييم ===== */}
        <div className="pd-section">
          <h2 className="pd-section-title">Rate this product</h2>

          <div className="pd-rate" onMouseLeave={() => setHoverRating(0)}>
            {Array.from({ length: 5 }, (_, index) => (
              <button
                key={index}
                type="button"
                className={`pd-rate-star ${index < activeRating ? 'on' : ''}`}
                aria-label={`Rate ${index + 1} out of 5`}
                onMouseEnter={() => setHoverRating(index + 1)}
                onClick={() => setCustomerRating(index + 1)}
              >
                <FaStar />
              </button>
            ))}
          </div>

          <button
            type="button"
            className="pd-btn mt-3"
            onClick={submitRating}
            disabled={!customerRating || submittingRating}
          >
            {submittingRating ? 'Sending…' : 'Send rating'}
          </button>

          {ratingSubmitted && <p className="pd-msg pd-msg-ok">Thank you, your rating was submitted.</p>}
          {ratingError && <p className="pd-msg pd-msg-err">{ratingError}</p>}
        </div>

        {/* ===== منتجات مشابهة ===== */}
        <div className="pd-section pd-related">
          <h2 className="pd-section-title">You may also like</h2>

          {relatedProducts.length > 0 ? (
            <Row className="g-4" id="product-list">
              {relatedProducts.map((item, index) => (
                <SocksCard
                  key={item._id}
                  id={item._id}
                  image={item.image}
                  name={item.name}
                  newPrice={item.newPrice}
                  deletedPrice={item.deletedPrice}
                  stock={item.stock}
                  index={index}
                />
              ))}
            </Row>
          ) : (
            <p className="pd-muted">No related products yet.</p>
          )}
        </div>
      </Container>
    </section>
  );
}