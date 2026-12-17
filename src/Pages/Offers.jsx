// Offer.js
import React, { useEffect, useMemo, useState } from 'react';
import './Css/Offer.css';
import { Container, Row } from 'react-bootstrap';
import axios from 'axios';
import OfferCard from '../components/offerCard';
import { API_URL, getImageUrl } from '../config';
import { Reveal } from '../components/MotionKit';

const OFFERS_CATEGORY = 17;

export default function Offer() {
    const [offers, setOffers] = useState([]);
    const [sort, setSort] = useState('default');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        const fetchOffers = async () => {
            try {
                setLoading(true);
                setError('');
                const { data } = await axios.get(
                    `${API_URL}/products/category/${OFFERS_CATEGORY}`,
                    { signal: controller.signal }
                );
                setOffers(Array.isArray(data) ? data : data.products || data.data || []);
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
        <section className="offers-page">
            <Container fluid className="px-3 px-md-4">
                <Reveal>
                    <div className="offers-head">
                        <h1 className="offers-title">
                            <span className="gradient-text">Offers</span>
                        </h1>
                        {!loading && !error && (
                            <span className="offers-count">
                                {sortedOffers.length} {sortedOffers.length === 1 ? 'deal' : 'deals'}
                            </span>
                        )}

                        <div className="offers-sort">
                            <label htmlFor="sort" className="offers-sort-label">Sort by</label>
                            <select
                                id="sort"
                                className="form-select offers-select"
                                value={sort}
                                onChange={(e) => setSort(e.target.value)}
                            >
                                <option value="default">Default</option>
                                <option value="priceLowToHigh">Price: low to high</option>
                                <option value="priceHighToLow">Price: high to low</option>
                            </select>
                        </div>
                    </div>
                </Reveal>

                {loading && (
                    <div className="offers-status" role="status">
                        <span className="offers-spinner" aria-hidden="true" />
                        Loading offers…
                    </div>
                )}

                {error && <p className="error-message">{error}</p>}

                {!loading && !error && sortedOffers.length === 0 && (
                    <div className="offers-empty">
                        <div className="offers-empty-icon" aria-hidden="true">%</div>
                        <h2>No offers right now</h2>
                        <p>New deals land here often, so check back soon.</p>
                    </div>
                )}

                <Row className="text-center g-4">
                    {sortedOffers.map((offer) => (
                        <OfferCard
                            key={offer._id}
                            id={offer._id}
                            image={getImageUrl(offer.image)}
                            name={offer.name}
                            deletedPrice={offer.deletedPrice}
                            currentPrice={offer.newPrice}
                        />
                    ))}
                </Row>
            </Container>
        </section>
    );
}