// WomenSocks.js
import React, { useMemo, useState } from 'react';
import { Container, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import SocksCard from '../components/SocksCard';
import { Reveal } from '../components/MotionKit';
import './Css/WomenSocks.css';

// Static data (temporary until it's connected to the API)
const WOMEN_SOCKS = [
    { id: 'ws-81', name: 'Set of 12 Long Socks - Code 81', deletedPrice: 90, currentPrice: 70 },
    { id: 'ws-82', name: 'Set of 8 Short Socks - Code 82', deletedPrice: 85, currentPrice: 65 },
    { id: 'ws-83', name: 'Set of 5 Sport Socks - Code 83', deletedPrice: 100, currentPrice: 85 },
];

const SORT_OPTIONS = [
    { value: 'default', label: 'Default' },
    { value: 'priceLowToHigh', label: 'Price: Low to High' },
    { value: 'priceHighToLow', label: 'Price: High to Low' },
];

export default function WomenSocks() {
    const [sort, setSort] = useState('default');

    const sortedSocks = useMemo(() => {
        const list = [...WOMEN_SOCKS];
        if (sort === 'priceLowToHigh') list.sort((a, b) => a.currentPrice - b.currentPrice);
        if (sort === 'priceHighToLow') list.sort((a, b) => b.currentPrice - a.currentPrice);
        return list;
    }, [sort]);

    return (
        <section className="women-socks-page">
            {/* ===== Page header ===== */}
            <Container fluid className="px-3 px-md-4">
                <div className="ws-hero">
                    <div className="ws-blob ws-blob-1" />
                    <div className="ws-blob ws-blob-2" />

                    <div className="ws-hero-inner">
                        <motion.span
                            className="ws-badge"
                            initial={{ opacity: 0, y: -16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ type: 'spring', stiffness: 120, damping: 12 }}
                        >
                            🎀 Pretty, soft & cozy
                        </motion.span>

                        <motion.h1
                            className="ws-title"
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ type: 'spring', stiffness: 130, damping: 12, delay: 0.15 }}
                        >
                            <span className="gradient-text">Women's Socks</span>
                        </motion.h1>

                        <motion.p
                            className="ws-subtitle"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.5 }}
                        >
                            Colorful sets for every mood, every outfit and every day.
                        </motion.p>
                    </div>

                    <span className="ws-float s1" aria-hidden="true">🧦</span>
                    <span className="ws-float s2" aria-hidden="true">💖</span>
                    <span className="ws-float s3" aria-hidden="true">✨</span>
                </div>
            </Container>

            {/* ===== Toolbar ===== */}
            <Container fluid className="px-3 px-md-4">
                <div className="ws-toolbar">
                    <p className="ws-count">
                        <strong>{sortedSocks.length}</strong>{' '}
                        {sortedSocks.length === 1 ? 'product' : 'products'}
                    </p>

                    <div className="ws-sort">
                        <label htmlFor="sort" className="ws-sort-label">Sort by</label>
                        <select
                            id="sort"
                            className="form-select ws-select"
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
                {sortedSocks.length === 0 ? (
                    <div className="state-box state-empty ws-state">
                        <span className="ws-state-emoji" aria-hidden="true">🧦</span>
                        <p>No products available right now.</p>
                        <Link to="/category/all" className="ws-btn">Browse all products</Link>
                    </div>
                ) : (
                    <Reveal>
                        <Row className="text-center g-4" id="product-list">
                            {sortedSocks.map((sock) => (
                                <SocksCard
                                    key={sock.id}
                                    id={sock.id}
                                    name={sock.name}
                                    deletedPrice={sock.deletedPrice}
                                    currentPrice={sock.currentPrice}
                                />
                            ))}
                        </Row>
                    </Reveal>
                )}
            </Container>
        </section>
    );
}