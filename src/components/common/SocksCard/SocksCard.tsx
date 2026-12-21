import { Link } from 'react-router-dom';
import { getImageUrl } from 'services/config';
import { FaHeart, FaRegHeart } from 'react-icons/fa';
import { useAppDispatch, useAppSelector } from 'app/hooks';
import { addFavorite, removeFavorite } from 'features/favorites/favSlice';
import './SocksCard.css';

const LOW_STOCK = 5;

export type CartPayload = {
  id: string;
  name: string;
  image: string;
  newPrice: number;
};

type SocksCardProps = {
  id: string;
  name: string;
  image: string;
  newPrice?: number;
  deletedPrice?: number;
  stock?: number;
  index?: number;
  colClassName?: string;
  onAddToCart?: (item: CartPayload) => void;
  // أسماء قديمة، لسه مقبولة عشان الصفحات التانية (Offers/FavPage...) ما تتكسرش
  currentPrice?: number;
  price?: number;
};

export default function SocksCard({
  id,
  name,
  image,
  newPrice,
  currentPrice,
  price: priceProp,
  deletedPrice,
  stock,
  index = 0,
  colClassName = 'col-6 col-md-4 col-lg-3',
  onAddToCart,
}: SocksCardProps) {
  const price = Number(newPrice ?? currentPrice ?? priceProp);
  const oldPrice = Number(deletedPrice);
  const hasDiscount = oldPrice > 0 && oldPrice > price;
  const discount = hasDiscount ? Math.round((1 - price / oldPrice) * 100) : 0;

  const stockNumber = Number(stock);
  const outOfStock = stock !== undefined && stock !== null && stockNumber === 0;
  const lowStock = !outOfStock && stockNumber > 0 && stockNumber <= LOW_STOCK;

  const dispatch = useAppDispatch();
  const isFav = useAppSelector((state) =>
    state.favorites.favoriteItems.some((item) => item.id === id)
  );

  const toggleFav = () => {
    if (isFav) {
      dispatch(removeFavorite(id));
    } else {
      dispatch(
        addFavorite({
          id,
          name,
          image: getImageUrl(image),
          currentPrice: price,
          addedAt: new Date().toISOString(),
        })
      );
    }
  };

  return (
    <div className={`d-flex ${colClassName}`}>
      <article
        className={`socks-card soft-in${outOfStock ? ' is-out' : ''}`}
        style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
      >
        <Link to={`/product/${id}`} className="socks-card-link" aria-label={name}>
          <div className="socks-card-media">
            <img src={getImageUrl(image)} alt={name} loading="lazy" />
            {hasDiscount && !outOfStock && (
              <span className="socks-badge socks-badge-sale">-{discount}%</span>
            )}
            {outOfStock && <span className="socks-badge socks-badge-out">Out of stock</span>}
            {lowStock && <span className="socks-badge socks-badge-low">Only {stockNumber} left</span>}
            <button
              type="button"
              className={`socks-fav ${isFav ? 'on' : ''}`}
              onClick={(e) => {
                e.preventDefault(); // عشان الكارت كله لينك
                e.stopPropagation();
                toggleFav();
              }}
              aria-label={isFav ? `Remove ${name} from favorites` : `Add ${name} to favorites`}
              aria-pressed={isFav}
            >
              {isFav ? <FaHeart /> : <FaRegHeart />}
            </button>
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
      </article>
    </div>
  );
}