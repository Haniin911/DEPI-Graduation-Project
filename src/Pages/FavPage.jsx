// FavPage.js
import React from 'react';
import './Css/FavPage.css';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { removeFavorite } from '../Rtk/Slices/favSlice';
import { Reveal, StaggerGrid, StaggerItem } from '../components/MotionKit';

const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : '—';

export default function FavPage() {
  const dispatch = useDispatch();
  const favoriteItems = useSelector((state) => state.favorites.favoriteItems);

  const handleRemove = (id) => {
    dispatch(removeFavorite(id));
  };

  return (
    <section className="fav">
      <div className="container">
        <Reveal>
          <h1 className="fav-head">
            <span className="gradient-text">Your favorites</span>
            {favoriteItems.length > 0 && (
              <span className="fav-count">
                {favoriteItems.length} {favoriteItems.length === 1 ? 'item' : 'items'}
              </span>
            )}
          </h1>
        </Reveal>

        {favoriteItems.length === 0 ? (
          <Reveal>
            <div className="fav-empty">
              <div className="fav-empty-icon" aria-hidden="true">♡</div>
              <h2>No favorites yet</h2>
              <p>Tap the heart on any pair of socks and it will show up here.</p>
              <Link to="/" className="btn btn-primary fav-empty-btn">
                Browse socks
              </Link>
            </div>
          </Reveal>
        ) : (
          <StaggerGrid className="fav-list">
            {favoriteItems.map((item) => (
              <StaggerItem key={item.id} className="fav-item">
                <Link to={`/product/${item.id}`} className="fav-thumb">
                  <img src={item.image} alt={item.name} loading="lazy" />
                </Link>

                <div className="fav-info">
                  <Link to={`/product/${item.id}`} className="fav-name">
                    {item.name}
                  </Link>
                  <span className="fav-date">Added {formatDate(item.addedAt)}</span>
                </div>

                <span className="fav-price">{item.currentPrice} EGP</span>

                <button
                  type="button"
                  onClick={() => handleRemove(item.id)}
                  className="fav-remove"
                  aria-label={`Remove ${item.name} from favorites`}
                >
                  ×
                </button>
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </div>
    </section>
  );
}