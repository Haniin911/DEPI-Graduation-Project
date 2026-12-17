// Categories.js (admin)
import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { FaPen, FaTrashAlt } from 'react-icons/fa';
import { API_URL } from '../config';
import './css/category.css';

// Supports both a plain array response and one wrapped in categories/data
const extractList = (data) =>
    Array.isArray(data) ? data : data?.categories || data?.data || [];

const authHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : undefined;
};

const Categories = () => {
    const [categories, setCategories] = useState([]);
    const [newCategory, setNewCategory] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [adding, setAdding] = useState(false);

    useEffect(() => {
        const controller = new AbortController();

        const fetchCategories = async () => {
            try {
                setLoading(true);
                setError('');
                const { data } = await axios.get(`${API_URL}/categories`, {
                    signal: controller.signal,
                    headers: authHeaders(),
                });
                setCategories(
                    extractList(data).map((cat) => ({
                        _id: cat._id,
                        name: cat.name,
                        categoryId: cat.categoryId,
                    }))
                );
            } catch (err) {
                if (axios.isCancel(err)) return;
                console.error('Failed to fetch categories', err);
                setError('Something went wrong while loading the categories.');
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        };

        fetchCategories();
        return () => controller.abort();
    }, []);

    // Next categoryId is always max + 1 (ignores missing / non-numeric ids)
    const nextCategoryId = useMemo(() => {
        const ids = categories.map((cat) => Number(cat.categoryId)).filter(Number.isFinite);
        return Math.max(0, ...ids) + 1;
    }, [categories]);

    const showError = (title, err, fallback) =>
        Swal.fire({
            icon: 'error',
            title,
            text: err?.response?.data?.error || fallback,
            confirmButtonColor: '#7209b7',
        });

    const handleAddCategory = async (e) => {
        e.preventDefault();
        if (adding) return;

        const name = newCategory.trim();
        if (!name) {
            Swal.fire({
                icon: 'error',
                title: 'Missing name',
                text: 'Please enter a category name.',
                confirmButtonColor: '#7209b7',
            });
            return;
        }

        try {
            setAdding(true);
            const { data } = await axios.post(
                `${API_URL}/categories`,
                { name, categoryId: nextCategoryId },
                { headers: authHeaders() }
            );
            setCategories((prev) => [...prev, data]);
            setNewCategory('');

            Swal.fire({
                icon: 'success',
                title: 'Category added!',
                timer: 1800,
                showConfirmButton: false,
            });
        } catch (err) {
            console.error('Failed to add category', err);
            showError('Could not add the category', err, 'Please try again.');
        } finally {
            setAdding(false);
        }
    };

    const handleEditCategory = async (cat) => {
        const { value: updatedName } = await Swal.fire({
            title: 'Rename category',
            input: 'text',
            inputLabel: 'New category name',
            inputValue: cat.name,
            showCancelButton: true,
            confirmButtonText: 'Save',
            confirmButtonColor: '#7209b7',
            cancelButtonColor: '#ff5d8f',
            inputValidator: (value) => (!value.trim() ? 'Please enter a category name.' : undefined),
        });

        const name = updatedName?.trim();
        if (!name || name === cat.name) return;

        try {
            const { data } = await axios.put(
                `${API_URL}/categories/${cat._id}`,
                { name },
                { headers: authHeaders() }
            );
            setCategories((prev) =>
                prev.map((c) => (c._id === cat._id ? { ...c, name: data?.name ?? name } : c))
            );

            Swal.fire({
                icon: 'success',
                title: 'Category updated!',
                timer: 1800,
                showConfirmButton: false,
            });
        } catch (err) {
            console.error('Failed to edit category', err);
            showError('Could not update the category', err, 'Please try again.');
        }
    };

    const handleDeleteCategory = async (cat) => {
        const { isConfirmed } = await Swal.fire({
            title: `Delete "${cat.name}"?`,
            text: 'This cannot be undone.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ff5d8f',
            cancelButtonColor: '#7209b7',
            confirmButtonText: 'Delete category',
            cancelButtonText: 'Keep it',
        });
        if (!isConfirmed) return;

        try {
            await axios.delete(`${API_URL}/categories/${cat._id}`, { headers: authHeaders() });
            setCategories((prev) => prev.filter((c) => c._id !== cat._id));

            Swal.fire({
                icon: 'success',
                title: 'Category deleted',
                timer: 1800,
                showConfirmButton: false,
            });
        } catch (err) {
            console.error('Failed to delete category', err);
            showError('Could not delete the category', err, 'Please try again.');
        }
    };

    return (
        <div className="admin-cat container my-5">
            <div className="admin-cat-head">
                <h1 className="gradient-text">Manage categories</h1>
                {!loading && !error && (
                    <span className="admin-cat-count">
                        {categories.length} {categories.length === 1 ? 'category' : 'categories'}
                    </span>
                )}
            </div>

            <form onSubmit={handleAddCategory} className="admin-cat-form">
                <div className="admin-cat-field">
                    <label htmlFor="categoryName" className="form-label">Category name *</label>
                    <input
                        type="text"
                        id="categoryName"
                        className="form-control"
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        required
                    />
                </div>

                <div className="admin-cat-field admin-cat-idfield">
                    <label htmlFor="categoryId" className="form-label">Category ID</label>
                    <input
                        type="number"
                        id="categoryId"
                        className="form-control"
                        value={nextCategoryId}
                        readOnly
                        aria-describedby="categoryIdHint"
                    />
                    <small id="categoryIdHint" className="admin-cat-hint">Assigned automatically</small>
                </div>

                <button type="submit" className="btn btn-primary admin-cat-add" disabled={adding}>
                    {adding ? 'Adding…' : 'Add category'}
                </button>
            </form>

            {loading && (
                <div className="admin-cat-status" role="status">
                    <span className="admin-cat-spinner" aria-hidden="true" />
                    Loading categories…
                </div>
            )}

            {error && <p className="error-message">{error}</p>}

            {!loading && !error && categories.length === 0 && (
                <p className="admin-cat-empty">No categories yet. Add the first one above.</p>
            )}

            <div className="admin-cat-grid">
                {categories.map((cat) => (
                    <article className="admin-cat-card" key={cat._id}>
                        <div className="admin-cat-info">
                            <h3>{cat.name}</h3>
                            <span className="admin-cat-id">ID {cat.categoryId}</span>
                        </div>

                        <div className="admin-cat-actions">
                            <button
                                type="button"
                                className="admin-cat-edit"
                                onClick={() => handleEditCategory(cat)}
                                aria-label={`Rename ${cat.name}`}
                            >
                                <FaPen aria-hidden="true" /> Edit
                            </button>
                            <button
                                type="button"
                                className="admin-cat-delete"
                                onClick={() => handleDeleteCategory(cat)}
                                aria-label={`Delete ${cat.name}`}
                            >
                                <FaTrashAlt aria-hidden="true" /> Delete
                            </button>
                        </div>
                    </article>
                ))}
            </div>
        </div>
    );
};

export default Categories;