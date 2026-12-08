'use client';

import { Mail, Phone } from 'lucide-react';
import { digitsOnly, type CheckoutValues, type FieldErrors, type FieldName } from '@/lib/checkoutValidation';
import Field from './Field';

interface ContactFormProps {
  values: CheckoutValues;
  errors: FieldErrors;
  onChange: <K extends keyof CheckoutValues>(field: K, value: CheckoutValues[K]) => void;
  onBlur: (field: FieldName) => void;
}

export default function ContactForm({ values, errors, onChange, onBlur }: ContactFormProps) {
  return (
    <section className='co-card' aria-labelledby='co-contact-title'>
      <h2 id='co-contact-title'>Contact Information</h2>
      <p className='co-sub'>We&apos;ll use this number and email to send order updates.</p>

      <div className='co-grid'>
        <Field id='co-contactPhone' label='Mobile Number *' icon={Phone} error={errors.contactPhone}>
          <input
            id='co-contactPhone'
            type='tel'
            inputMode='numeric'
            autoComplete='tel-national'
            maxLength={10}
            placeholder='Enter 10-digit mobile number'
            value={values.contactPhone}
            aria-invalid={!!errors.contactPhone}
            aria-describedby={errors.contactPhone ? 'co-contactPhone-error' : undefined}
            onChange={(e) => onChange('contactPhone', digitsOnly(e.target.value, 10))}
            onBlur={() => onBlur('contactPhone')}
          />
        </Field>

        <Field id='co-email' label='Email Address (Optional)' icon={Mail} error={errors.email}>
          <input
            id='co-email'
            type='email'
            autoComplete='email'
            placeholder='you@example.com'
            value={values.email}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'co-email-error' : undefined}
            onChange={(e) => onChange('email', e.target.value)}
            onBlur={() => onBlur('email')}
          />
        </Field>
      </div>
    </section>
  );
}
