// ChildSocks.js
import React, { useEffect, useMemo, useState } from 'react';
import { Container, Row } from 'react-bootstrap';
import { motion } from 'framer-motion';
import axios from 'axios';
import { API_URL } from '../config';
import SocksCard from '../components/SocksCard';
import './Css/Socks.css';

// The Product model stores category as a Number.
// Kids categories (same ids as CategoryPage): boys/girls, 2-4, 5-8 and 9-12 years.
const CHILD_CATEGORIES = [9, 10, 11, 12, 13, 14];

// Supports both a plain array response and one wrapped in products/data
const extractList = (data) =>
    Array.isArray(data) ? data : data?.products || data?.data || [];

const ChildSocks = () => {
    const [products, setProducts] = useState([]);
    const [sort, setSort] = useState('default');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [attempt, setAttempt] = useState(0); // bump to retry

    useEffect(() => {
        const controller = new AbortController();

        const fetchProducts = async () => {
            try {
                setLoading(true);
                setError('');
                const { data } = await axios.get(`${API_URL}/products`, {
                    signal: controller.signal,
                });
                setProducts(
                    extractList(data).filter((p) => CHILD_CATEGORIES.includes(Number(p.category)))
                );
            } catch (err) {
                if (axios.isCancel(err)) return;
                console.error('Error fetching products:', err);
                setError('Something went wrong while loading the products.');
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        };

        fetchProducts();
        return () => controller.abort();
    }, [attempt]);

    const sortedProducts = useMemo(() => {
        const list = [...products];
        if (sort === 'priceLowToHigh') list.sort((a, b) => a.newPrice - b.newPrice);
        if (sort === 'priceHighToLow') list.sort((a, b) => b.newPrice - a.newPrice);
        return list;
    }, [products, sort]);

    return (
        <Container className="socks-page my-5">
            <motion.header
                className="socks-head"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 110, damping: 14 }}
            >
                <h1 className="socks-title">
                    <span className="gradient-text">Child Socks</span>
                </h1>
                <p className="socks-subtext">Soft, colourful and made for little feet 🧦</p>
            </motion.header>

            <div className="socks-toolbar">
                {!loading && !error && (
                    <span className="socks-count">
                        {sortedProducts.length} {sortedProducts.length === 1 ? 'product' : 'products'}
                    </span>
                )}

                <div className="socks-sort">
                    <label htmlFor="sort" className="socks-sort-label">Sort by</label>
                    <select
                        id="sort"
                        className="socks-sort-select"
                        value={sort}
                        onChange={(e) => setSort(e.target.value)}
                    >
                        <option value="default">Default</option>
                        <option value="priceLowToHigh">Price: low to high</option>
                        <option value="priceHighToLow">Price: high to low</option>
                    </select>
                </div>
            </div>

            {loading && (
                <div className="socks-status" role="status">
                    <span className="socks-spinner" aria-hidden="true" />
                    Loading products…
                </div>
            )}

            {error && (
                <div className="socks-error">
                    <p>{error}</p>
                    <button type="button" onClick={() => setAttempt((n) => n + 1)}>
                        Try again
                    </button>
                </div>
            )}

            {!loading && !error && sortedProducts.length === 0 && (
                <p className="socks-empty">No products here yet. Check back soon!</p>
            )}

            <Row className="g-4" id="product-list">
                {sortedProducts.map((sock, index) => (
                    <SocksCard
                        key={sock._id}
                        id={sock._id}
                        name={sock.name}
                        image={sock.image}
                        newPrice={sock.newPrice}
                        deletedPrice={sock.deletedPrice}
                        stock={sock.stock}
                        index={index}
                    />
                ))}
            </Row>
        </Container>
    );
};

export default ChildSocks;