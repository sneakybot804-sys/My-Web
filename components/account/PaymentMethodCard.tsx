'use client';

import { MoreVertical, Pencil, CheckCircle2, Building2, Wallet } from 'lucide-react';
import { type PaymentMethod } from '@/lib/payments';
import ActionMenu from '@/components/account/ActionMenu';

interface PaymentMethodCardProps {
  method: PaymentMethod;
  onEdit: (method: PaymentMethod) => void;
  onDelete: (id: string) => void;
  onSetDefault: (id: string) => void;
}

/** Brand-accurate provider logo tile per payment type. */
function ProviderLogo({ method }: { method: PaymentMethod }) {
  if (method.type === 'upi') {
    return (
      <div className="pm-logo" aria-hidden>
        <svg viewBox="0 0 48 48" width="32" height="32">
          <rect width="48" height="48" rx="8" fill="#f4f4f4"/>
          <text x="24" y="30" textAnchor="middle" fontSize="16" fontWeight="900" fill="#3D8F37">UPI</text>
          <path d="M36 14 L40 14 L32 26 L36 26 Z" fill="#E8532E"/>
        </svg>
      </div>
    );
  }
  if (method.type === 'card') {
    if (method.network === 'visa') {
      return (
        <div className="pm-logo" aria-hidden>
          <svg viewBox="0 0 48 48" width="32" height="32">
            <rect width="48" height="48" rx="8" fill="#f4f4f4"/>
            <text x="24" y="30" textAnchor="middle" fontSize="14" fontWeight="900" fontStyle="italic" fill="#1A1F71">VISA</text>
          </svg>
        </div>
      );
    }
    if (method.network === 'mastercard') {
      return (
        <div className="pm-logo" aria-hidden>
          <svg viewBox="0 0 48 48" width="32" height="32">
            <rect width="48" height="48" rx="8" fill="#f4f4f4"/>
            <circle cx="20" cy="24" r="10" fill="#EB001B"/>
            <circle cx="28" cy="24" r="10" fill="#F79E1B"/>
            <path d="M24 17 L24 31 A10 10 0 0 1 24 17 Z" fill="#FF5F00" opacity="0.7"/>
          </svg>
        </div>
      );
    }
    if (method.network === 'rupay') {
      return (
        <div className="pm-logo" aria-hidden>
          <svg viewBox="0 0 48 48" width="32" height="32">
            <rect width="48" height="48" rx="8" fill="#f4f4f4"/>
            <text x="24" y="30" textAnchor="middle" fontSize="11" fontWeight="900" fill="#097939">RuPay</text>
          </svg>
        </div>
      );
    }
    if (method.network === 'amex') {
      return (
        <div className="pm-logo" aria-hidden>
          <svg viewBox="0 0 48 48" width="32" height="32">
            <rect width="48" height="48" rx="8" fill="#2E77BC"/>
            <text x="24" y="28" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fff">AMEX</text>
          </svg>
        </div>
      );
    }
    return (
      <div className="pm-logo" aria-hidden>
        <svg viewBox="0 0 48 48" width="32" height="32">
          <rect width="48" height="48" rx="8" fill="#f4f4f4"/>
          <text x="24" y="28" textAnchor="middle" fontSize="10" fontWeight="900" fill="#8C1CC9">DISCOVER</text>
        </svg>
      </div>
    );
  }
  if (method.type === 'netbanking') {
    return (
      <div className="pm-logo" aria-hidden>
        <Building2 size={22} color="#1f6fd1" />
      </div>
    );
  }
  if (method.type === 'wallet') {
    const label = method.label.toLowerCase();
    if (label.includes('phonepe')) {
      return (
        <div className="pm-logo" aria-hidden>
          <svg viewBox="0 0 48 48" width="32" height="32">
            <rect width="48" height="48" rx="8" fill="#5F259F"/>
            <text x="24" y="30" textAnchor="middle" fontSize="14" fontWeight="900" fill="#fff">पे</text>
          </svg>
        </div>
      );
    }
    if (label.includes('paytm')) {
      return (
        <div className="pm-logo" aria-hidden>
          <svg viewBox="0 0 48 48" width="32" height="32">
            <rect width="48" height="48" rx="8" fill="#00B9F1"/>
            <text x="24" y="30" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fff">Paytm</text>
          </svg>
        </div>
      );
    }
    if (label.includes('amazon')) {
      return (
        <div className="pm-logo" aria-hidden>
          <svg viewBox="0 0 48 48" width="32" height="32">
            <rect width="48" height="48" rx="8" fill="#131921"/>
            <text x="24" y="30" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FF9900">a</text>
          </svg>
        </div>
      );
    }
    return (
      <div className="pm-logo" aria-hidden>
        <Wallet size={22} color="#8C4DF2" />
      </div>
    );
  }
  return (
    <div className="pm-logo" aria-hidden>
      <CheckCircle2 size={22} color="#1b8a4b" />
    </div>
  );
}

export default function PaymentMethodCard({ method, onEdit, onDelete, onSetDefault }: PaymentMethodCardProps) {
  return (
    <article className={`pm-method${method.isDefault ? ' is-default' : ''}`}>
      <ProviderLogo method={method} />
      <div className="pm-info">
        <div className="pm-label">{method.label}</div>
        {method.subLabel && <div className="pm-sublabel">{method.subLabel}</div>}
        {method.description && <div className="pm-desc">{method.description}</div>}
        {method.expiry && <div className="pm-desc">Expires {method.expiry}</div>}
      </div>
      {method.isDefault && (
        <span className="pm-badge-default"><CheckCircle2 size={12} aria-hidden /> Default</span>
      )}
      <div className="pm-actions">
        <button type="button" className="pm-btn-edit" onClick={() => onEdit(method)}>
          <Pencil size={14} aria-hidden /> Edit
        </button>
        <ActionMenu
          label={`More actions for ${method.label}`}
          items={[
            {
              label: 'Set as default',
              onSelect: () => onSetDefault(method.id),
            },
            {
              label: 'Delete',
              danger: true,
              onSelect: () => {
                onDelete(method.id);
              },
            },
          ]}
        />
      </div>
    </article>
  );
}
