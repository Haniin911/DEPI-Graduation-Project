// MenShoe.js
import React, { useEffect, useMemo, useState } from 'react';
import { Container, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import './Css/MenShoe.css';
import ShoeCard from '../components/ShoeCard';
import axios from 'axios';
import { API_URL, getImageUrl } from '../config';
import { Reveal } from '../components/MotionKit';

const MEN_SHOE_CATEGORY = 15;

const SORT_OPTIONS = [
    { value: 'default', label: 'Default' },
    { value: 'priceLowToHigh', label: 'Price: Low to High' },
    { value: 'priceHighToLow', label: 'Price: High to Low' },
];

const extractList = (data) =>
    Array.isArray(data) ? data : data?.products || data?.data || [];

export default function MenShoe() {
    const [shoes, setShoes] = useState([]);
    const [sort, setSort] = useState('default');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [reloadKey, setReloadKey] = useState(0); // bump to retry after an error

    useEffect(() => {
        const controller = new AbortController();

        const fetchShoes = async () => {
            try {
                setLoading(true);
                setError('');
                const { data } = await axios.get(
                    `${API_URL}/products/category/${MEN_SHOE_CATEGORY}`,
                    { signal: controller.signal }
                );
                setShoes(extractList(data));
            } catch (err) {
                if (axios.isCancel(err)) return;
                console.error('Error fetching shoes:', err);
                setError('Something went wrong while loading the products. Please try again.');
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        };

        fetchShoes();
        return () => controller.abort();
    }, [reloadKey]);

    const sortedShoes = useMemo(() => {
        const list = [...shoes];
        if (sort === 'priceLowToHigh') list.sort((a, b) => a.price - b.price);
        if (sort === 'priceHighToLow') list.sort((a, b) => b.price - a.price);
        return list;
    }, [shoes, sort]);

    const showEmpty = !loading && !error && sortedShoes.length === 0;

    return (
        <section className="men-shoe-page">
            {/* ===== Page header ===== */}
            <Container fluid className="px-3 px-md-4">
                <div className="shoe-hero">
                    <div className="shoe-blob shoe-blob-1" />
                    <div className="shoe-blob shoe-blob-2" />

                    <div className="shoe-hero-inner">
                        <motion.span
                            className="shoe-badge"
                            initial={{ opacity: 0, y: -16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ type: 'spring', stiffness: 120, damping: 12 }}
                        >
                            👟 Step up your style
                        </motion.span>

                        <motion.h1
                            className="shoe-title"
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ type: 'spring', stiffness: 130, damping: 12, delay: 0.15 }}
                        >
                            <span className="gradient-text">Men's Shoes</span>
                        </motion.h1>

                        <motion.p
                            className="shoe-subtitle"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.5 }}
                        >
                            Comfy, colorful and ready for every adventure.
                        </motion.p>
                    </div>

                    <span className="shoe-float s1" aria-hidden="true">👟</span>
                    <span className="shoe-float s2" aria-hidden="true">✨</span>
                    <span className="shoe-float s3" aria-hidden="true">🧦</span>
                </div>
            </Container>

            {/* ===== Toolbar ===== */}
            <Container fluid className="px-3 px-md-4">
                <div className="shoe-toolbar">
                    <p className="shoe-count">
                        {loading || error ? '\u00A0' : (
                            <>
                                <strong>{sortedShoes.length}</strong>{' '}
                                {sortedShoes.length === 1 ? 'product' : 'products'}
                            </>
                        )}
                    </p>

                    <div className="shoe-sort">
                        <label htmlFor="sort" className="shoe-sort-label">Sort by</label>
                        <select
                            id="sort"
                            className="form-select shoe-select"
                            value={sort}
                            onChange={(e) => setSort(e.target.value)}
                        >
                            {SORT_OPTIONS.map(({ value, label }) => (
                                <option key={value} value={value}>{label}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </Container>

            {/* ===== Products ===== */}
            <Container className="h-100 pb-5">
                {loading && (
                    <Row className="g-4" aria-busy="true" aria-label="Loading products">
                        {Array.from({ length: 8 }, (_, i) => (
                            <div key={i} className="col-6 col-md-4 col-lg-3">
                                <div className="shoe-skeleton">
                                    <div className="shoe-skeleton-img" />
                                    <div className="shoe-skeleton-line" />
                                    <div className="shoe-skeleton-line short" />
                                </div>
                            </div>
                        ))}
                    </Row>
                )}

                {error && (
                    <div className="state-box state-error shoe-state" role="alert">
                        <span className="shoe-state-emoji" aria-hidden="true">😬</span>
                        <p>{error}</p>
                        <button type="button" className="btn-custom" onClick={() => setReloadKey((k) => k + 1)}>
                            Try again
                        </button>
                    </div>
                )}

                {showEmpty && (
                    <div className="state-box state-empty shoe-state">
                        <span className="shoe-state-emoji" aria-hidden="true">🧦</span>
                        <p>No products available right now.</p>
                        <Link to="/category/all" className="btn-custom">Browse all products</Link>
                    </div>
                )}

                {!loading && !error && sortedShoes.length > 0 && (
                    <Reveal>
                        <Row className="text-center g-4">
                            {sortedShoes.map((shoe) => (
                                <ShoeCard
                                    key={shoe._id}
                                    id={shoe._id}
                                    image={getImageUrl(shoe.image)}
                                    name={shoe.name}
                                    deletedPrice={shoe.deletedPrice}
                                    currentPrice={shoe.price}
                                />
                            ))}
                        </Row>
                    </Reveal>
                )}
            </Container>
        </section>
    );
}