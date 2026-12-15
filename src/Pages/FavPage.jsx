// FavPage.js
import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { removeFavorite } from '../Rtk/Slices/favSlice';

const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString('ar-EG', {
        year: 'numeric',
        month: 'long',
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
    <section className="fav mt-5">
      <div className="container">
        {favoriteItems.length === 0 ? (
          <p className="fs-5 text-center">لم تتم إضافة أي منتجات إلى المفضلة بعد.</p>
        ) : (
          <>
            {/* عناوين الأعمدة مرة واحدة بدل ما تتكرر مع كل منتج */}
            <div className="row g-3 d-none d-lg-flex fw-bold border-bottom pb-2 mb-3">
              <div className="col-lg-3">المنتج</div>
              <div className="col-lg-3">اسم المنتج</div>
              <div className="col-lg-3">السعر</div>
              <div className="col-lg-3">تاريخ الإضافة</div>
            </div>

            {favoriteItems.map((item) => (
              <div
                key={item.id}
                className="row g-3 align-items-center justify-content-between border-bottom pb-3 mb-3"
              >
                <div className="col-md-6 col-lg-3">
                  <div className="d-flex align-items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleRemove(item.id)}
                      className="btn_exit p-1"
                      aria-label="إزالة من المفضلة"
                    >
                      x
                    </button>
                    <Link to={`/product/${item.id}`}>
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        style={{ width: '90px', height: '90px', objectFit: 'cover' }}
                      />
                    </Link>
                  </div>
                </div>

                <div className="col-md-6 col-lg-3">
                  <h4 className="d-lg-none">اسم المنتج</h4>
                  <Link to={`/product/${item.id}`} className="productname">
                    {item.name}
                  </Link>
                </div>

                <div className="col-md-6 col-lg-3">
                  <h4 className="d-lg-none">السعر</h4>
                  <span>{item.currentPrice} جنيه</span>
                </div>

                <div className="col-md-6 col-lg-3">
                  <h4 className="d-lg-none">تاريخ الإضافة</h4>
                  <p className="mb-0">{formatDate(item.addedAt)}</p>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </section>
  );
}