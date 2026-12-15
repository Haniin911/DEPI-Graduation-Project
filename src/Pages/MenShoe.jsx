// MenShoe.js
import React, { useEffect, useMemo, useState } from 'react';
import { Container, Row } from 'react-bootstrap';
import './Css/MenShoe.css';
import ShoeCard from '../components/ShoeCard';
import axios from 'axios';
import { API_URL, getImageUrl } from '../config';

const MEN_SHOE_CATEGORY = 15;

export default function MenShoe() {
    const [shoes, setShoes] = useState([]);
    const [sort, setSort] = useState('default');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        const fetchShoes = async () => {
            try {
                setLoading(true);
                setError('');
                const { data } = await axios.get(
                    `${API_URL}/products/category/${MEN_SHOE_CATEGORY}`,
                    { signal: controller.signal }
                );
                setShoes(Array.isArray(data) ? data : data.products || data.data || []);
            } catch (err) {
                if (axios.isCancel(err)) return;
                console.error('Error fetching shoes:', err);
                setError('حدث خطأ أثناء تحميل المنتجات. حاول مرة أخرى.');
            } finally {
                setLoading(false);
            }
        };

        fetchShoes();
        return () => controller.abort();
    }, []);

    const sortedShoes = useMemo(() => {
        const list = [...shoes];
        if (sort === 'priceLowToHigh') list.sort((a, b) => a.price - b.price);
        if (sort === 'priceHighToLow') list.sort((a, b) => b.price - a.price);
        return list;
    }, [shoes, sort]);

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
                {!loading && !error && sortedShoes.length === 0 && (
                    <p className="text-center">لا توجد منتجات حالياً.</p>
                )}

                <Row className="text-center g-4">
                    {sortedShoes.map((shoe) => (
                        <ShoeCard
                            key={shoe._id}
                            id={shoe._id}
                            image={getImageUrl(shoe.image)}
                            name={shoe.name}
                            deletedPrice={shoe.deletedPrice}
                            currentPrice={shoe.price}
                        />
                    ))}
                </Row>
            </Container>
        </>
    );
}