// ProductDetails.js
import React, { useCallback, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Row, Col, Button, Spinner, Alert } from 'react-bootstrap';
import { FaStar } from 'react-icons/fa';
import { useDispatch } from 'react-redux';
import axios from 'axios';
import ShoeCard from '../components/ShoeCard';
import { addProduct } from '../Rtk/Slices/CartSlice';
import { API_URL, getImageUrl } from '../config';
import './Css/ProductDetails.css';

const STAR_ACTIVE = '#ffc107';
const STAR_INACTIVE = '#e4e5e9';

const extractList = (data) =>
    Array.isArray(data) ? data : data?.products || data?.data || [];

export default function ProductDetails() {
    const dispatch = useDispatch();
    const { id } = useParams();

    const [product, setProduct] = useState(null);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [customerRating, setCustomerRating] = useState(0);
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

    // جلب المنتج
    useEffect(() => {
        const controller = new AbortController();

        const load = async () => {
            try {
                setLoading(true);
                setError('');
                setProduct(null);
                setRelatedProducts([]);
                setCustomerRating(0);
                setRatingSubmitted(false);
                setRatingError('');
                setProduct(await fetchProduct(controller.signal));
            } catch (err) {
                if (axios.isCancel(err)) return;
                console.error('Error fetching product:', err);
                setError('حدث خطأ أثناء تحميل تفاصيل المنتج.');
            } finally {
                setLoading(false);
            }
        };

        load();
        return () => controller.abort();
    }, [fetchProduct]);

    // جلب المنتجات المشابهة (من غير ما يوقف الصفحة لو فشل)
    const category = product?.category;
    useEffect(() => {
        if (!category) return;
        const controller = new AbortController();

        const loadRelated = async () => {
            try {
                const { data } = await axios.get(
                    `${API_URL}/products/category/${category}`,
                    { signal: controller.signal }
                );
                // استبعاد المنتج الحالي من المشابهة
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

    const handleAddToCart = () => {
        if (!product) return;
        dispatch(
            addProduct({
                id: product._id,
                name: product.name,
                price: product.price,
                image: product.image,
            })
        );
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
            setRatingError(err.response?.data?.error || 'تعذر إرسال التقييم. حاول مرة أخرى.');
        } finally {
            setSubmittingRating(false);
        }
    };

    if (loading) {
        return (
            <Container className="mt-5 text-center">
                <Spinner animation="border" role="status">
                    <span className="visually-hidden">جاري التحميل...</span>
                </Spinner>
            </Container>
        );
    }

    if (error) {
        return (
            <Container className="mt-5">
                <Alert variant="danger">{error}</Alert>
                <Link to="/" className="btn btn-primary">الرجوع للرئيسية</Link>
            </Container>
        );
    }

    if (!product) {
        return (
            <Container className="mt-5">
                <Alert variant="warning">المنتج غير موجود.</Alert>
                <Link to="/" className="btn btn-primary">الرجوع للرئيسية</Link>
            </Container>
        );
    }

    return (
        <Container fluid className="mt-3 det">
            <Row className="text-center desc h-100 g-2">
                <Col xs={12} md={6}>
                    <div className="img-container">
                        <img
                            src={getImageUrl(product.image)}
                            alt={product.name}
                            className="img-fluid"
                        />
                    </div>
                </Col>

                <Col xs={12} md={6} className="detail">
                    <h1 className="mb-5">{product.name}</h1>
                    <p style={{ fontSize: 30 }} className="mb-3">
                        {product.price} جنيها{' '}
                        {product.deletedPrice && <del>{product.deletedPrice} جنيها</del>}
                    </p>

                    <Row className="text-center cart">
                        <Col>
                            <Button className="car-btn w-100" onClick={handleAddToCart}>
                                اضافة لعربة التسوق
                            </Button>
                        </Col>
                    </Row>

                    <div className="m-2">
                        {Array.from({ length: 5 }, (_, index) => (
                            <FaStar
                                key={index}
                                color={index < Math.round(product.rating || 0) ? STAR_ACTIVE : STAR_INACTIVE}
                            />
                        ))}
                    </div>

                    <Row className="text-center d-flex justify-content-center align-items-center g-3">
                        <Col xs={6} md={4}>
                            <div className="card-detail">
                                <i className="fa-solid fa-medal" />
                                <h3>جودة عالية</h3>
                            </div>
                        </Col>
                        <Col xs={6} md={4}>
                            <div className="card-detail">
                                <i className="fa-solid fa-truck-fast" />
                                <h3>شحن سريع</h3>
                            </div>
                        </Col>
                        <Col xs={6} md={4}>
                            <div className="card-detail">
                                <i className="fa-solid fa-share-from-square" />
                                <h3>استبدال سهل</h3>
                            </div>
                        </Col>
                    </Row>
                </Col>
            </Row>

            <div className="description text-end mt-4">
                <h2>الوصف</h2>
                <hr />
                <p>{product.description}</p>
            </div>

            <div className="customer-review text-end mt-4">
                <h2>تقييمك للمنتج!</h2>
                <hr />
                <div className="rate">
                    {Array.from({ length: 5 }, (_, index) => (
                        <FaStar
                            key={index}
                            color={index < customerRating ? STAR_ACTIVE : STAR_INACTIVE}
                            onClick={() => setCustomerRating(index + 1)}
                            style={{ cursor: 'pointer' }}
                        />
                    ))}
                </div>
                <Button
                    className="mt-3"
                    onClick={submitRating}
                    disabled={!customerRating || submittingRating}
                >
                    {submittingRating ? 'جاري الإرسال...' : 'ارسال التقييم'}
                </Button>
                {ratingSubmitted && <p className="mt-2 text-success">تم إرسال تقييمك بنجاح!</p>}
                {ratingError && <p className="text-danger mt-2">{ratingError}</p>}
            </div>

            <div className="related text-end mt-4">
                <h2>العناصر المشابهة</h2>
                <hr />
                {relatedProducts.length > 0 ? (
                    <Row className="g-4" id="product-list">
                        {relatedProducts.map((item) => (
                            <ShoeCard
                                key={item._id}
                                id={item._id}
                                image={getImageUrl(item.image)}
                                name={item.name}
                                deletedPrice={item.deletedPrice}
                                currentPrice={item.price}
                            />
                        ))}
                    </Row>
                ) : (
                    <p>لا توجد عناصر مشابهة.</p>
                )}
            </div>
        </Container>
    );
}