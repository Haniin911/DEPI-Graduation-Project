// Offer.js
import React, { useEffect, useMemo, useState } from 'react';
import { Container, Row } from 'react-bootstrap';
import axios from 'axios';
import OfferCard from '../components/offerCard';
import { API_URL, getImageUrl } from '../config';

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
                setError('حدث خطأ أثناء تحميل العروض. حاول مرة أخرى.');
            } finally {
                setLoading(false);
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
        <>
            <div>
                <Container fluid>
                    <div className="row mb-4">
                        <div className="col-md-6">
                            <label htmlFor="sort" className="form-label">الترتيب</label>
                            <select
                                id="sort"
                                className="form-select"
                                value={sort}
                                onChange={(e) => setSort(e.target.value)}
                            >
                                <option value="default">الترتيب الافتراضي</option>
                                <option value="priceLowToHigh">ترتيب حسب: الأقل سعراً</option>
                                <option value="priceHighToLow">ترتيب حسب: الأعلى سعراً</option>
                            </select>
                        </div>
                    </div>
                </Container>
            </div>

            <Container className="h-100">
                {loading && <p className="text-center">جاري التحميل...</p>}
                {error && <p className="text-center text-danger">{error}</p>}
                {!loading && !error && sortedOffers.length === 0 && (
                    <p className="text-center">لا توجد عروض حالياً.</p>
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
        </>
    );
}