// components/OfferCard.js
import React from 'react';
import { FaHeart, FaRegHeart } from 'react-icons/fa';
import './css/OffersCard.css';
import { useDispatch, useSelector } from 'react-redux';
import { addFavorite, removeFavorite } from '../features/favorites/favSlice';
import { addProduct } from '../features/cart/cartSlice';

const OfferCard = ({ name, deletedPrice, currentPrice, image, id }) => {
    const dispatch = useDispatch();
    const favorites = useSelector((state) => state.favorites.favoriteItems);

    const isFavorite = favorites.some((item) => item.id === id);

    // Real discount from the prices instead of a hard-coded 30%
    const old = Number(deletedPrice);
    const now = Number(currentPrice);
    const discount = old > now && now >= 0 ? Math.round((1 - now / old) * 100) : 0;

    const toggleFavorite = () => {
        if (isFavorite) {
            dispatch(removeFavorite(id));
        } else {
            dispatch(addFavorite({ id, image, name, deletedPrice, currentPrice }));
        }
    };

    const handleAddToCart = () => {
        dispatch(
            addProduct({
                id,
                name,
                price: currentPrice,
                image,
            })
        );
    };

    return (
        <div className="col-sm-6 col-lg-4">
            <article className="offer-card">
                <div className="offer-media">
                    <img src={image} alt={name} loading="lazy" />

                    {discount > 0 && <span className="offer-badge">Save {discount}%</span>}

                    <button
                        type="button"
                        className={`offer-heart ${isFavorite ? 'favorited' : ''}`}
                        onClick={toggleFavorite}
                        aria-pressed={isFavorite}
                        aria-label={isFavorite ? `Remove ${name} from favorites` : `Add ${name} to favorites`}
                    >
                        {isFavorite ? <FaHeart /> : <FaRegHeart />}
                    </button>
                </div>

                <div className="offer-body">
                    <h3 className="offer-name">{name}</h3>

                    <p className="offer-prices">
                        <span className="offer-now">{currentPrice} EGP</span>
                        {deletedPrice ? <del className="offer-old">{deletedPrice} EGP</del> : null}
                    </p>

                    <button type="button" className="btn btn-primary offer-add" onClick={handleAddToCart}>
                        Add to cart
                    </button>
                </div>
            </article>
        </div>
    );
};

export default OfferCard;