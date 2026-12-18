// SocksCard.js
import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getImageUrl } from '../config';
import './css/SocksCard.css';

const LOW_STOCK = 5;

export default function SocksCard({
    id,
    name,
    image,
    newPrice,
    currentPrice, // legacy prop name, still accepted
    price: priceProp, // legacy prop name, still accepted
    deletedPrice,
    stock,
    index = 0,
    // The card carries its own grid column, so it works inside any <div className="row">.
    // Pass a different value to change how many cards fit per row (e.g. "col-6 col-lg-4").
    colClassName = 'col-6 col-md-4 col-lg-3',
    onAddToCart, // optional: the button only shows when this is passed
}) {
    const price = Number(newPrice ?? currentPrice ?? priceProp);
    const oldPrice = Number(deletedPrice);
    const hasDiscount = oldPrice > 0 && oldPrice > price;
    const discount = hasDiscount ? Math.round((1 - price / oldPrice) * 100) : 0;

    const stockNumber = Number(stock);
    const outOfStock = stock !== undefined && stock !== null && stockNumber === 0;
    const lowStock = !outOfStock && stockNumber > 0 && stockNumber <= LOW_STOCK;

    return (
        <div className={`d-flex ${colClassName}`}>
            <motion.article
                className={`socks-card${outOfStock ? ' is-out' : ''}`}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={outOfStock ? undefined : { y: -6 }}
                transition={{ type: 'spring', stiffness: 120, damping: 16, delay: Math.min(index, 8) * 0.05 }}
            >
                <Link to={`/product/${id}`} className="socks-card-link" aria-label={name}>
                    <div className="socks-card-media">
                        <img src={getImageUrl(image)} alt={name} loading="lazy" />

                        {hasDiscount && !outOfStock && (
                            <span className="socks-badge socks-badge-sale">-{discount}%</span>
                        )}
                        {outOfStock && <span className="socks-badge socks-badge-out">Out of stock</span>}
                        {lowStock && <span className="socks-badge socks-badge-low">Only {stockNumber} left</span>}
                    </div>

                    <div className="socks-card-body">
                        <h3 className="socks-card-name">{name}</h3>

                        <div className="socks-card-prices">
                            <span className="socks-card-price">
                                {Number.isNaN(price) ? '—' : `${price} EGP`}
                            </span>
                            {hasDiscount && <del className="socks-card-old">{oldPrice} EGP</del>}
                        </div>
                    </div>
                </Link>

                {onAddToCart && (
                    <button
                        type="button"
                        className="socks-card-btn"
                        disabled={outOfStock}
                        onClick={() => onAddToCart({ id, name, image, newPrice: price })}
                    >
                        {outOfStock ? 'Out of stock' : 'Add to cart'}
                    </button>
                )}
            </motion.article>
        </div>
    );
}