import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container, Row } from 'react-bootstrap';
import axios from 'axios';
import SocksCard from 'components/common/SocksCard/SocksCard';
import { API_URL } from 'services/config';
import { extractList } from 'utils/extractList';
import type { Product } from 'types/product';
import feetImg from 'assets/images/playful-feet.webp';
import './Offers.css';

// رقم كاتيجوري العروض في الداتا بيز
const OFFERS_CATEGORY = 17;

type Sort = 'default' | 'priceLowToHigh' | 'priceHighToLow';

export default function Offers() {
  const [offers, setOffers] = useState<Product[]>([]);
  const [sort, setSort] = useState<Sort>('default');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    const fetchOffers = async () => {
      try {
        setLoading(true);
        setError('');
        const { data } = await axios.get<unknown>(
          `${API_URL}/products/category/${OFFERS_CATEGORY}`,
          { signal: controller.signal }
        );
        setOffers(extractList<Product>(data));
      } catch (err) {
        if (axios.isCancel(err)) return;
        console.error('Error fetching offers:', err);
        setError('Something went wrong while loading the offers. Please try again.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchOffers();
    return () => controller.abort();
  }, []);

  const sortedOffers = useMemo(() => {
    const list = [...offers];
    if (sort === 'priceLowToHigh') list.sort((a, b) => a.newPrice - b.newPrice);
    if (sort === 'priceHighToLow') list.sort((a, b) => b.newPrice - a.newPrice);
    return list;
  }, [offers, sort]);

  return (
    <section className="offers-page soft-in">
      <Container>
        <div className="offers-cover">
          <img src={feetImg} alt="Feet up with a drink and a book" />
        </div>
        <div className="offers-head">
          <div>
            <h1 className="offers-title">Offers</h1>
            {!loading && !error && (
              <span className="offers-count">
                {sortedOffers.length} {sortedOffers.length === 1 ? 'deal' : 'deals'}
              </span>
            )}
          </div>

          <div className="offers-sort">
            <label htmlFor="sort" className="offers-sort-label">Sort by</label>
            <select
              id="sort"
              className="offers-select"
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
            >
              <option value="default">Default</option>
              <option value="priceLowToHigh">Price: low to high</option>
              <option value="priceHighToLow">Price: high to low</option>
            </select>
          </div>
        </div>

        {loading && <p className="offers-note" role="status">Loading offers…</p>}
        {error && <p className="offers-note offers-error" role="alert">{error}</p>}

        {!loading && !error && sortedOffers.length === 0 && (
          <div className="offers-empty">
            <h2>No offers right now</h2>
            <p>New deals land here often, so check back soon.</p>
            <Link to="/category/all" className="offers-btn">Browse all products</Link>
          </div>
        )}

        <Row className="g-4">
          {sortedOffers.map((offer, index) => (
            <SocksCard
              key={offer._id}
              id={offer._id}
              image={offer.image}
              name={offer.name}
              newPrice={offer.newPrice}
              deletedPrice={offer.deletedPrice}
              stock={offer.stock}
              index={index}
            />
          ))}
        </Row>
      </Container>
    </section>
  );
}