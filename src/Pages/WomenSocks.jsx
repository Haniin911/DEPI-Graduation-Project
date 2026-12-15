// WomenSocks.js
import React, { useMemo, useState } from 'react';
import { Container, Row } from 'react-bootstrap';
import SocksCard from '../components/SocksCard';
import './Css/WomenSocks.css';

// بيانات ثابتة (مؤقتًا لحد ما تتربط بالـ API)
const WOMEN_SOCKS = [
    { id: 'ws-81', name: 'مجموعة 12 شرابات طويل كود 81', deletedPrice: 90, currentPrice: 70 },
    { id: 'ws-82', name: 'مجموعة 8 شرابات قصير كود 82', deletedPrice: 85, currentPrice: 65 },
    { id: 'ws-83', name: 'مجموعة 5 شرابات رياضي كود 83', deletedPrice: 100, currentPrice: 85 },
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
                {sortedSocks.length === 0 && (
                    <p className="text-center">لا توجد منتجات حالياً.</p>
                )}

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
            </Container>
        </>
    );
}