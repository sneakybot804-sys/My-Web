import type { ReactNode } from 'react';
import { AlertCircle, type LucideIcon } from 'lucide-react';

interface FieldProps {
  id: string;
  label: string;
  icon?: LucideIcon;
  error?: string;
  hint?: string;
  children: ReactNode;
}

/** Label + icon + control + inline error. The control must use `id` and aria-describedby `${id}-error`. */
export default function Field({ id, label, icon: Icon, error, hint, children }: FieldProps) {
  return (
    <div className='co-field'>
      <label htmlFor={id}>{label}</label>
      <div className={`co-input${error ? ' has-error' : ''}`}>
        {Icon && <Icon size={16} aria-hidden />}
        {children}
      </div>
      {hint && !error && <p className='co-hint'>{hint}</p>}
      {error && (
        <p className='co-error' id={`${id}-error`} role='alert'>
          <AlertCircle size={13} aria-hidden /> {error}
        </p>
      )}
    </div>
  );
}
