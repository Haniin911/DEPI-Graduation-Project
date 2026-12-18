// ProductDetails.js
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Row, Col } from 'react-bootstrap';
import {
    FaStar,
    FaMedal,
    FaTruck,
    FaExchangeAlt,
    FaShoppingCart,
    FaCheck,
    FaArrowLeft,
} from 'react-icons/fa';
import { motion } from 'framer-motion';
import { useDispatch } from 'react-redux';
import axios from 'axios';
import SocksCard from '../components/SocksCard';
import { Reveal } from '../components/MotionKit';
import { addProduct } from '../Rtk/Slices/CartSlice';
import { API_URL, getImageUrl } from '../config';
import './Css/ProductDetails.css';

const extractList = (data) =>
    Array.isArray(data) ? data : data?.products || data?.data || [];

const FEATURES = [
    { icon: <FaMedal />, label: 'High quality', tone: 'pink' },
    { icon: <FaTruck />, label: 'Fast shipping', tone: 'blue' },
    { icon: <FaExchangeAlt />, label: 'Easy exchange', tone: 'mint' },
];

export default function ProductDetails() {
    const dispatch = useDispatch();
    const { id } = useParams();

    const [product, setProduct] = useState(null);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [added, setAdded] = useState(false);
    const addedTimer = useRef(null);

    const [customerRating, setCustomerRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [submittingRating, setSubmittingRating] = useState(false);
    const [ratingSubmitted, setRatingSubmitted] = useState(false);
    const [ratingError, setRatingError] = useState('');

    const fetchProduct = useCallback(
        async (signal) => {
            const { data } = await axios.get(`${API_URL}/products/${id}`, { signal });
            return data;
        },
        [id]
    );

    // Fetch the product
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

    // Fetch related products (a failure here never blocks the page)
    const category = product?.category;
    useEffect(() => {
        if (category === undefined || category === null || category === '') return;
        const controller = new AbortController();

        const loadRelated = async () => {
            try {
                const { data } = await axios.get(
                    `${API_URL}/products/category/${category}`,
                    { signal: controller.signal }
                );
                // Exclude the current product from the related list
                setRelatedProducts(extractList(data).filter((p) => p._id !== id));
            } catch (err) {
                if (axios.isCancel(err)) return;
                console.error('Error fetching related products:', err);
                setRelatedProducts([]);
            }
        };

        loadRelated();
        return () => controller.abort();
    }, [category, id]);

    // Clear the "Added" timer on unmount
    useEffect(() => () => clearTimeout(addedTimer.current), []);

    const outOfStock = product ? Number(product.stock) === 0 : false;

    const handleAddToCart = () => {
        if (!product || outOfStock) return;
        dispatch(
            addProduct({
                id: product._id,
                name: product.name,
                // the cart keeps its own "price" key; the value comes from newPrice
                price: product.newPrice,
                image: product.image,
            })
        );
        setAdded(true);
        clearTimeout(addedTimer.current);
        addedTimer.current = setTimeout(() => setAdded(false), 1800);
    };

    const submitRating = async () => {
        if (!customerRating || !product || submittingRating) return;

        try {
            setSubmittingRating(true);
            setRatingError('');
            const token = localStorage.getItem('token');
            await axios.post(
                `${API_URL}/reviews`,
                { product: product._id, rating: customerRating },
                { headers: token ? { Authorization: `Bearer ${token}` } : undefined }
            );
            setProduct(await fetchProduct());
            setRatingSubmitted(true);
        } catch (err) {
            console.error('Error submitting rating:', err.response?.data || err);
            setRatingSubmitted(false);
            setRatingError(err.response?.data?.error || 'Could not submit your rating. Please try again.');
        } finally {
            setSubmittingRating(false);
        }
    };

    /* ===== Loading / error / not found ===== */
    if (loading) {
        return (
            <Container className="pd-page">
                <div className="pd-state" role="status">
                    <span className="pd-state-emoji" aria-hidden="true">🧦</span>
                    <p>Loading product...</p>
                </div>
            </Container>
        );
    }

    if (error) {
        return (
            <Container className="pd-page">
                <div className="pd-state state-box state-error" role="alert">
                    <span className="pd-state-emoji" aria-hidden="true">😬</span>
                    <p>{error}</p>
                    <Link to="/" className="pd-btn">Back to home</Link>
                </div>
            </Container>
        );
    }

    if (!product) {
        return (
            <Container className="pd-page">
                <div className="pd-state state-box state-empty">
                    <span className="pd-state-emoji" aria-hidden="true">🔍</span>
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
        <section className="pd-page">
            <Container fluid className="px-3 px-md-4">
                <Link to="/category/all" className="pd-back">
                    <FaArrowLeft /> Back to shopping
                </Link>

                {/* ===== Main: image + info ===== */}
                <Row className="g-4 align-items-center pd-main">
                    <Col xs={12} md={6}>
                        <motion.div
                            className="pd-image-card"
                            initial={{ opacity: 0, scale: 0.9, rotate: -3 }}
                            animate={{ opacity: 1, scale: 1, rotate: 0 }}
                            transition={{ type: 'spring', stiffness: 90, damping: 12 }}
                        >
                            <div className="pd-blob pd-blob-1" />
                            <div className="pd-blob pd-blob-2" />
                            {discount > 0 && <span className="pd-discount">-{discount}%</span>}
                            <img src={getImageUrl(product.image)} alt={product.name} />
                        </motion.div>
                    </Col>

                    <Col xs={12} md={6}>
                        <Reveal>
                            <div className="pd-info">
                                <h1 className="pd-name">{product.name}</h1>

                                <div className="pd-rating" aria-label={`Rated ${rating} out of 5`}>
                                    {Array.from({ length: 5 }, (_, index) => (
                                        <FaStar
                                            key={index}
                                            className={index < Math.round(rating) ? 'star on' : 'star'}
                                        />
                                    ))}
                                    {rating > 0 && <span className="pd-rating-num">{rating.toFixed(1)}</span>}
                                </div>

                                <p className="pd-price">
                                    <span className="pd-price-now">EGP {product.newPrice}</span>
                                    {oldPrice > 0 && (
                                        <del className="pd-price-old">EGP {product.deletedPrice}</del>
                                    )}
                                </p>

                                <button
                                    type="button"
                                    className={`pd-cart-btn ${added ? 'added' : ''}`}
                                    onClick={handleAddToCart}
                                    disabled={outOfStock}
                                >
                                    {outOfStock ? (
                                        'Out of stock'
                                    ) : added ? (
                                        <><FaCheck /> Added to cart!</>
                                    ) : (
                                        <><FaShoppingCart /> Add to cart</>
                                    )}
                                </button>

                                <Row className="g-3 mt-2">
                                    {FEATURES.map(({ icon, label, tone }) => (
                                        <Col xs={4} key={label}>
                                            <div className={`pd-feature ${tone}`}>
                                                <span className="pd-feature-icon">{icon}</span>
                                                <h3>{label}</h3>
                                            </div>
                                        </Col>
                                    ))}
                                </Row>
                            </div>
                        </Reveal>
                    </Col>
                </Row>

                {/* ===== Description ===== */}
                <Reveal>
                    <div className="pd-section">
                        <h2 className="pd-section-title"><span>Description</span></h2>
                        <p className="pd-description">
                            {product.description || 'No description available for this product yet.'}
                        </p>
                    </div>
                </Reveal>

                {/* ===== Rate the product ===== */}
                <Reveal>
                    <div className="pd-section">
                        <h2 className="pd-section-title"><span>Rate this product!</span></h2>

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
                            {submittingRating ? 'Sending...' : 'Send rating'}
                        </button>

                        {ratingSubmitted && (
                            <p className="pd-msg pd-msg-ok">Thank you! Your rating was submitted successfully. 🎉</p>
                        )}
                        {ratingError && <p className="pd-msg pd-msg-err">{ratingError}</p>}
                    </div>
                </Reveal>

                {/* ===== Related products ===== */}
                <Reveal>
                    <div className="pd-section pd-related">
                        <h2 className="pd-section-title"><span>You may also like</span></h2>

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
                </Reveal>
            </Container>
        </section>
    );
}