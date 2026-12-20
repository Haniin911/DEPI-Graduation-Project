import { useState, useEffect, useMemo } from 'react';
import type { FormEvent } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { FaPen, FaTrashAlt } from 'react-icons/fa';
import { API_URL } from 'services/config';
import { toast } from 'utils/toast';
import type { Category } from 'types/category';
import 'styles/admin.css';

const extractCategories = (data: unknown): Category[] => {
  if (Array.isArray(data)) return data as Category[];
  const obj = data as { categories?: Category[]; data?: Category[] } | null;
  return obj?.categories || obj?.data || [];
};

const errorText = (err: unknown, fallback: string): string =>
  (axios.isAxiosError(err) && err.response?.data?.error) || fallback;

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [newCategory, setNewCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        setLoading(true);
        setError('');
        const { data } = await axios.get<unknown>(`${API_URL}/categories`, { signal: controller.signal });
        setCategories(extractCategories(data));
      } catch (err) {
        if (axios.isCancel(err)) return;
        console.error('Failed to fetch categories', err);
        setError('Something went wrong while loading the categories.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, []);

  // الـ categoryId الجاي = أكبر رقم + 1
  const nextCategoryId = useMemo(() => {
    const ids = categories.map((c) => Number(c.categoryId)).filter(Number.isFinite);
    return Math.max(0, ...ids) + 1;
  }, [categories]);

  const handleAdd = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (adding) return;
    const name = newCategory.trim();
    if (!name) {
      setError('Please enter a category name.');
      return;
    }
    try {
      setAdding(true);
      setError('');
      const { data } = await axios.post<Category>(`${API_URL}/categories`, { name, categoryId: nextCategoryId });
      setCategories((prev) => [...prev, data]);
      setNewCategory('');
      toast('success', 'Category added');
    } catch (err) {
      console.error('Failed to add category', err);
      setError(errorText(err, 'Could not add the category. Please try again.'));
    } finally {
      setAdding(false);
    }
  };

  const handleEdit = async (cat: Category) => {
    const { value } = await Swal.fire({
      title: 'Rename category',
      input: 'text',
      inputValue: cat.name,
      showCancelButton: true,
      confirmButtonText: 'Save',
      confirmButtonColor: '#7a5ca8',
      inputValidator: (v) => (!v.trim() ? 'Please enter a category name.' : undefined),
    });
    const name = typeof value === 'string' ? value.trim() : '';
    if (!name || name === cat.name) return;

    try {
      const { data } = await axios.put<Category>(`${API_URL}/categories/${cat._id}`, { name });
      setCategories((prev) => prev.map((c) => (c._id === cat._id ? { ...c, name: data?.name ?? name } : c)));
      toast('success', 'Category updated');
    } catch (err) {
      console.error('Failed to edit category', err);
      toast('error', errorText(err, 'Could not update the category'));
    }
  };

  const handleDelete = async (cat: Category) => {
    const { isConfirmed } = await Swal.fire({
      title: `Delete "${cat.name}"?`,
      text: 'This cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#7a5ca8',
      confirmButtonText: 'Delete category',
      cancelButtonText: 'Keep it',
    });
    if (!isConfirmed) return;

    try {
      await axios.delete(`${API_URL}/categories/${cat._id}`);
      setCategories((prev) => prev.filter((c) => c._id !== cat._id));
      toast('success', 'Category deleted');
    } catch (err) {
      console.error('Failed to delete category', err);
      toast('error', errorText(err, 'Could not delete the category'));
    }
  };

  return (
    <section>
      <div className="admin-head">
        <h1 className="admin-title">Categories</h1>
        {!loading && !error && (
          <span className="admin-count">
            {categories.length} {categories.length === 1 ? 'category' : 'categories'}
          </span>
        )}
      </div>

      <form onSubmit={handleAdd} className="admin-form admin-inline-form">
        <div>
          <label htmlFor="categoryName" className="form-label">Category name *</label>
          <input
            id="categoryName"
            type="text"
            className="form-control"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            required
          />
        </div>
        <div className="admin-idfield">
          <label htmlFor="categoryId" className="form-label">Category ID</label>
          <input id="categoryId" type="number" className="form-control" value={nextCategoryId} readOnly />
        </div>
        <button type="submit" className="admin-btn" disabled={adding}>
          {adding ? 'Adding…' : 'Add category'}
        </button>
      </form>

      {loading && <p className="admin-note" role="status">Loading categories…</p>}
      {error && <p className="admin-error" role="alert">{error}</p>}
      {!loading && !error && categories.length === 0 && (
        <p className="admin-note">No categories yet. Add the first one above.</p>
      )}

      <div className="admin-grid">
        {categories.map((cat) => (
          <article className="admin-item" key={cat._id}>
            <div>
              <h3>{cat.name}</h3>
              <span className="admin-pill">ID {cat.categoryId}</span>
            </div>
            <div className="admin-actions">
              <button type="button" className="admin-ghost" onClick={() => handleEdit(cat)} aria-label={`Rename ${cat.name}`}>
                <FaPen aria-hidden="true" /> Edit
              </button>
              <button type="button" className="admin-ghost danger" onClick={() => handleDelete(cat)} aria-label={`Delete ${cat.name}`}>
                <FaTrashAlt aria-hidden="true" /> Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}