'use client';

import { useId, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import { normalizeMobile, validateProfile, type Profile, type ProfileErrors } from '@/lib/account';

interface ProfileEditModalProps {
  profile: Profile;
  /** Must return false when the change could not be stored. */
  onSave: (profile: Profile) => boolean;
  onClose: () => void;
}

export default function ProfileEditModal({ profile, onSave, onClose }: ProfileEditModalProps) {
  const id = useId();
  const [values, setValues] = useState({ fullName: profile.fullName, mobile: profile.mobile, email: profile.email });
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next = validateProfile(values);
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    const ok = onSave({ ...profile, fullName: values.fullName.trim(), mobile: values.mobile, email: values.email.trim() });
    if (!ok) setFormError('We could not save your changes. Browser storage may be unavailable.');
  };

  const error = (text?: string) =>
    text ? (
      <p className='co-error' role='alert'><AlertCircle size={13} aria-hidden /> {text}</p>
    ) : null;

  return (
    <Modal open onClose={onClose} title='Edit Profile'>
      <form className='ac-form' onSubmit={submit} noValidate>
        <p className='muted ac-form-note'>Demo account: changes are saved on this device only.</p>

        <div className='ac-field'>
          <label htmlFor={`${id}-name`}>Full name</label>
          <input id={`${id}-name`} value={values.fullName} autoComplete='name' aria-invalid={!!errors.fullName} onChange={(e) => setValues({ ...values, fullName: e.target.value })} />
          {error(errors.fullName)}
        </div>

        <div className='ac-field'>
          <label htmlFor={`${id}-mobile`}>Mobile number</label>
          <input id={`${id}-mobile`} type='tel' inputMode='numeric' value={values.mobile} autoComplete='tel-national' aria-invalid={!!errors.mobile} onChange={(e) => setValues({ ...values, mobile: normalizeMobile(e.target.value) })} />
          {error(errors.mobile)}
        </div>

        <div className='ac-field'>
          <label htmlFor={`${id}-email`}>Email address</label>
          <input id={`${id}-email`} type='email' value={values.email} autoComplete='email' aria-invalid={!!errors.email} onChange={(e) => setValues({ ...values, email: e.target.value })} />
          {error(errors.email)}
        </div>

        {formError && <p className='co-error' role='alert'><AlertCircle size={13} aria-hidden /> {formError}</p>}

        <div className='ac-dialog-actions'>
          <button type='button' className='btn btn-outline' onClick={onClose}>CANCEL</button>
          <button type='submit' className='btn btn-dark'>SAVE CHANGES</button>
        </div>
      </form>
    </Modal>
  );
}
