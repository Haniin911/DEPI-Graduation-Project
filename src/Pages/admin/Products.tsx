import { useState, useEffect, useRef } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { FaPen, FaTrashAlt } from 'react-icons/fa';
import { API_URL, getImageUrl } from 'services/config';
import { extractList } from 'utils/extractList';
import { toast } from 'utils/toast';
import type { Product } from 'types/product';
import type { Category } from 'types/category';
import 'styles/admin.css';

type ProductForm = {
  name: string;
  price: string;
  deletedPrice: string;
  image: File | null;
  stock: string;
  description: string;
  category: string;
};

const initialForm: ProductForm = {
  name: '', price: '', deletedPrice: '', image: null, stock: '', description: '', category: '',
};

const LOW_STOCK = 5;

const errorText = (err: unknown, fallback: string): string =>
  (axios.isAxiosError(err) && err.response?.data?.error) || fallback;

export default function Products() {
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<ProductForm>(initialForm);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const isEditing = currentId !== null;

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      setLoading(true);
      setError('');
      // allSettled: لو الكاتيجوريز فشلت المنتجات تفضل ظاهرة
      const [prods, cats] = await Promise.allSettled([
        axios.get<unknown>(`${API_URL}/products`, { signal: controller.signal }),
        axios.get<unknown>(`${API_URL}/categories`, { signal: controller.signal }),
      ]);
      if (controller.signal.aborted) return;

      if (prods.status === 'fulfilled') setProducts(extractList<Product>(prods.value.data));
      else setError('Something went wrong while loading the products.');

      if (cats.status === 'fulfilled') {
        const d = cats.value.data as Category[] | { categories?: Category[]; data?: Category[] };
        setCategories(Array.isArray(d) ? d : d?.categories || d?.data || []);
      }
      setLoading(false);
    })();
    return () => controller.abort();
  }, []);

  const handleInput = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImage = (e: ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, image: e.target.files?.[0] ?? null }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setCurrentId(null);
    setFormError('');
    if (fileRef.current) fileRef.current.value = '';
  };

  const buildFormData = (): FormData => {
    const fd = new FormData();
    fd.append('name', form.name);
    fd.append('newPrice', String(parseFloat(form.price)));
    if (form.deletedPrice !== '') fd.append('deletedPrice', String(parseFloat(form.deletedPrice)));
    fd.append('stock', String(parseInt(form.stock, 10)));
    fd.append('description', form.description);
    fd.append('category', form.category);
    if (form.image) fd.append('image', form.image);
    return fd;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    setFormError('');

    const missing = !form.name || !form.price || !form.stock || !form.category || (!isEditing && !form.deletedPrice);
    if (missing) {
      setFormError('Please fill in all the required fields.');
      return;
    }

    try {
      setSubmitting(true);
      if (isEditing) {
        // لو فيه صورة جديدة بنبعت multipart، غير كده JSON عادي
        const body = form.image
          ? buildFormData()
          : {
              name: form.name,
              newPrice: parseFloat(form.price),
              deletedPrice: form.deletedPrice === '' ? null : parseFloat(form.deletedPrice),
              stock: parseInt(form.stock, 10),
              description: form.description,
              category: form.category,
            };
        const { data } = await axios.put<Product>(`${API_URL}/products/${currentId}`, body);
        setProducts((prev) => prev.map((p) => (p._id === currentId ? data : p)));
        toast('success', 'Product updated');
      } else {
        const { data } = await axios.post<Product>(`${API_URL}/products`, buildFormData());
        setProducts((prev) => [...prev, data]);
        toast('success', 'Product added');
      }
      resetForm();
    } catch (err) {
      console.error('Error saving product:', err);
      setFormError(errorText(err, 'Could not save the product. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (product: Product) => {
    setCurrentId(product._id);
    setFormError('');
    setForm({
      name: product.name ?? '',
      price: String(product.newPrice ?? ''),
      deletedPrice: String(product.deletedPrice ?? ''),
      image: null,
      stock: String(product.stock ?? ''),
      description: product.description ?? '',
      category: String(product.category ?? ''),
    });
    if (fileRef.current) fileRef.current.value = '';
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDelete = async (productId: string) => {
    const { isConfirmed } = await Swal.fire({
      title: 'Delete this product?',
      text: 'This cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#7a5ca8',
      confirmButtonText: 'Delete product',
      cancelButtonText: 'Keep it',
    });
    if (!isConfirmed) return;

    try {
      await axios.delete(`${API_URL}/products/${productId}`);
      setProducts((prev) => prev.filter((p) => p._id !== productId));
      if (productId === currentId) resetForm();
      toast('success', 'Product deleted');
    } catch (err) {
      console.error('Error deleting product:', err);
      toast('error', errorText(err, 'Failed to delete the product'));
    }
  };

  const term = searchTerm.trim().toLowerCase();
  const filtered = products.filter((p) => (p.name || '').toLowerCase().includes(term));
  const editingProduct = products.find((p) => p._id === currentId);

  return (
    <section>
      <div className="admin-head">
        <h1 className="admin-title">Products</h1>
        {!loading && (
          <span className="admin-count">
            {products.length} {products.length === 1 ? 'product' : 'products'}
          </span>
        )}
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="admin-form">
        <div className="admin-form-top">
          <h2>{isEditing ? 'Edit product' : 'Add a new product'}</h2>
          {isEditing && (
            <button type="button" className="admin-ghost" onClick={resetForm}>Cancel editing</button>
          )}
        </div>

        <div className="admin-fields">
          <div>
            <label htmlFor="name" className="form-label">Product name *</label>
            <input id="name" name="name" type="text" className="form-control" value={form.name} onChange={handleInput} required />
          </div>

          <div>
            <label htmlFor="category" className="form-label">Category *</label>
            <select id="category" name="category" className="form-select" value={form.category} onChange={handleInput} required>
              <option value="">Choose a category</option>
              {categories.map((c) => (
                <option key={c._id} value={c.categoryId}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="price" className="form-label">Price (EGP) *</label>
            <input id="price" name="price" type="number" min="0" step="any" className="form-control" value={form.price} onChange={handleInput} required />
          </div>

          <div>
            <label htmlFor="deletedPrice" className="form-label">Old price (EGP){!isEditing && ' *'}</label>
            <input id="deletedPrice" name="deletedPrice" type="number" min="0" step="any" className="form-control" value={form.deletedPrice} onChange={handleInput} required={!isEditing} />
          </div>

          <div>
            <label htmlFor="stock" className="form-label">Stock *</label>
            <input id="stock" name="stock" type="number" min="0" className="form-control" value={form.stock} onChange={handleInput} required />
          </div>

          <div>
            <label htmlFor="image" className="form-label">Product image</label>
            <div className="admin-file">
              {isEditing && editingProduct?.image && <img src={getImageUrl(editingProduct.image)} alt="Current" />}
              <input ref={fileRef} id="image" name="image" type="file" accept="image/*" className="form-control" onChange={handleImage} />
            </div>
            {isEditing && <small className="admin-hint">Leave empty to keep the current image.</small>}
          </div>

          <div className="admin-wide">
            <label htmlFor="description" className="form-label">Description</label>
            <textarea id="description" name="description" rows={3} className="form-control" value={form.description} onChange={handleInput} />
          </div>
        </div>

        {formError && <p className="admin-error" role="alert">{formError}</p>}

        <button type="submit" className="admin-btn" disabled={submitting}>
          {submitting ? (isEditing ? 'Saving…' : 'Adding…') : isEditing ? 'Save changes' : 'Add product'}
        </button>
      </form>

      <div className="admin-listhead">
        <h2>All products</h2>
        <input
          type="search"
          placeholder="Search products…"
          aria-label="Search products"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="form-control admin-search"
        />
      </div>

      {loading && <p className="admin-note" role="status">Loading products…</p>}
      {error && <p className="admin-error" role="alert">{error}</p>}
      {!loading && !error && filtered.length === 0 && (
        <p className="admin-note">{searchTerm ? 'No products match your search.' : 'No products to show yet.'}</p>
      )}

      <div className="admin-prod-list">
        {filtered.map((product) => {
          const stock = Number(product.stock);
          const stockClass = stock === 0 ? 'out' : stock <= LOW_STOCK ? 'low' : 'ok';
          return (
            <article key={product._id} className="admin-prod">
              <img src={getImageUrl(product.image)} alt={product.name} loading="lazy" />
              <div className="admin-prod-body">
                <h3>{product.name}</h3>
                <p className="admin-prod-desc">{product.description}</p>
                <div className="admin-prod-meta">
                  <span>
                    {product.newPrice} EGP
                    {product.deletedPrice ? <del>{product.deletedPrice} EGP</del> : null}
                  </span>
                  <span className={`admin-stock ${stockClass}`}>
                    {stock === 0 ? 'Out of stock' : `${stock} in stock`}
                  </span>
                </div>
                <div className="admin-actions">
                  <button type="button" className="admin-ghost" onClick={() => handleEdit(product)}>
                    <FaPen aria-hidden="true" /> Edit
                  </button>
                  <button type="button" className="admin-ghost danger" onClick={() => handleDelete(product._id)}>
                    <FaTrashAlt aria-hidden="true" /> Delete
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}