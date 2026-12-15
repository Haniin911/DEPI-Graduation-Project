// ChildSocks.js
import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import SocksCard from '../components/SocksCard';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

const ChildSocks = () => {
  const [products, setProducts] = useState([]);
  const [sort, setSort] = useState('default');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError('');
        // عدّل الـ route والـ category حسب الباك عندك
        const { data } = await axios.get(`${API_URL}/products`, {
          params: { category: 'child-socks' },
          signal: controller.signal,
        });
        // يدعم لو الرد array مباشرة أو جوه data/products
        setProducts(Array.isArray(data) ? data : data.products || data.data || []);
      } catch (err) {
        if (axios.isCancel(err)) return;
        console.error('Error fetching products:', err);
        setError('حدث خطأ أثناء تحميل المنتجات. حاول مرة أخرى.');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
    return () => controller.abort();
  }, []);

  const sortedProducts = useMemo(() => {
    const list = [...products];
    if (sort === 'priceLowToHigh') list.sort((a, b) => a.currentPrice - b.currentPrice);
    if (sort === 'priceHighToLow') list.sort((a, b) => b.currentPrice - a.currentPrice);
    return list;
  }, [products, sort]);

  return (
    <div className="container">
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

      {loading && <p className="text-center">جاري التحميل...</p>}
      {error && <p className="text-center text-danger">{error}</p>}
      {!loading && !error && sortedProducts.length === 0 && (
        <p className="text-center">لا توجد منتجات حالياً.</p>
      )}

      <div className="row" id="product-list">
        {sortedProducts.map((sock) => (
          <SocksCard
            key={sock._id || sock.id}
            id={sock._id || sock.id}
            name={sock.name}
            image={sock.image}
            deletedPrice={sock.deletedPrice}
            currentPrice={sock.currentPrice}
          />
        ))}
      </div>
    </div>
  );
};

export default ChildSocks;