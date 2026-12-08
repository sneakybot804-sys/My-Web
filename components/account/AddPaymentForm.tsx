'use client';

import { useCallback, useState } from 'react';
import { Lock, CreditCard, Smartphone, Building2, Wallet } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import {
  loadPaymentMethods,
  savePaymentMethods,
  newPaymentId,
  type PaymentMethod,
} from '@/lib/payments';

type PaymentTab = 'card' | 'upi' | 'netbanking' | 'wallet';

const TABS: Array<{ value: PaymentTab; label: string; icon: typeof CreditCard }> = [
  { value: 'card', label: 'Credit / Debit Card', icon: CreditCard },
  { value: 'upi', label: 'UPI', icon: Smartphone },
  { value: 'netbanking', label: 'Net Banking', icon: Building2 },
  { value: 'wallet', label: 'Wallets', icon: Wallet },
];

const NETWORKS = ['visa', 'mastercard', 'rupay', 'amex', 'discover'];

interface AddPaymentFormProps {
  onSaved: () => void;
  onError: () => void;
}

interface FormState {
  cardNumber: string;
  expiry: string;
  cvv: string;
  nameOnCard: string;
  upiId: string;
  bank: string;
  accountHolderName: string;
  wallet: string;
  saveCard: boolean;
}

const initialFormData: FormState = {
  cardNumber: '',
  expiry: '',
  cvv: '',
  nameOnCard: '',
  upiId: '',
  bank: '',
  accountHolderName: '',
  wallet: '',
  saveCard: true,
};

export default function AddPaymentForm({ onSaved, onError }: AddPaymentFormProps) {
  const { showToast } = useShop();
  const [tab, setTab] = useState<PaymentTab>('card');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState(initialFormData);

  const setField = useCallback((key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      if (next[key]) delete next[key];
      return next;
    });
  }, []);

  const clearErrors = useCallback(() => setErrors({}), []);

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};

    if (tab === 'card') {
      const digits = formData.cardNumber.replace(/\s/g, '');
      if (!/^\d{13,19}$/.test(digits)) {
        nextErrors.cardNumber = 'Please enter a valid card number';
      }
      if (!/^\d{2}\/\d{2}$/.test(formData.expiry)) {
        nextErrors.expiry = 'Please use MM/YY format';
      }
      if (!/^\d{3,4}$/.test(formData.cvv)) {
        nextErrors.cvv = 'Please enter a valid CVV';
      }
      if (!formData.nameOnCard.trim()) {
        nextErrors.nameOnCard = 'Name on card is required';
      }
    } else if (tab === 'upi') {
      if (!/^[a-zA-Z0-9._-]+@[a-zA-Z]+$/.test(formData.upiId)) {
        nextErrors.upiId = 'Please enter a valid UPI ID';
      }
    } else if (tab === 'netbanking') {
      if (!formData.bank) {
        nextErrors.bank = 'Please select a bank';
      }
      if (!formData.accountHolderName.trim()) {
        nextErrors.accountHolderName = 'Account holder name is required';
      }
    } else if (tab === 'wallet') {
      if (!formData.wallet) {
        nextErrors.wallet = 'Please select a wallet';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    if (!validate()) return;

    setSubmitting(true);

    let network: PaymentMethod['network'];
    if (tab === 'card') {
      const digits = formData.cardNumber.replace(/\s/g, '');
      network = detectCardNetwork(digits);
    }

    const method: PaymentMethod = {
      id: newPaymentId(),
      type: tab,
      label:
        tab === 'card'
          ? `${formData.nameOnCard.trim()} Card`
          : tab === 'upi'
            ? 'UPI'
            : tab === 'netbanking'
              ? `${formData.bank} Net Banking`
              : `${formData.wallet} Wallet`,
      subLabel:
        tab === 'card'
          ? `•••• ${formData.cardNumber.replace(/\s/g, '').slice(-4)}`
          : tab === 'upi'
            ? formData.upiId
            : tab === 'netbanking'
              ? formData.accountHolderName
              : formData.wallet,
      description:
        tab === 'card'
          ? `Expires ${formData.expiry}`
          : tab === 'upi'
            ? 'Pay instantly using UPI'
            : tab === 'netbanking'
              ? 'Pay using your bank account'
              : 'Wallet balance will be used at checkout',
      expiry: tab === 'card' ? formData.expiry : undefined,
      network,
      isDefault: false,
      createdAt: new Date().toISOString(),
    };

    const ok = savePaymentMethods([...loadPaymentMethods(), method]);
    setSubmitting(false);

    if (ok) {
      showToast('Payment method added successfully');
      setFormData(initialFormData);
      onSaved();
    } else {
      onError();
    }
  };

  const tryTabSave = (e: React.MouseEvent | null) => {
    if (e) e.preventDefault();
    const event = new Event('submit', { cancelable: true, bubbles: true });
    document.querySelector('.pm-form')?.dispatchEvent(event);
  };

  return (
    <section className="pm-card add-pm-card" aria-labelledby="pm-add-title">
      <div className="pm-add-head">
        <h2 id="pm-add-title">Add New Payment Method</h2>
        <p className="muted">Choose a payment method to add to your account.</p>
      </div>

      <div className="pm-tabs">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.value}
              type="button"
              className={`pm-tab ${tab === t.value ? 'is-active' : ''}`}
              onClick={() => { setTab(t.value); clearErrors(); }}
            >
              <Icon size={16} aria-hidden />
              {t.label}
            </button>
          );
        })}
      </div>

      <form className="pm-form" onSubmit={handleSave}>
        {tab === 'card' && (
          <>
            <div className="pm-card-input-wrap">
              <div className="pm-form-group">
                <label>Card Number <span className="required">*</span></label>
                <input
                  type="text"
                  className={`pm-input ${errors.cardNumber ? 'invalid' : ''}`}
                  placeholder="1234 5678 9012 3456"
                  maxLength={16}
                  value={formData.cardNumber}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\s/g, '').slice(0, 16);
                    setField('cardNumber', val.match(/.{1,4}/g)?.join(' ') || val);
                  }}
                />
                {errors.cardNumber && <p className="pm-error">{errors.cardNumber}</p>}
              </div>
              <div className={`pm-card-network ${NETWORKS.join(' ')}`}>
                {NETWORKS.map((n) => (
                  <span key={n} className={`pm-network-icon ${n}`}>{networkIcon(n)}</span>
                ))}
              </div>
            </div>

            <div className="pm-field-row">
              <div className="pm-form-group">
                <label>Expiry Date <span className="required">*</span></label>
                <input
                  type="text"
                  className={`pm-input ${errors.expiry ? 'invalid' : ''}`}
                  placeholder="MM / YY"
                  maxLength={5}
                  value={formData.expiry}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                    setField('expiry', val.length >= 2 ? `${val.slice(0, 2)}/${val.slice(2)}` : val);
                  }}
                />
                {errors.expiry && <p className="pm-error">{errors.expiry}</p>}
              </div>

              <div className="pm-form-group">
                <label>CVV <span className="required">*</span></label>
                <input
                  type="text"
                  className={`pm-input ${errors.cvv ? 'invalid' : ''}`}
                  placeholder="123"
                  maxLength={4}
                  value={formData.cvv}
                  onChange={(e) => setField('cvv', e.target.value.replace(/\D/g, '').slice(0, 4))}
                />
                <button type="button" className="pm-toggle-cvv" onClick={() => clearErrors()}>
                  What's this?
                </button>
                {errors.cvv && <p className="pm-error">{errors.cvv}</p>}
              </div>
            </div>

            <div className="pm-form-group">
              <label>Name on Card <span className="required">*</span></label>
              <input
                type="text"
                className={`pm-input ${errors.nameOnCard ? 'invalid' : ''}`}
                placeholder="Enter name as on card"
                value={formData.nameOnCard}
                onChange={(e) => setField('nameOnCard', e.target.value)}
              />
              {errors.nameOnCard && <p className="pm-error">{errors.nameOnCard}</p>}
            </div>
          </>
        )}

        {tab === 'upi' && (
          <>
            <div className="pm-form-group">
              <label>UPI ID <span className="required">*</span></label>
              <input
                type="text"
                className={`pm-input ${errors.upiId ? 'invalid' : ''}`}
                placeholder="yourname@upi"
                value={formData.upiId}
                onChange={(e) => setField('upiId', e.target.value)}
              />
              {errors.upiId && <p className="pm-error">{errors.upiId}</p>}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="pm-btn-secondary" onClick={() => clearErrors()}>
                Verify UPI
              </button>
              <button type="button" className="pm-btn-primary" onClick={tryTabSave}>
                Save UPI ID
              </button>
            </div>
          </>
        )}

        {tab === 'netbanking' && (
          <>
            <div className="pm-form-group">
              <label>Select Bank <span className="required">*</span></label>
              <select
                className="pm-input"
                value={formData.bank}
                onChange={(e) => setField('bank', e.target.value)}
              >
                <option value="">Choose a bank</option>
                {BANKS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              {errors.bank && <p className="pm-error">{errors.bank}</p>}
            </div>
            <div className="pm-form-group">
              <label>Account Holder Name <span className="required">*</span></label>
              <input
                type="text"
                className={`pm-input ${errors.accountHolderName ? 'invalid' : ''}`}
                placeholder="Enter name as per bank records"
                value={formData.accountHolderName}
                onChange={(e) => setField('accountHolderName', e.target.value)}
              />
              {errors.accountHolderName && <p className="pm-error">{errors.accountHolderName}</p>}
            </div>
            <button type="button" className="pm-btn-primary" onClick={tryTabSave}>
              Save Bank Method
            </button>
          </>
        )}

        {tab === 'wallet' && (
          <>
            <p className="muted" style={{ marginBottom: 12 }}>
              Choose your wallet to link:
            </p>
            <div className="pm-wallet-grid">
              {WALLETS.map((w) => (
                <button
                  key={w.label}
                  type="button"
                  className={`pm-wallet-option ${formData.wallet === w.label ? 'is-selected' : ''}`}
                  onClick={() => {
                    setField('wallet', w.label);
                    clearErrors();
                  }}
                >
                  <span className="pm-wallet-icon">{w.icon}</span>
                  <span>{w.label}</span>
                </button>
              ))}
            </div>
            {errors.wallet && <p className="pm-error">{errors.wallet}</p>}
            <button type="button" className="pm-btn-primary" onClick={tryTabSave}>
              Link Wallet
            </button>
          </>
        )}

        <div className="pm-check">
          <input
            type="checkbox"
            id="save-card"
            checked={formData.saveCard}
            onChange={(e) => setField('saveCard', String(e.target.checked))}
          />
          <label htmlFor="save-card">Save this card securely for faster checkout</label>
        </div>

        <button
          type="submit"
          className="pm-save-btn"
          disabled={submitting}
        >
          {submitting ? 'Saving...' : 'Save & Continue'}
        </button>
      </form>

      <div className="pm-supported">
        <div className="pm-supported-head">
          <span className="pm-icon" aria-hidden>Cards</span>
          <span>Supported Cards</span>
        </div>
        <div className="pm-supported-logos">
          {NETWORKS.map((n) => (
            <span key={n} className="pm-network">{networkIcon(n)}</span>
          ))}
        </div>
      </div>

      <div className="pm-security">
        <span className="pm-security-icon" aria-hidden>
          <Lock size={20} />
        </span>
        <div className="pm-security-body">
          <div className="pm-security-head">Your payment information is encrypted and securely processed.</div>
          <div className="pm-security-sub">Your card details are never stored on our servers.</div>
        </div>
      </div>
    </section>
  );
}

function networkIcon(network: string): string {
  const labels: Record<string, string> = { visa: 'VISA', mastercard: 'MC', rupay: 'RuPay', amex: 'AMEX', discover: 'DS' };
  return labels[network] || network.toUpperCase();
}

function detectCardNetwork(digits: string): 'visa' | 'mastercard' | 'rupay' | 'amex' | 'discover' | undefined {
  if (/^4/.test(digits)) return 'visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'mastercard';
  if (/^(60|62|65)/.test(digits)) return 'rupay';
  if (/^3[47]/.test(digits)) return 'amex';
  if (/^6(011|5)/.test(digits)) return 'discover';
  return undefined;
}

const BANKS = ['HDFC Bank', 'SBI', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra Bank', 'PNB', 'Bank of Baroda'];
const WALLETS = [
  { label: 'PhonePe', icon: 'PP' },
  { label: 'Paytm', icon: 'PY' },
  { label: 'Amazon Pay', icon: 'AP' },
];
