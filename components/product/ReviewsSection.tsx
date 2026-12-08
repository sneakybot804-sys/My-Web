'use client';

import { useEffect, useState } from 'react';
import SmartImage from '@/components/SmartImage';
import Modal from '@/components/ui/Modal';
import { useShop } from '@/context/ShopContext';
import { type ApiProduct } from '@/data/apiProducts';
import type { ProductDetails, SampleReview } from '@/data/productDetails';
import Lightbox from './Lightbox';
import ReviewForm, { type ReviewInput } from './ReviewForm';
import ReviewSummary from './ReviewSummary';
import Stars from './Stars';

const STORAGE_KEY = 'vyro:reviews:v1';

export default function ReviewsSection({ product, details }: { product: ApiProduct; details: ProductDetails }) {
  const { showToast } = useShop();
  const [local, setLocal] = useState<SampleReview[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const { photos, morePhotos, samples, distribution } = details.reviews;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const all = JSON.parse(raw) as Record<string, SampleReview[]>;
        setLocal(all[String(product.id)] ?? []);
      }
    } catch {
      /* ignore corrupted storage */
    }
  }, [product.id]);

  const submit = (input: ReviewInput) => {
    const review: SampleReview = {
      id: `local-${Date.now()}`,
      name: input.name.trim() || 'Anonymous',
      rating: input.rating,
      title: input.title.trim(),
      body: input.body.trim(),
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    };
    const next = [review, ...local];
    setLocal(next);
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const all = raw ? (JSON.parse(raw) as Record<string, SampleReview[]>) : {};
      all[String(product.id)] = next;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    } catch {
      /* storage may be unavailable */
    }
    setFormOpen(false);
    showToast('Review saved locally (demo)');
  };

  return (
    <section id='reviews' className='reviews' aria-labelledby='reviews-title'>
      <div className='section-head'>
        <h2 id='reviews-title'>Customer Reviews</h2>
        <button type='button' className='btn btn-outline' onClick={() => setFormOpen(true)}>
          Write a Review
        </button>
      </div>

      <ReviewSummary rating={product.rating} count={product.reviews} distribution={distribution} />

      {photos.length > 0 && (
        <div className='cust-photos'>
          <h3>Customer Photos</h3>
          <div className='photo-grid'>
            {photos.map((p, i) => (
              <button key={p.src + i} type='button' className='photo-tile' onClick={() => setLightbox(i)} aria-label={`Open photo: ${p.alt}`}>
                <SmartImage src={p.src} alt='' label='' />
              </button>
            ))}
            {morePhotos > 0 && (
              <button type='button' className='photo-tile photo-more' onClick={() => setMoreOpen(true)}>
                +{morePhotos} More Photos
              </button>
            )}
          </div>
        </div>
      )}

      <div className='review-list'>
        {[...local.map((r) => ({ r, own: true })), ...samples.map((r) => ({ r, own: false }))].map(({ r, own }) => (
          <article key={r.id} className='review'>
            <div className='review-top'>
              <Stars value={r.rating} size={14} />
              <strong>{r.title}</strong>
            </div>
            <p>{r.body}</p>
            <p className='muted note'>
              {r.name} · {r.date} · {own ? 'Your review (saved on this device only)' : 'Sample review'}
            </p>
          </article>
        ))}
      </div>

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title='Write a Review'>
        <ReviewForm onSubmit={submit} />
      </Modal>

      <Modal open={moreOpen} onClose={() => setMoreOpen(false)} title='Customer Photos' size='lg'>
        <div className='photo-grid photo-grid-modal'>
          {photos.map((p, i) => (
            <button key={p.src + i} type='button' className='photo-tile' onClick={() => { setMoreOpen(false); setLightbox(i); }} aria-label={`Open photo: ${p.alt}`}>
              <SmartImage src={p.src} alt='' label='' />
            </button>
          ))}
        </div>
        <p className='muted note'>Only {photos.length} sample photos are available in this demo.</p>
      </Modal>

      {lightbox !== null && <Lightbox images={photos} index={lightbox} onClose={() => setLightbox(null)} onIndex={setLightbox} />}
    </section>
  );
}
