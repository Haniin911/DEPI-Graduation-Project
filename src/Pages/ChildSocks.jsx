// ChildSocks.js
import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import SocksCard from '../components/SocksCard';
import { API_URL, getImageUrl } from '../config';
import { Reveal } from '../components/MotionKit';

// السعر ممكن يجي باسم price (زي باقي الصفحات) أو currentPrice
const getPrice = (sock) => sock.price ?? sock.currentPrice;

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
        // عدّلي الـ route والـ category حسب الباك عندك
        const { data } = await axios.get(`${API_URL}/products`, {
          params: { category: 'child-socks' },
          signal: controller.signal,
        });
        // Supports a plain array or one wrapped in data/products
        setProducts(Array.isArray(data) ? data : data.products || data.data || []);
      } catch (err) {
        if (axios.isCancel(err)) return;
        console.error('Error fetching products:', err);
        setError('Something went wrong while loading products. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
    return () => controller.abort();
  }, []);

  const sortedProducts = useMemo(() => {
    const list = [...products];
    if (sort === 'priceLowToHigh') list.sort((a, b) => getPrice(a) - getPrice(b));
    if (sort === 'priceHighToLow') list.sort((a, b) => getPrice(b) - getPrice(a));
    return list;
  }, [products, sort]);

  return (
    <div className="container">
      <div className="row mb-4">
        <div className="col-md-6">
          <label htmlFor="sort" className="form-label">Sort by</label>
          <select
            id="sort"
            className="form-select"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="default">Default sorting</option>
            <option value="priceLowToHigh">Price: low to high</option>
            <option value="priceHighToLow">Price: high to low</option>
          </select>
        </div>
      </div>

      {loading && <p className="text-center">Loading...</p>}
      {error && <p className="text-center text-danger">{error}</p>}
      {!loading && !error && sortedProducts.length === 0 && (
        <p className="text-center">No products available right now.</p>
      )}

      <Reveal>
        <div className="row" id="product-list">
          {sortedProducts.map((sock) => (
            <SocksCard
              key={sock._id || sock.id}
              id={sock._id || sock.id}
              name={sock.name}
              image={getImageUrl(sock.image)}
              deletedPrice={sock.deletedPrice}
              currentPrice={getPrice(sock)}
            />
          ))}
        </div>
      </Reveal>
    </div>
  );
};

export default ChildSocks;