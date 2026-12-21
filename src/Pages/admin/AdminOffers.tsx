import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { FaPen, FaTrashAlt } from 'react-icons/fa';
import { API_URL, getImageUrl } from 'services/config';
import { extractList } from 'utils/extractList';
import { toast } from 'utils/toast';
import type { Offer } from 'types/offer';
import 'styles/admin.css';

const errorText = (err: unknown, fallback: string): string =>
  (axios.isAxiosError(err) && err.response?.data?.error) || fallback;

export default function AdminOffers() {
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [offers, setOffers] = useState<Offer[]>([]);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isEditing = currentId !== null;
  const editing = offers.find((o) => o._id === currentId);

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        setLoading(true);
        setError('');
        const { data } = await axios.get<unknown>(`${API_URL}/offers`, { signal: controller.signal });
        setOffers(extractList<Offer>(data));
      } catch (err) {
        if (axios.isCancel(err)) return;
        console.error('Failed to fetch offers', err);
        setError('Something went wrong while loading the offers.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, []);

  const resetForm = () => {
    setName('');
    setPrice('');
    setImage(null);
    setCurrentId(null);
    setFormError('');
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleImage = (e: ChangeEvent<HTMLInputElement>) => {
    setImage(e.target.files?.[0] ?? null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    setFormError('');

    if (!name.trim() || !price) {
      setFormError('Please enter the offer name and price.');
      return;
    }
    if (!isEditing && !image) {
      setFormError('Please choose an image for the offer.');
      return;
    }

    const fd = new FormData();
    fd.append('name', name.trim());
    fd.append('price', price);
    if (image) fd.append('image', image);

    try {
      setSubmitting(true);
      if (isEditing) {
        const { data } = await axios.put<Offer>(`${API_URL}/offers/${currentId}`, fd);
        setOffers((prev) => prev.map((o) => (o._id === currentId ? data : o)));
        toast('success', 'Offer updated');
      } else {
        const { data } = await axios.post<Offer>(`${API_URL}/offers`, fd);
        setOffers((prev) => [data, ...prev]);
        toast('success', 'Offer added');
      }
      resetForm();
    } catch (err) {
      console.error('Error saving offer:', err);
      setFormError(errorText(err, 'Could not save the offer. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (offer: Offer) => {
    setCurrentId(offer._id);
    setName(offer.name);
    setPrice(String(offer.price));
    setImage(null);
    setFormError('');
    if (fileRef.current) fileRef.current.value = '';
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDelete = async (offer: Offer) => {
    const { isConfirmed } = await Swal.fire({
      title: `Delete "${offer.name}"?`,
      text: 'This cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#7a5ca8',
      confirmButtonText: 'Delete offer',
      cancelButtonText: 'Keep it',
    });
    if (!isConfirmed) return;

    try {
      await axios.delete(`${API_URL}/offers/${offer._id}`);
      setOffers((prev) => prev.filter((o) => o._id !== offer._id));
      if (offer._id === currentId) resetForm();
      toast('success', 'Offer deleted');
    } catch (err) {
      console.error('Error deleting offer:', err);
      toast('error', errorText(err, 'Could not delete the offer'));
    }
  };

  return (
    <section>
      <div className="admin-head">
        <h1 className="admin-title">Offers</h1>
        {!loading && !error && (
          <span className="admin-count">
            {offers.length} {offers.length === 1 ? 'offer' : 'offers'}
          </span>
        )}
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="admin-form">
        <div className="admin-form-top">
          <h2>{isEditing ? 'Edit offer' : 'Add a new offer'}</h2>
          {isEditing && (
            <button type="button" className="admin-ghost" onClick={resetForm}>Cancel editing</button>
          )}
        </div>

        <div className="admin-fields">
          <div>
            <label htmlFor="offerName" className="form-label">Offer name *</label>
            <input id="offerName" type="text" className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>

          <div>
            <label htmlFor="offerPrice" className="form-label">Price (EGP) *</label>
            <input id="offerPrice" type="number" min="0" step="any" className="form-control" value={price} onChange={(e) => setPrice(e.target.value)} required />
          </div>

          <div className="admin-wide">
            <label htmlFor="offerImage" className="form-label">Image{!isEditing && ' *'}</label>
            <div className="admin-file">
              {isEditing && editing?.image && <img src={getImageUrl(editing.image)} alt="Current" />}
              <input ref={fileRef} id="offerImage" type="file" accept="image/*" className="form-control" onChange={handleImage} />
            </div>
            {isEditing && <small className="admin-hint">Leave empty to keep the current image.</small>}
          </div>
        </div>

        {formError && <p className="admin-error" role="alert">{formError}</p>}

        <button type="submit" className="admin-btn" disabled={submitting}>
          {submitting ? (isEditing ? 'Saving…' : 'Adding…') : isEditing ? 'Save changes' : 'Add offer'}
        </button>
      </form>

      {loading && <p className="admin-note" role="status">Loading offers…</p>}
      {error && <p className="admin-error" role="alert">{error}</p>}
      {!loading && !error && offers.length === 0 && (
        <p className="admin-note">No offers yet. Add the first one above.</p>
      )}

      <div className="admin-prod-list">
        {offers.map((offer) => (
          <article key={offer._id} className="admin-prod">
            <img src={getImageUrl(offer.image)} alt={offer.name} loading="lazy" />
            <div className="admin-prod-body">
              <h3>{offer.name}</h3>
              <div className="admin-prod-meta"><span>{offer.price} EGP</span></div>
              <div className="admin-actions">
                <button type="button" className="admin-ghost" onClick={() => handleEdit(offer)}>
                  <FaPen aria-hidden="true" /> Edit
                </button>
                <button type="button" className="admin-ghost danger" onClick={() => handleDelete(offer)}>
                  <FaTrashAlt aria-hidden="true" /> Delete
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}