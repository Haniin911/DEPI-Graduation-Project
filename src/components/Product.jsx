// Products.js (admin)
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { FaPen, FaTrashAlt } from 'react-icons/fa';
import '@fortawesome/fontawesome-free/css/all.min.css';
import { API_URL, getImageUrl } from '../config';
import './css/Product.css';

const initialFormState = {
    name: '',
    price: '',
    deletedPrice: '',
    image: null,
    stock: '',
    description: '',
    category: '',
};

const LOW_STOCK = 5;

// The Product model stores category as a Number, so we send the category's numeric id
// (NOT its Mongo _id). If your Category model uses a different field name, change it here.
const CATEGORY_KEY = 'categoryId';

// Supports both a plain array response and one wrapped in products/data
const extractList = (data) =>
    Array.isArray(data) ? data : data?.products || data?.data || [];

const authHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : undefined;
};

const Products = () => {
    const formRef = useRef(null);
    const fileRef = useRef(null);

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [productForm, setProductForm] = useState(initialFormState);
    const [isEditing, setIsEditing] = useState(false);
    const [currentProductId, setCurrentProductId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        const fetchData = async () => {
            setLoading(true);
            setError('');

            // allSettled: if categories fail, the products still show (and vice versa)
            const [prods, cats] = await Promise.allSettled([
                axios.get(`${API_URL}/products`, { signal: controller.signal }),
                axios.get(`${API_URL}/categories`, {
                    signal: controller.signal,
                    headers: authHeaders(),
                }),
            ]);

            if (controller.signal.aborted) return;

            if (prods.status === 'fulfilled') {
                setProducts(extractList(prods.value.data));
            } else {
                console.error('Failed to fetch products', prods.reason);
                setError('Something went wrong while loading the products.');
            }

            if (cats.status === 'fulfilled') {
                setCategories(extractList(cats.value.data));
            } else {
                console.error('Failed to fetch categories', cats.reason);
            }

            setLoading(false);
        };

        fetchData();
        return () => controller.abort();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setProductForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0] || null;
        setProductForm((prev) => ({ ...prev, image: file }));
    };

    const resetForm = () => {
        setProductForm(initialFormState);
        setIsEditing(false);
        setCurrentProductId(null);
        if (fileRef.current) fileRef.current.value = '';
    };

    const buildFormData = () => {
        const formData = new FormData();
        formData.append('name', productForm.name);
        // The backend field is called newPrice
        formData.append('newPrice', parseFloat(productForm.price));
        if (productForm.deletedPrice !== '') {
            formData.append('deletedPrice', parseFloat(productForm.deletedPrice));
        }
        formData.append('stock', parseInt(productForm.stock, 10));
        formData.append('description', productForm.description);
        formData.append('category', productForm.category);
        if (productForm.image) formData.append('image', productForm.image);
        return formData;
    };

    const handleAddProduct = async () => {
        if (
            !productForm.name ||
            !productForm.price ||
            !productForm.stock ||
            !productForm.deletedPrice ||
            !productForm.category
        ) {
            Swal.fire('Missing fields', 'Please fill in all the required fields.', 'error');
            return;
        }

        try {
            setSubmitting(true);
            // axios sets the multipart boundary itself, so no manual Content-Type
            const { data } = await axios.post(`${API_URL}/products`, buildFormData(), {
                headers: authHeaders(),
            });

            setProducts((prev) => [...prev, data]);
            resetForm();
            Swal.fire({ title: 'Added!', text: 'Product added successfully.', icon: 'success', confirmButtonColor: '#7209b7' });
        } catch (err) {
            console.error('Error adding product:', err);
            Swal.fire(
                'Error',
                err.response ? `Failed to add product: ${err.response.data?.error || 'Server error'}` : 'An unexpected error occurred.',
                'error'
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpdateProduct = async () => {
        if (!productForm.name || !productForm.price || !productForm.stock || !productForm.category) {
            Swal.fire('Missing fields', 'Please fill in all the required fields.', 'error');
            return;
        }

        // With a new image we send multipart, otherwise plain JSON
        const body = productForm.image
            ? buildFormData()
            : {
                  name: productForm.name,
                  newPrice: parseFloat(productForm.price),
                  deletedPrice: productForm.deletedPrice === '' ? null : parseFloat(productForm.deletedPrice),
                  stock: parseInt(productForm.stock, 10),
                  description: productForm.description,
                  category: productForm.category,
              };

        try {
            setSubmitting(true);
            const { data } = await axios.put(`${API_URL}/products/${currentProductId}`, body, {
                headers: authHeaders(),
            });

            setProducts((prev) => prev.map((prod) => (prod._id === currentProductId ? data : prod)));
            resetForm();
            Swal.fire({ title: 'Updated!', text: 'Product updated successfully.', icon: 'success', confirmButtonColor: '#7209b7' });
        } catch (err) {
            console.error('Error updating product:', err);
            Swal.fire(
                'Error',
                err.response ? `Failed to update product: ${err.response.data?.error || 'Server error'}` : 'An unexpected error occurred.',
                'error'
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (submitting) return;
        return isEditing ? handleUpdateProduct() : handleAddProduct();
    };

    const handleEditProduct = (product) => {
        setIsEditing(true);
        setCurrentProductId(product._id);
        setProductForm({
            name: product.name ?? '',
            price: product.newPrice ?? '',
            deletedPrice: product.deletedPrice ?? '',
            image: null,
            stock: product.stock ?? '',
            description: product.description ?? '',
            // category is stored as a plain number on the product
            category: product.category ?? '',
        });
        if (fileRef.current) fileRef.current.value = '';
        formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const handleDeleteProduct = async (productId) => {
        const { isConfirmed } = await Swal.fire({
            title: 'Delete this product?',
            text: 'This cannot be undone.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ff5d8f',
            cancelButtonColor: '#7209b7',
            confirmButtonText: 'Delete product',
            cancelButtonText: 'Keep it',
        });
        if (!isConfirmed) return;

        try {
            await axios.delete(`${API_URL}/products/${productId}`, { headers: authHeaders() });
            setProducts((prev) => prev.filter((prod) => prod._id !== productId));
            if (productId === currentProductId) resetForm();
            Swal.fire({ title: 'Deleted', text: 'The product was deleted.', icon: 'success', confirmButtonColor: '#7209b7' });
        } catch (err) {
            console.error('Error deleting product:', err);
            Swal.fire('Error', err.response?.data?.error || 'Failed to delete the product.', 'error');
        }
    };

    const filteredProducts = products.filter((product) =>
        (product.name || '').toLowerCase().includes(searchTerm.trim().toLowerCase())
    );

    const editingProduct = products.find((p) => p._id === currentProductId);

    return (
        <div className="admin-prod container my-5">
            <div className="admin-prod-head">
                <h1 className="gradient-text">Manage products</h1>
                {!loading && (
                    <span className="admin-prod-count">
                        {products.length} {products.length === 1 ? 'product' : 'products'}
                    </span>
                )}
            </div>

            {/* ===== Form ===== */}
            <form ref={formRef} onSubmit={handleSubmit} className="admin-prod-form">
                <div className="admin-prod-form-top">
                    <h2>{isEditing ? 'Edit product' : 'Add a new product'}</h2>
                    {isEditing && (
                        <button type="button" className="admin-prod-cancel" onClick={resetForm}>
                            Cancel editing
                        </button>
                    )}
                </div>

                <div className="admin-prod-grid">
                    <div>
                        <label htmlFor="name" className="form-label">Product name *</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            className="form-control"
                            value={productForm.name}
                            onChange={handleInputChange}
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="category" className="form-label">Category *</label>
                        <select
                            id="category"
                            name="category"
                            className="form-select"
                            value={productForm.category}
                            onChange={handleInputChange}
                            required
                        >
                            <option value="">Choose a category</option>
                            {categories.map((category) => (
                                <option key={category._id} value={category[CATEGORY_KEY]}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="price" className="form-label">Price (EGP) *</label>
                        <input
                            type="number"
                            id="price"
                            name="price"
                            min="0"
                            step="any"
                            className="form-control"
                            value={productForm.price}
                            onChange={handleInputChange}
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="deletedPrice" className="form-label">
                            Old price (EGP){!isEditing && ' *'}
                        </label>
                        <input
                            type="number"
                            id="deletedPrice"
                            name="deletedPrice"
                            min="0"
                            step="any"
                            className="form-control"
                            value={productForm.deletedPrice}
                            onChange={handleInputChange}
                            required={!isEditing}
                        />
                    </div>

                    <div>
                        <label htmlFor="stock" className="form-label">Stock *</label>
                        <input
                            type="number"
                            id="stock"
                            name="stock"
                            min="0"
                            className="form-control"
                            value={productForm.stock}
                            onChange={handleInputChange}
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="image" className="form-label">Product image</label>
                        <div className="admin-prod-file">
                            {isEditing && editingProduct?.image && (
                                <img src={getImageUrl(editingProduct.image)} alt="Current" />
                            )}
                            <input
                                ref={fileRef}
                                type="file"
                                id="image"
                                name="image"
                                accept="image/*"
                                className="form-control"
                                onChange={handleImageChange}
                            />
                        </div>
                        {isEditing && <small className="admin-prod-hint">Leave empty to keep the current image.</small>}
                    </div>

                    <div className="admin-prod-wide">
                        <label htmlFor="description" className="form-label">Description</label>
                        <textarea
                            id="description"
                            name="description"
                            rows={3}
                            className="form-control"
                            value={productForm.description}
                            onChange={handleInputChange}
                        />
                    </div>
                </div>

                <button type="submit" className="btn btn-primary admin-prod-submit" disabled={submitting}>
                    {submitting
                        ? (isEditing ? 'Saving…' : 'Adding…')
                        : (isEditing ? 'Save changes' : 'Add product')}
                </button>
            </form>

            {/* ===== List ===== */}
            <div className="admin-prod-listhead">
                <h2>Products</h2>
                <input
                    type="search"
                    placeholder="Search products…"
                    aria-label="Search products"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="form-control admin-prod-search"
                />
            </div>

            {loading && (
                <div className="admin-prod-status" role="status">
                    <span className="admin-prod-spinner" aria-hidden="true" />
                    Loading products…
                </div>
            )}

            {error && <p className="error-message">{error}</p>}

            {!loading && !error && filteredProducts.length === 0 && (
                <p className="admin-prod-empty">
                    {searchTerm ? 'No products match your search.' : 'No products to show yet.'}
                </p>
            )}

            <div className="admin-prod-list">
                {filteredProducts.map((product) => {
                    const stock = Number(product.stock);
                    const stockClass = stock === 0 ? 'out' : stock <= LOW_STOCK ? 'low' : 'ok';
                    return (
                        <article key={product._id} className="admin-prod-card">
                            <img src={getImageUrl(product.image)} alt={product.name} loading="lazy" />

                            <div className="admin-prod-body">
                                <h3>{product.name}</h3>
                                <p className="admin-prod-desc">{product.description}</p>

                                <div className="admin-prod-meta">
                                    <span className="admin-prod-price">
                                        {product.newPrice} EGP
                                        {product.deletedPrice ? <del>{product.deletedPrice} EGP</del> : null}
                                    </span>
                                    <span className={`admin-prod-stock ${stockClass}`}>
                                        {stock === 0 ? 'Out of stock' : `${stock} in stock`}
                                    </span>
                                </div>

                                <div className="admin-prod-actions">
                                    <button type="button" className="admin-prod-edit" onClick={() => handleEditProduct(product)}>
                                        <FaPen aria-hidden="true" /> Edit
                                    </button>
                                    <button type="button" className="admin-prod-delete" onClick={() => handleDeleteProduct(product._id)}>
                                        <FaTrashAlt aria-hidden="true" /> Delete
                                    </button>
                                </div>
                            </div>
                        </article>
                    );
                })}
            </div>
        </div>
    );
};

export default Products;