// Sales.js (admin)
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../config';
import './css/sales.css';

// MongoDB returns _id, so we support both
const getId = (obj) => obj?._id ?? obj?.id;

const formatMoney = (value) =>
    Number(value || 0).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

const formatDateTime = (iso) =>
    iso
        ? new Date(iso).toLocaleString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
          })
        : '—';

const PAYMENT_LABELS = {
    cashOnDelivery: 'Cash on delivery',
};

const Sales = () => {
    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        const fetchSales = async () => {
            try {
                setLoading(true);
                setError('');
                const token = localStorage.getItem('token');
                const { data } = await axios.get(`${API_URL}/orderSubmited`, {
                    signal: controller.signal,
                    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
                });
                setSales(Array.isArray(data) ? data : data.orders || data.data || []);
            } catch (err) {
                if (axios.isCancel(err)) return;
                console.error('Error fetching sales:', err);
                setError(err.response?.data?.error || 'Something went wrong while loading the sales.');
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        };

        fetchSales();
        return () => controller.abort();
    }, []);

    const totalRevenue = sales.reduce((total, sale) => total + Number(sale.totalAmount || 0), 0);
    const totalSales = sales.length;
    const average = totalSales > 0 ? totalRevenue / totalSales : 0;

    return (
        <div className="sales-page container my-5">
            <h1 className="sales-title">
                <span className="gradient-text">Sales overview</span>
            </h1>

            {loading && (
                <div className="sales-status" role="status">
                    <span className="sales-spinner" aria-hidden="true" />
                    Loading sales…
                </div>
            )}

            {error && <p className="error-message">{error}</p>}

            {!loading && !error && (
                <>
                    <div className="sales-stats">
                        <div className="sales-stat pink">
                            <span className="sales-stat-label">Total revenue</span>
                            <strong>{formatMoney(totalRevenue)} EGP</strong>
                        </div>
                        <div className="sales-stat blue">
                            <span className="sales-stat-label">Confirmed orders</span>
                            <strong>{totalSales}</strong>
                        </div>
                        <div className="sales-stat mint">
                            <span className="sales-stat-label">Average order</span>
                            <strong>{formatMoney(average)} EGP</strong>
                        </div>
                    </div>

                    {sales.length === 0 ? (
                        <p className="sales-empty">No confirmed orders yet.</p>
                    ) : (
                        <div className="sales-cards">
                            {sales.map((sale, index) => {
                                const saleId = getId(sale);
                                const shortId = saleId ? String(saleId).slice(-6).toUpperCase() : index + 1;
                                return (
                                    <article className="sale-card" key={saleId ?? index}>
                                        <header className="sale-head">
                                            <div>
                                                <h2 className="sale-id" title={saleId}>Order #{shortId}</h2>
                                                <span className="sale-date">{formatDateTime(sale.orderDate)}</span>
                                            </div>
                                            <strong className="sale-total">{formatMoney(sale.totalAmount)} EGP</strong>
                                        </header>

                                        <dl className="sale-details">
                                            <div><dt>Customer</dt><dd>{sale.name || 'N/A'}</dd></div>
                                            <div><dt>Email</dt><dd>{sale.email || 'N/A'}</dd></div>
                                            <div><dt>Phone</dt><dd>{sale.phone || 'N/A'}</dd></div>
                                            <div><dt>Shipping address</dt><dd>{sale.address || 'N/A'}</dd></div>
                                        </dl>

                                        <ul className="sale-products">
                                            {sale.products?.length > 0 ? (
                                                sale.products.map((p, i) => (
                                                    <li key={getId(p?.product) ?? p.productName ?? i}>
                                                        <span>{p?.product?.name ?? p.productName ?? p.name}</span>
                                                        <em>× {p.quantity}</em>
                                                    </li>
                                                ))
                                            ) : (
                                                <li>No products listed.</li>
                                            )}
                                        </ul>

                                        <footer className="sale-foot">
                                            <span>{PAYMENT_LABELS[sale.paymentMethod] ?? (sale.paymentMethod || 'N/A')}</span>
                                            <span>Shipping {sale.shipping ?? 0} EGP</span>
                                        </footer>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default Sales;