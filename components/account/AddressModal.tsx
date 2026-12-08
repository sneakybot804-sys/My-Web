'use client';

import { useId, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import { INDIAN_STATES } from '@/data/indianStates';
import { digitsOnly, type AddressType } from '@/lib/checkoutValidation';
import { normalizeMobile, validateAddress, type AddressErrors, type AddressRecord, type AddressValues } from '@/lib/account';

const TYPES: AddressType[] = ['Home', 'Work', 'Other'];

interface AddressModalProps {
  /** When set, the form edits this address. */
  editing?: AddressRecord;
  defaultName: string;
  defaultMobile: string;
  /** Must return false when the address could not be stored. */
  onSave: (values: AddressValues) => boolean;
  onClose: () => void;
}

export default function AddressModal({ editing, defaultName, defaultMobile, onSave, onClose }: AddressModalProps) {
  const id = useId();
  const [values, setValues] = useState<AddressValues>(() =>
    editing
      ? { ...editing }
      : { type: 'Home', fullName: defaultName, mobile: defaultMobile, pincode: '', house: '', area: '', landmark: '', city: '', state: '', isDefault: false },
  );
  const [errors, setErrors] = useState<AddressErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const set = <K extends keyof AddressValues>(key: K, value: AddressValues[K]) => setValues((prev) => ({ ...prev, [key]: value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next = validateAddress(values);
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    const ok = onSave({
      ...values,
      fullName: values.fullName.trim(),
      house: values.house.trim(),
      area: values.area.trim(),
      landmark: values.landmark.trim(),
      city: values.city.trim(),
    });
    if (!ok) setFormError('We could not save this address. Browser storage may be unavailable.');
  };

  const error = (key: keyof AddressErrors) =>
    errors[key] ? <p className='co-error' role='alert'><AlertCircle size={13} aria-hidden /> {errors[key]}</p> : null;

  const field = (key: keyof AddressErrors, label: string, input: React.ReactNode) => (
    <div className='ac-field'>
      <label htmlFor={`${id}-${key}`}>{label}</label>
      {input}
      {error(key)}
    </div>
  );

  return (
    <Modal open onClose={onClose} title={editing ? 'Edit Address' : 'Add New Address'} size='lg'>
      <form className='ac-form' onSubmit={submit} noValidate>
        <p className='muted ac-form-note'>Saved on this device only (demo account).</p>

        <div className='ac-form-grid'>
          {field('fullName', 'Full name *', <input id={`${id}-fullName`} value={values.fullName} autoComplete='name' aria-invalid={!!errors.fullName} onChange={(e) => set('fullName', e.target.value)} />)}
          {field('mobile', 'Mobile number *', <input id={`${id}-mobile`} type='tel' inputMode='numeric' value={values.mobile} autoComplete='tel-national' aria-invalid={!!errors.mobile} onChange={(e) => set('mobile', normalizeMobile(e.target.value))} />)}
          {field('pincode', 'PIN code *', <input id={`${id}-pincode`} inputMode='numeric' maxLength={6} value={values.pincode} autoComplete='postal-code' aria-invalid={!!errors.pincode} onChange={(e) => set('pincode', digitsOnly(e.target.value, 6))} />)}
          {field('house', 'House / Flat no. *', <input id={`${id}-house`} value={values.house} autoComplete='address-line1' aria-invalid={!!errors.house} onChange={(e) => set('house', e.target.value)} />)}
          {field('area', 'Area / Street *', <input id={`${id}-area`} value={values.area} autoComplete='address-line2' aria-invalid={!!errors.area} onChange={(e) => set('area', e.target.value)} />)}
          <div className='ac-field'>
            <label htmlFor={`${id}-landmark`}>Landmark (optional)</label>
            <input id={`${id}-landmark`} value={values.landmark} onChange={(e) => set('landmark', e.target.value)} />
          </div>
          {field('city', 'City *', <input id={`${id}-city`} value={values.city} autoComplete='address-level2' aria-invalid={!!errors.city} onChange={(e) => set('city', e.target.value)} />)}
          {field(
            'state',
            'State *',
            <select id={`${id}-state`} value={values.state} autoComplete='address-level1' aria-invalid={!!errors.state} onChange={(e) => set('state', e.target.value)}>
              <option value=''>Select state</option>
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>,
          )}
        </div>

        <fieldset className='ac-types'>
          <legend>Address type</legend>
          <div role='radiogroup' aria-label='Address type'>
            {TYPES.map((t) => (
              <label key={t} className={`ac-type${values.type === t ? ' is-selected' : ''}`}>
                <input type='radio' name={`${id}-type`} value={t} checked={values.type === t} onChange={() => set('type', t)} />
                {t}
              </label>
            ))}
          </div>
        </fieldset>

        <label className='ac-check'>
          <input type='checkbox' checked={values.isDefault} onChange={(e) => set('isDefault', e.target.checked)} />
          Make this my default address
        </label>

        {formError && <p className='co-error' role='alert'><AlertCircle size={13} aria-hidden /> {formError}</p>}

        <div className='ac-dialog-actions'>
          <button type='button' className='btn btn-outline' onClick={onClose}>CANCEL</button>
          <button type='submit' className='btn btn-dark'>{editing ? 'SAVE CHANGES' : 'SAVE ADDRESS'}</button>
        </div>
      </form>
    </Modal>
  );
}
