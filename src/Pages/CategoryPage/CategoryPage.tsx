import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Container, Row } from 'react-bootstrap';
import axios from 'axios';
import SocksCard from 'components/common/SocksCard/SocksCard';
import { Reveal } from 'components/MotionKit';
import { API_URL } from 'services/config';
import { useAppDispatch, useAppSelector } from 'app/hooks';
import { fetchCategories } from 'features/categories/categoriesSlice';
import type { Product } from 'types/product';
import './CategoryPage.css';

type SortOption = 'default' | 'priceLowToHigh' | 'priceHighToLow';

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'default', label: 'Default' },
  { value: 'priceLowToHigh', label: 'Price: Low to High' },
  { value: 'priceHighToLow', label: 'Price: High to Low' },
];

const extractList = (data: unknown): Product[] => {
  if (Array.isArray(data)) return data as Product[];
  const obj = data as { products?: Product[]; data?: Product[] } | null;
  return obj?.products || obj?.data || [];
};

const CategoryPage = () => {
  const { categoryNumber = 'all' } = useParams<{ categoryNumber: string }>();
  const dispatch = useAppDispatch();
  const { items: categories, status } = useAppSelector((state) => state.categories);

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortOption, setSortOption] = useState<SortOption>('default');
  const [reloadKey, setReloadKey] = useState(0);

  const isAll = categoryNumber === 'all';

  // لو اليوزر فتح اللينك مباشرة، نجيب الكاتيجوريز من هنا
  useEffect(() => {
    if (status === 'idle') dispatch(fetchCategories());
  }, [status, dispatch]);

  const categoryName = isAll
    ? 'All products'
    : categories.find((c) => String(c.categoryId) === categoryNumber)?.name ??
      (status === 'failed' || status === 'succeeded' ? 'Category' : '');

  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        setSortOption('default');

        const url = isAll
          ? `${API_URL}/products`
          : `${API_URL}/products/category/${categoryNumber}`;
        const { data } = await axios.get<unknown>(url, { signal: controller.signal });
        setProducts(extractList(data));
      } catch (err) {
        if (axios.isCancel(err)) return;
        console.error('Error fetching products:', err);
        setError('Something went wrong while loading the products. Please try again.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchProducts();
    return () => controller.abort();
  }, [categoryNumber, isAll, reloadKey]);

  const sortedProducts = useMemo(() => {
    const arr = [...products];
    if (sortOption === 'priceLowToHigh') arr.sort((a, b) => a.newPrice - b.newPrice);
    if (sortOption === 'priceHighToLow') arr.sort((a, b) => b.newPrice - a.newPrice);
    return arr;
  }, [products, sortOption]);

  const showEmpty = !loading && !error && sortedProducts.length === 0;

  return (
    <section className="category-page">
      <Container className="cp-hero soft-in">
        <p className="cp-eyebrow">{isAll ? 'Everything' : 'Shop by category'}</p>
        <h1 className="cp-title">{categoryName || '\u00A0'}</h1>
      </Container>

      <Container className="cp-toolbar">
        <p className="cp-count">
          {loading || error ? '\u00A0' : (
            <>
              <strong>{sortedProducts.length}</strong>{' '}
              {sortedProducts.length === 1 ? 'product' : 'products'}
            </>
          )}
        </p>

        <div className="cp-sort">
          <label htmlFor="sort" className="cp-sort-label">Sort by</label>
          <select
            id="sort"
            className="cp-select"
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value as SortOption)}
          >
            {SORT_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </Container>

      <Container className="pb-5">
        {loading && (
          <Row className="g-4" aria-busy="true" aria-label="Loading products">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="col-6 col-md-4 col-lg-3">
                <div className="cp-skeleton">
                  <div className="cp-skeleton-img" />
                  <div className="cp-skeleton-line" />
                  <div className="cp-skeleton-line short" />
                </div>
              </div>
            ))}
          </Row>
        )}

        {error && (
          <div className="cp-state" role="alert">
            <p>{error}</p>
            <button type="button" className="cp-btn" onClick={() => setReloadKey((k) => k + 1)}>
              Try again
            </button>
          </div>
        )}

        {showEmpty && (
          <div className="cp-state">
            <p>No products in this category yet.</p>
            <Link to="/category/all" className="cp-btn">Browse all products</Link>
          </div>
        )}

        {!loading && !error && sortedProducts.length > 0 && (
          <Reveal key={categoryNumber}>
            <Row id="product-list" className="g-4">
              {sortedProducts.map((sock, index) => (
                <SocksCard
                  key={sock._id}
                  id={sock._id}
                  image={sock.image}
                  name={sock.name}
                  newPrice={sock.newPrice}
                  deletedPrice={sock.deletedPrice}
                  stock={sock.stock}
                  index={index}
                />
              ))}
            </Row>
          </Reveal>
        )}
      </Container>
    </section>
  );
};

export default CategoryPage;