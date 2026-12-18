// CategoryPage.js
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Container, Row } from 'react-bootstrap';
import { motion } from 'framer-motion';
import axios from 'axios';
import SocksCard from '../components/SocksCard';
import { Reveal } from '../components/MotionKit';
import { API_URL } from '../config';
import './Css/CategoryPage.css';

// Category names (same ids used in the Header menus)
const CATEGORY_NAMES = {
  1: "Men's Long Socks",
  2: "Men's Ankle Socks",
  3: "Women's Ankle Socks",
  4: "Women's Long Socks",
  5: "Men's Half Socks",
  6: "Men's No-Show Socks",
  7: "Women's No-Show Socks",
  8: "Women's Half Socks",
  9: 'Boys (2 to 4 years)',
  10: 'Girls (2 to 4 years)',
  11: 'Girls (5 to 8 years)',
  12: 'Boys (5 to 8 years)',
  13: 'Boys (9 to 12 years)',
  14: 'Girls (9 to 12 years)',
};

const SORT_OPTIONS = [
  { value: 'default', label: 'Default' },
  { value: 'priceLowToHigh', label: 'Price: Low to High' },
  { value: 'priceHighToLow', label: 'Price: High to Low' },
];

const extractList = (data) =>
  Array.isArray(data) ? data : data?.products || data?.data || [];

const CategoryPage = () => {
  const { categoryNumber } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortOption, setSortOption] = useState('default');
  const [reloadKey, setReloadKey] = useState(0); // bump to retry after an error

  const isAll = categoryNumber === 'all';
  const categoryName = isAll ? 'All Products' : CATEGORY_NAMES[categoryNumber] || 'Category';

  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        setSortOption('default');

        // One request only (the category endpoint returns the products list)
        const url = isAll
          ? `${API_URL}/products`
          : `${API_URL}/products/category/${categoryNumber}`;
        const { data } = await axios.get(url, { signal: controller.signal });
        setProducts(extractList(data));
      } catch (err) {
        if (axios.isCancel(err)) return;
        console.error('Error fetching category and products:', err);
        setError('Something went wrong while loading the products. Please try again.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchProducts();
    return () => controller.abort();
  }, [categoryNumber, isAll, reloadKey]);

  // Sorting is computed straight from products, no extra state
  // (the price field in the Product model is newPrice)
  const sortedProducts = useMemo(() => {
    const arr = [...products];
    if (sortOption === 'priceLowToHigh') arr.sort((a, b) => a.newPrice - b.newPrice);
    if (sortOption === 'priceHighToLow') arr.sort((a, b) => b.newPrice - a.newPrice);
    return arr;
  }, [products, sortOption]);

  const showEmpty = !loading && !error && sortedProducts.length === 0;

  return (
    <section className="category-page">
      {/* ===== Page header ===== */}
      <Container fluid className="px-3 px-md-4">
        <div className="cp-hero">
          <div className="cp-blob cp-blob-1" />
          <div className="cp-blob cp-blob-2" />

          <div className="cp-hero-inner">
            <motion.span
              className="cp-badge"
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 120, damping: 12 }}
            >
              {isAll ? '🛍️ Everything in one place' : '🧦 Shop by category'}
            </motion.span>

            <motion.h1
              key={categoryName}
              className="cp-title"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 130, damping: 12, delay: 0.15 }}
            >
              <span className="gradient-text">{categoryName}</span>
            </motion.h1>

            <motion.p
              className="cp-subtitle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              Find your perfect pair, soft, colorful and ready to go.
            </motion.p>
          </div>

          <span className="cp-float s1" aria-hidden="true">🧦</span>
          <span className="cp-float s2" aria-hidden="true">✨</span>
          <span className="cp-float s3" aria-hidden="true">💜</span>
        </div>
      </Container>

      {/* ===== Toolbar ===== */}
      <Container fluid className="px-3 px-md-4">
        <div className="cp-toolbar">
          <p className="cp-count">
            {loading || error ? '\u00A0' : (
              <>
                <strong>{sortedProducts.length}</strong>{' '}
                {sortedProducts.length === 1 ? 'product' : 'products'}
              </>
            )}
          </p>

          <div className="cp-sort">
            <label htmlFor="sort" className="cp-sort-label">Sort by</label>
            <select
              id="sort"
              className="cp-select"
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
            >
              {SORT_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
        </div>
      </Container>

      {/* ===== Products ===== */}
      <Container fluid className="px-3 px-md-4 pb-5">
        {loading && (
          <Row className="g-4" aria-busy="true" aria-label="Loading products">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="col-6 col-md-4 col-lg-3">
                <div className="cp-skeleton">
                  <div className="cp-skeleton-img" />
                  <div className="cp-skeleton-line" />
                  <div className="cp-skeleton-line short" />
                </div>
              </div>
            ))}
          </Row>
        )}

        {error && (
          <div className="cp-state state-box state-error" role="alert">
            <span className="cp-state-emoji" aria-hidden="true">😬</span>
            <p>{error}</p>
            <button type="button" className="cp-btn" onClick={() => setReloadKey((k) => k + 1)}>
              Try again
            </button>
          </div>
        )}

        {showEmpty && (
          <div className="cp-state state-box state-empty">
            <span className="cp-state-emoji" aria-hidden="true">🧦</span>
            <p>No products in this category yet.</p>
            <Link to="/category/all" className="cp-btn">Browse all products</Link>
          </div>
        )}

        {!loading && !error && sortedProducts.length > 0 && (
          <Reveal key={categoryNumber}>
            <Row id="product-list" className="g-4">
              {sortedProducts.map((sock, index) => (
                <SocksCard
                  key={sock._id}
                  id={sock._id}
                  image={sock.image}
                  name={sock.name}
                  newPrice={sock.newPrice}
                  deletedPrice={sock.deletedPrice}
                  stock={sock.stock}
                  index={index}
                />
              ))}
            </Row>
          </Reveal>
        )}
      </Container>
    </section>
  );
};

export default CategoryPage;