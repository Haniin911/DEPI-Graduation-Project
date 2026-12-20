import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container, Row } from 'react-bootstrap';
import axios from 'axios';
import SocksCard from 'components/common/SocksCard/SocksCard';
import { API_URL } from 'services/config';
import { useAppDispatch, useAppSelector } from 'app/hooks';
import { fetchCategories } from 'features/categories/categoriesSlice';
import { extractList } from 'utils/extractList';
import heroImg from 'assets/images/hero.webp';
import type { Product } from 'types/product';
import grassImg from 'assets/images/green-grass.webp';
import sneakersImg from 'assets/images/sneakers.webp';
import grayImg from 'assets/images/gray-socks.webp';
import cozyImg from 'assets/images/cozy-christmas.webp';
import './HomePage.css';

const TONES = ['pink', 'blue', 'yellow', 'mint', 'lilac'] as const;
const FEATURED_COUNT = 8;
const STRIP = [
  { img: grassImg, title: 'Light and breezy', alt: 'Woman sitting on the grass', tone: 'mint' },
  { img: sneakersImg, title: 'Made to move', alt: 'Athletic sneakers', tone: 'blue' },
  { img: grayImg, title: 'Everyday basics', alt: 'Pair of gray socks on a table', tone: 'yellow' },
] as const;

const HomePage = () => {
  const dispatch = useAppDispatch();
  const { items: categories, status } = useAppSelector((state) => state.categories);

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'idle') dispatch(fetchCategories());
  }, [status, dispatch]);

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const { data } = await axios.get<unknown>(`${API_URL}/products`, {
          signal: controller.signal,
        });
        setProducts(extractList<Product>(data).slice(0, FEATURED_COUNT));
      } catch (err) {
        if (axios.isCancel(err)) return;
        console.error('Error fetching products:', err);
        setError('Something went wrong while loading the products.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    load();
    return () => controller.abort();
  }, []);

  return (
    <section className="home-page">
      {/* ===== Hero ===== */}
      <Container>
        <div className="hp-hero soft-in">
          <div className="hp-hero-text">
            <p className="hp-eyebrow">New collection</p>
            <h1 className="hp-title">
              Socks that make every step <span>fun</span>
            </h1>
            <p className="hp-lead">
              Soft, durable and made for every day, in colors and patterns you’ll actually want to wear.
            </p>
            <Link className="hp-btn" to="/category/all">Shop now</Link>
          </div>

          <div className="hp-hero-photo">
            <img src={heroImg} alt="Patterned socks laid flat" />
          </div>
        </div>
      </Container>
      {/* ===== شريط الصور ===== */}
      <Container className="hp-section">
        <div className="hp-strip">
          {STRIP.map(({ img, title, alt, tone }) => (
            <Link key={title} to="/category/all" className={`hp-tile tone-${tone}`}>
              <img src={img} alt={alt} loading="lazy" />
              <span className="hp-tile-label">{title}</span>
            </Link>
          ))}
        </div>
      </Container>

      {/* ===== بانر موسمي ===== */}
      <Container className="hp-section">
        <Link to="/offers" className="hp-banner">
          <img src={cozyImg} alt="Cozy evening on the couch" loading="lazy" />
          <div className="hp-banner-text">
            <p className="hp-eyebrow">Cozy season</p>
            <h2>Warm feet, happy nights</h2>
            <span className="hp-link">See the offers →</span>
          </div>
        </Link>
      </Container>

      {/* ===== Categories (من الداتا بيز) ===== */}
      {categories.length > 0 && (
        <Container className="hp-section">
          <div className="hp-head">
            <h2>Shop by category</h2>
          </div>
          <div className="hp-cats">
            {categories.map((cat, i) => (
              <Link
                key={cat._id}
                to={`/category/${cat.categoryId}`}
                className={`hp-cat tone-${TONES[i % TONES.length]}`}
              >
                <span>{cat.name}</span>
                <span className="hp-cat-arrow" aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        </Container>
      )}

      {/* ===== New arrivals ===== */}
      <Container className="hp-section">
        <div className="hp-head">
          <h2>New arrivals</h2>
          <Link className="hp-link" to="/category/all">View all →</Link>
        </div>

        {loading && <p className="hp-note">Loading…</p>}
        {error && <p className="hp-note hp-error" role="alert">{error}</p>}

        {!loading && !error && (
          <Row className="g-4">
            {products.map((p, i) => (
              <SocksCard
                key={p._id}
                id={p._id}
                image={p.image}
                name={p.name}
                newPrice={p.newPrice}
                deletedPrice={p.deletedPrice}
                stock={p.stock}
                index={i}
              />
            ))}
          </Row>
        )}
      </Container>
    </section>
  );
};

export default HomePage;