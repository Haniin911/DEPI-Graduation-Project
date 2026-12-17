// HomePage.js
import React, { useState, useEffect } from 'react';
import './Css/HomePage.css';
import { Container, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import SocksCard from '../components/SocksCard';
import axios from 'axios';
import { API_URL, getImageUrl } from '../config';
import { Reveal, StaggerGrid, StaggerItem, PopCard } from '../components/MotionKit';
import HeroSocks from '../components/HeroSocks';

// Category IDs (change them here only if they change in the backend)
const MEN_CATEGORY = 1;
const WOMEN_CATEGORY = 3;

const socks = [
  { id: 1, title: "Women's Ankle Socks", imgSrc: '/images/Ankel.jpeg', to: '/category/3' },
  { id: 2, title: "Men's Long Socks", imgSrc: '/images/Men.jpeg', to: '/category/1' },
  { id: 3, title: "Kids' Socks", imgSrc: '/images/children.jpeg', to: '/category/10' },
  { id: 4, title: "Women's Long Socks", imgSrc: '/images/tallwomen.jpeg', to: '/category/4' },
  { id: 5, title: 'Offers', imgSrc: '/images/offers.jpeg', to: '/Offers' },
];

// عنوان الـ Hero: الكلمات بتطلع واحدة ورا التانية
const HERO_WORDS = ['Socks', 'that', 'make', 'every', 'step', 'fun'];
const GRADIENT_FROM = 4; // من الكلمة رقم 4 وطالع بتدرج الألوان

const MARQUEE_ITEMS = ['Comfy', 'Colorful', 'Cozy', 'Playful', 'Soft', 'Fun'];

// Supports both a plain array response and one wrapped in products/data
const extractList = (data) =>
  Array.isArray(data) ? data : data?.products || data?.data || [];

const HomePage = () => {
  const [menProducts, setMenProducts] = useState([]);
  const [womenProducts, setWomenProducts] = useState([]);
  const [menError, setMenError] = useState(null);
  const [womenError, setWomenError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      setLoading(true);

      // allSettled: if one section fails, the other still shows
      const [men, women] = await Promise.allSettled([
        axios.get(`${API_URL}/products/category/${MEN_CATEGORY}`, { signal: controller.signal }),
        axios.get(`${API_URL}/products/category/${WOMEN_CATEGORY}`, { signal: controller.signal }),
      ]);

      if (controller.signal.aborted) return;

      if (men.status === 'fulfilled') {
        setMenProducts(extractList(men.value.data));
        setMenError(null);
      } else {
        console.error('Error fetching men products:', men.reason);
        setMenError("Something went wrong while loading men's products.");
      }

      if (women.status === 'fulfilled') {
        setWomenProducts(extractList(women.value.data));
        setWomenError(null);
      } else {
        console.error('Error fetching women products:', women.reason);
        setWomenError("Something went wrong while loading women's products.");
      }

      setLoading(false);
    };

    fetchProducts();
    return () => controller.abort();
  }, []);

  const renderProducts = (list) =>
    list.map((sock) => (
      <SocksCard
        key={sock._id}
        id={sock._id}
        image={getImageUrl(sock.image)}
        name={sock.name}
        deletedPrice={sock.deletedPrice}
        currentPrice={sock.price}
      />
    ));

  return (
    <section className="home-page">
      {/* ===== Hero ===== */}
      <Container fluid className="px-3 px-md-4">
        <div className="hero">
          <div className="hero-blob hero-blob-1" />
          <div className="hero-blob hero-blob-2" />
          <div className="hero-blob hero-blob-3" />
          <HeroSocks />

          <div className="hero-inner">
            <div className="hero-text">
              <motion.span
                className="hero-badge"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 120, damping: 12 }}
              >
                ✨ New colorful collection
              </motion.span>

              <h1 className="hero-title">
                {HERO_WORDS.map((word, i) => (
                  <motion.span
                    key={word}
                    className={`hero-word ${i >= GRADIENT_FROM ? 'grad' : ''}`}
                    initial={{ opacity: 0, y: 40, rotate: 6 }}
                    animate={{ opacity: 1, y: 0, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 130, damping: 12, delay: 0.2 + i * 0.12 }}
                  >
                    {word}
                  </motion.span>
                ))}
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 }}
              >
                Our signature socks are made from high-quality materials that deliver maximum comfort and durability.
              </motion.p>

              <motion.div
                className="Links"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.15 }}
              >
                <Link className="btn-custom" to="/category/3">Women's Socks</Link>
                <Link className="btn-custom" to="/category/1">Men's Socks</Link>
              </motion.div>
            </div>

            <div className="hero-visual">
              <motion.div
                className="hero-photo hero-photo-1"
                initial={{ opacity: 0, rotate: -20, y: 0 }}
                animate={{ opacity: 1, rotate: -6, y: [0, -14, 0] }}
                transition={{
                  opacity: { duration: 0.6 },
                  rotate: { type: 'spring', stiffness: 80, damping: 10, delay: 0.3 },
                  y: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
                }}
                whileHover={{ scale: 1.06, rotate: 0, zIndex: 5 }}
              >
                <img src="/images/SosksRight.jpeg" alt="Colorful socks collection" />
              </motion.div>

              <motion.div
                className="hero-photo hero-photo-2"
                initial={{ opacity: 0, rotate: 20, y: 0 }}
                animate={{ opacity: 1, rotate: 5, y: [0, 14, 0] }}
                transition={{
                  opacity: { duration: 0.6, delay: 0.2 },
                  rotate: { type: 'spring', stiffness: 80, damping: 10, delay: 0.5 },
                  y: { duration: 5, repeat: Infinity, ease: 'easeInOut' },
                }}
                whileHover={{ scale: 1.06, rotate: 0, zIndex: 5 }}
              >
                <img src="/images/SocksLeft.jpeg" alt="Everyday socks collection" />
              </motion.div>
            </div>
          </div>
        </div>
      </Container>

      {/* ===== Marquee ===== */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((t, i) => (
            <span key={i}>{t} ✦</span>
          ))}
        </div>
      </div>

      {/* ===== Categories ===== */}
      <Container className="mt-5">
        <StaggerGrid className="row">
          {socks.map((item) => (
            <StaggerItem key={item.id} className="col-md-3 mb-4 text-center">
              <PopCard>
                <div className="circle-image">
                  <img src={item.imgSrc} alt={item.title} />
                </div>
              </PopCard>
              <h5>{item.title}</h5>
              <Link to={item.to} className="More">
                More →
              </Link>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </Container>

      {/* ===== Men ===== */}
      <Container fluid className="mt-3">
        <Reveal>
          <h1 className="head">
            <span className="highlight">Men's</span>
            <Link className="more-btn" to="/category/2">
              View more
            </Link>
          </h1>
        </Reveal>
        {loading && <p className="text-center">Loading...</p>}
        {menError && <p className="error-message">{menError}</p>}
        <Reveal>
          <Row id="men-product-list">{renderProducts(menProducts)}</Row>
        </Reveal>
      </Container>

      {/* ===== Women ===== */}
      <Container fluid className="mt-3">
        <Reveal>
          <h1 className="head">
            <span className="highlight">Women's</span>
            <Link className="more-btn" to="/category/3">
              View more
            </Link>
          </h1>
        </Reveal>
        {womenError && <p className="error-message">{womenError}</p>}
        <Reveal>
          <Row id="women-product-list">{renderProducts(womenProducts)}</Row>
        </Reveal>
      </Container>
    </section>
  );
};

export default HomePage;