// CategoryPage.js
import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import SocksCard from '../components/SocksCard';
import './Css/ManSocks.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

const CategoryPage = () => {
  const { categoryNumber } = useParams();
  const [products, setProducts] = useState([]);
  const [categoryName, setCategoryName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortOption, setSortOption] = useState('default');

  useEffect(() => {
    const fetchCategoryAndProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        setSortOption('default');

        if (categoryNumber === 'all') {
          setCategoryName('الجميع');
          const response = await axios.get(`${API_URL}/products`);
          setProducts(response.data);
        } else {
          // طلب واحد بدل اتنين (كان بيتكرر نفس الطلب مرتين)
          const response = await axios.get(
            `${API_URL}/products/category/${categoryNumber}`
          );
          setCategoryName(response.data?.name || 'تصنيف غير معروف');
          setProducts(response.data);
        }
      } catch (err) {
        console.error('Error fetching category and products:', err);
        setError('حدث خطأ أثناء تحميل المنتجات. حاولي مرة أخرى.');
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryAndProducts();
  }, [categoryNumber]);

  // الترتيب بيتحسب من الـ products مباشرة، من غير state إضافي
  const sortedProducts = useMemo(() => {
    const arr = [...products];
    if (sortOption === 'priceLowToHigh') arr.sort((a, b) => a.price - b.price);
    if (sortOption === 'priceHighToLow') arr.sort((a, b) => b.price - a.price);
    return arr;
  }, [products, sortOption]);

  return (
    <div className="container category-page">
      <header className="category-header">
        <h1 className="category-title">{categoryName}</h1>

        <div className="category-sort">
          <label htmlFor="sort" className="category-sort-label">الترتيب</label>
          <select
            id="sort"
            className="category-sort-select"
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
          >
            <option value="default">الترتيب الافتراضي</option>
            <option value="priceLowToHigh">ترتيب حسب: الأقل سعراً</option>
            <option value="priceHighToLow">ترتيب حسب: الأعلى سعراً</option>
          </select>
        </div>
      </header>

      {loading ? (
        <p className="category-state">جارٍ التحميل...</p>
      ) : error ? (
        <p className="category-state category-error">{error}</p>
      ) : sortedProducts.length > 0 ? (
        <div className="row" id="product-list">
          {sortedProducts.map((sock) => (
            <SocksCard
              key={sock._id}
              id={sock._id}
              image={sock.image}
              name={sock.name}
              deletedPrice={sock.deletedPrice}
              currentPrice={sock.price}
            />
          ))}
        </div>
      ) : (
        <p className="category-state">لا توجد منتجات في هذه الفئة.</p>
      )}
    </div>
  );
};

export default CategoryPage;