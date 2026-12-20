import { Link } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from 'app/hooks';
import { removeFavorite } from 'features/favorites/favSlice';
import './FavPage.css';

const formatDate = (iso?: string): string =>
  iso
    ? new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
    : '—';

export default function FavPage() {
  const dispatch = useAppDispatch();
  const favoriteItems = useAppSelector((state) => state.favorites.favoriteItems);

  return (
    <section className="fav soft-in">
      <Container>
        <h1 className="fav-head">
          Your favorites
          {favoriteItems.length > 0 && (
            <span className="fav-count">
              {favoriteItems.length} {favoriteItems.length === 1 ? 'item' : 'items'}
            </span>
          )}
        </h1>

        {favoriteItems.length === 0 ? (
          <div className="fav-empty">
            <h2>No favorites yet</h2>
            <p>Tap the heart on any pair of socks and it will show up here.</p>
            <Link to="/category/all" className="fav-empty-btn">Browse socks</Link>
          </div>
        ) : (
          <div className="fav-list">
            {favoriteItems.map((item) => (
              <div key={item.id} className="fav-item">
                <Link to={`/product/${item.id}`} className="fav-thumb">
                  <img src={item.image} alt={item.name} loading="lazy" />
                </Link>

                <div className="fav-info">
                  <Link to={`/product/${item.id}`} className="fav-name">{item.name}</Link>
                  <span className="fav-date">Added {formatDate(item.addedAt)}</span>
                </div>

                <span className="fav-price">{item.currentPrice} EGP</span>

                <button
                  type="button"
                  onClick={() => dispatch(removeFavorite(item.id))}
                  className="fav-remove"
                  aria-label={`Remove ${item.name} from favorites`}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}