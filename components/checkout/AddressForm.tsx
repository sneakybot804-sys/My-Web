'use client';

import { useState } from 'react';
import { Building2, CheckCircle2, Home, Map as MapIcon, MapPin, Phone, Route, User } from 'lucide-react';
import { INDIAN_STATES } from '@/data/indianStates';
import { PIN_RE, digitsOnly, type CheckoutValues, type FieldErrors, type FieldName } from '@/lib/checkoutValidation';
import AddressTypeSelector from './AddressTypeSelector';
import Field from './Field';

interface AddressFormProps {
  values: CheckoutValues;
  errors: FieldErrors;
  onChange: <K extends keyof CheckoutValues>(field: K, value: CheckoutValues[K]) => void;
  onBlur: (field: FieldName) => void;
}

export default function AddressForm({ values, errors, onChange, onBlur }: AddressFormProps) {
  // Frontend demo only: a valid PIN gets a simulated, clearly labelled result. No courier lookup happens.
  const [pinChecked, setPinChecked] = useState(false);

  const text = (field: FieldName, extra: Record<string, string | number | undefined> = {}) => ({
    id: `co-${field}`,
    value: values[field],
    'aria-invalid': !!errors[field],
    'aria-describedby': errors[field] ? `co-${field}-error` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange(field, e.target.value),
    onBlur: () => onBlur(field),
    ...extra,
  });

  const checkPin = () => {
    onBlur('pincode');
    setPinChecked(PIN_RE.test(values.pincode));
  };

  return (
    <section className='co-card' aria-labelledby='co-address-title'>
      <h2 id='co-address-title'>Delivery Address</h2>
      <p className='co-sub'>Enter the address where you want your order to be delivered.</p>

      <div className='co-grid'>
        <Field id='co-fullName' label='Full Name *' icon={User} error={errors.fullName}>
          <input {...text('fullName')} autoComplete='name' placeholder='Enter full name' />
        </Field>

        <Field id='co-phone' label='Mobile Number *' icon={Phone} error={errors.phone}>
          <input
            {...text('phone')}
            type='tel'
            inputMode='numeric'
            autoComplete='tel-national'
            maxLength={10}
            placeholder='Enter mobile number'
            onChange={(e) => onChange('phone', digitsOnly(e.target.value, 10))}
          />
        </Field>

        <Field id='co-pincode' label='Pincode *' icon={MapPin} error={errors.pincode}>
          <input
            {...text('pincode')}
            inputMode='numeric'
            autoComplete='postal-code'
            maxLength={6}
            placeholder='Enter 6-digit PIN code'
            onChange={(e) => {
              onChange('pincode', digitsOnly(e.target.value, 6));
              setPinChecked(false);
            }}
          />
          <button type='button' className='co-pin-btn' onClick={checkPin}>CHECK</button>
        </Field>

        <Field id='co-house' label='House / Flat No. *' icon={Home} error={errors.house}>
          <input {...text('house')} autoComplete='address-line1' placeholder='House / Flat / Building' />
        </Field>

        <Field id='co-area' label='Area / Street *' icon={Route} error={errors.area}>
          <input {...text('area')} autoComplete='address-line2' placeholder='Area / Street' />
        </Field>

        <Field id='co-landmark' label='Landmark (Optional)' icon={MapPin}>
          <input
            id='co-landmark'
            value={values.landmark}
            placeholder='Nearby landmark'
            onChange={(e) => onChange('landmark', e.target.value)}
          />
        </Field>

        <Field id='co-city' label='City *' icon={Building2} error={errors.city}>
          <input {...text('city')} autoComplete='address-level2' placeholder='City' />
        </Field>

        <Field id='co-state' label='State *' icon={MapIcon} error={errors.state}>
          <select
            id='co-state'
            value={values.state}
            autoComplete='address-level1'
            aria-invalid={!!errors.state}
            aria-describedby={errors.state ? 'co-state-error' : undefined}
            onChange={(e) => onChange('state', e.target.value)}
            onBlur={() => onBlur('state')}
          >
            <option value=''>Select state</option>
            {INDIAN_STATES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </Field>
      </div>

      {pinChecked && (
        <p className='co-ok' role='status'>
          <CheckCircle2 size={15} aria-hidden /> Delivery available to {values.pincode}, estimated 3–5 days. <span className='muted'>Demo result, not a live courier check.</span>
        </p>
      )}

      <AddressTypeSelector value={values.addressType} onChange={(v) => onChange('addressType', v)} />

      <label className='co-check'>
        <input type='checkbox' checked={values.saveAddress} onChange={(e) => onChange('saveAddress', e.target.checked)} />
        <span>
          Save this address for future orders
          <small className='muted'> Saved on this device only, not to an account.</small>
        </span>
      </label>
    </section>
  );
}
