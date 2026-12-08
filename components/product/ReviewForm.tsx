'use client';

import { useId, useState } from 'react';
import { AlertCircle, Star } from 'lucide-react';

export interface ReviewInput {
  rating: number;
  title: string;
  body: string;
  name: string;
}

interface Errors {
  rating?: string;
  title?: string;
  body?: string;
}

export default function ReviewForm({ onSubmit }: { onSubmit: (review: ReviewInput) => void }) {
  const id = useId();
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [name, setName] = useState('');
  const [errors, setErrors] = useState<Errors>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (rating < 1) next.rating = 'Please choose a star rating.';
    if (!title.trim()) next.title = 'Please add a review title.';
    if (body.trim().length < 10) next.body = 'Please write at least 10 characters.';
    setErrors(next);
    if (Object.keys(next).length === 0) onSubmit({ rating, title, body, name });
  };

  const error = (text?: string) =>
    text ? (
      <p className='field-error' role='alert'>
        <AlertCircle size={14} aria-hidden /> {text}
      </p>
    ) : null;

  return (
    <form className='review-form' onSubmit={submit} noValidate>
      <p className='muted note'>Demo only: your review is saved on this device and is not sent to a server.</p>

      <fieldset>
        <legend>Your rating</legend>
        <div className='star-input' role='radiogroup' aria-label='Star rating'>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type='button' role='radio' aria-checked={rating === n} aria-label={`${n} ${n === 1 ? 'star' : 'stars'}`} onClick={() => setRating(n)}>
              <Star size={28} fill={n <= rating ? 'currentColor' : 'none'} />
            </button>
          ))}
        </div>
        {error(errors.rating)}
      </fieldset>

      <div className='form-row'>
        <label htmlFor={`${id}-title`}>Review title</label>
        <input id={`${id}-title`} value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} aria-invalid={!!errors.title} />
        {error(errors.title)}
      </div>

      <div className='form-row'>
        <label htmlFor={`${id}-body`}>Your review</label>
        <textarea id={`${id}-body`} rows={4} value={body} maxLength={1000} onChange={(e) => setBody(e.target.value)} aria-invalid={!!errors.body} />
        {error(errors.body)}
      </div>

      <div className='form-row'>
        <label htmlFor={`${id}-name`}>Display name (optional)</label>
        <input id={`${id}-name`} value={name} maxLength={40} onChange={(e) => setName(e.target.value)} autoComplete='nickname' />
      </div>

      <button type='submit' className='btn btn-dark btn-block'>SUBMIT REVIEW</button>
    </form>
  );
}
