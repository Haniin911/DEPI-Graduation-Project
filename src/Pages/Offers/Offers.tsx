import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container, Row } from 'react-bootstrap';
import axios from 'axios';
import { API_URL, getImageUrl } from 'services/config';
import { extractList } from 'utils/extractList';
import feetImg from 'assets/images/playful-feet.webp';
import type { Offer } from 'types/offer';
import './Offers.css';

type Sort = 'default' | 'priceLowToHigh' | 'priceHighToLow';

export default function Offers() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [sort, setSort] = useState<Sort>('default');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      try {
        setLoading(true);
        setError('');
        const { data } = await axios.get<unknown>(`${API_URL}/offers`, { signal: controller.signal });
        setOffers(extractList<Offer>(data));
      } catch (err) {
        if (axios.isCancel(err)) return;
        console.error('Error fetching offers:', err);
        setError('Something went wrong while loading the offers. Please try again.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();

    return () => controller.abort();
  }, []);

  const sortedOffers = useMemo(() => {
    const list = [...offers];
    if (sort === 'priceLowToHigh') list.sort((a, b) => a.price - b.price);
    if (sort === 'priceHighToLow') list.sort((a, b) => b.price - a.price);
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
            <select id="sort" className="offers-select" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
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
          {sortedOffers.map((offer) => (
            <div key={offer._id} className="col-6 col-md-4 col-lg-3 d-flex">
              <article className="offer-card">
                <div className="offer-media">
                  <img src={getImageUrl(offer.image)} alt={offer.name} loading="lazy" />
                </div>
                <div className="offer-body">
                  <h3>{offer.name}</h3>
                  <span className="offer-price">{offer.price} EGP</span>
                  <Link to="/contact" className="offer-link">Ask about this offer →</Link>
                </div>
              </article>
            </div>
          ))}
        </Row>
      </Container>
    </section>
  );
}