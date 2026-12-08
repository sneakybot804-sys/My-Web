import { MOBILE_RE, PIN_RE, type AddressType } from './checkoutValidation';
import { clearSavedAddress, loadSavedAddress } from './orders';

/**
 * Demo account store. There is no sign-in or backend, so the profile and saved addresses live in this
 * browser's localStorage only.
 */
export interface Profile {
  fullName: string;
  mobile: string;
  email: string;
  /** ISO date. */
  memberSince: string;
}

// Clearly identified demo values shown until the customer edits the profile.
export const DEFAULT_PROFILE: Profile = {
  fullName: 'Chhamak Chhallo',
  mobile: '9876543210',
  email: 'chhamak@gmail.com',
  memberSince: '2026-09-16',
};

export interface AddressRecord {
  id: string;
  type: AddressType;
  fullName: string;
  mobile: string;
  pincode: string;
  house: string;
  area: string;
  landmark: string;
  city: string;
  state: string;
  isDefault: boolean;
}

export type AddressValues = Omit<AddressRecord, 'id'>;

const PROFILE_KEY = 'vyro:profile:v1';
const ADDRESSES_KEY = 'vyro:addresses:v1';

export function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function loadProfile(): Profile {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (raw) return { ...DEFAULT_PROFILE, ...(JSON.parse(raw) as Partial<Profile>) };
  } catch {
    /* fall back to the demo profile */
  }
  return DEFAULT_PROFILE;
}

/** Returns false when nothing could be stored, so callers never report a save that did not happen. */
export function saveProfile(profile: Profile): boolean {
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
}

export function saveAddresses(list: AddressRecord[]): boolean {
  try {
    window.localStorage.setItem(ADDRESSES_KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

/** Saved addresses. On first use, an address the customer saved at checkout is imported once. */
export function loadAddresses(): AddressRecord[] {
  try {
    const raw = window.localStorage.getItem(ADDRESSES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AddressRecord[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    return [];
  }

  const legacy = loadSavedAddress();
  if (!legacy) return [];
  const seeded: AddressRecord[] = [
    {
      id: newId('addr'),
      type: legacy.addressType,
      fullName: legacy.fullName,
      mobile: legacy.phone,
      pincode: legacy.pincode,
      house: legacy.house,
      area: legacy.area,
      landmark: legacy.landmark,
      city: legacy.city,
      state: legacy.state,
      isDefault: true,
    },
  ];
  saveAddresses(seeded);
  return seeded;
}

/** Removes the demo profile and saved addresses (including the checkout copy). Orders, bag and wishlist are untouched. */
export function clearAccountData(): boolean {
  try {
    window.localStorage.removeItem(PROFILE_KEY);
    window.localStorage.removeItem(ADDRESSES_KEY);
    clearSavedAddress();
    return true;
  } catch {
    return false;
  }
}

/** Accepts pasted values such as +91 98765 43210 and keeps the 10-digit number. */
export function normalizeMobile(value: string): string {
  let digits = value.replace(/\D/g, '');
  if (digits.length > 10 && digits.startsWith('91')) digits = digits.slice(2);
  return digits.slice(0, 10);
}

export const formatMobile = (mobile: string): string =>
  mobile.length === 10 ? `+91 ${mobile.slice(0, 5)} ${mobile.slice(5)}` : mobile;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type ProfileErrors = Partial<Record<'fullName' | 'mobile' | 'email', string>>;

export function validateProfile(v: Pick<Profile, 'fullName' | 'mobile' | 'email'>): ProfileErrors {
  const errors: ProfileErrors = {};
  if (v.fullName.trim().length < 2) errors.fullName = 'Enter your full name.';
  if (!MOBILE_RE.test(v.mobile)) errors.mobile = 'Enter a valid 10-digit Indian mobile number.';
  if (!v.email.trim()) errors.email = 'Enter your email address.';
  else if (!EMAIL_RE.test(v.email.trim())) errors.email = 'Enter a valid email address.';
  return errors;
}

export type AddressErrors = Partial<Record<'fullName' | 'mobile' | 'pincode' | 'house' | 'area' | 'city' | 'state', string>>;

export function validateAddress(v: AddressValues): AddressErrors {
  const errors: AddressErrors = {};
  if (!v.fullName.trim()) errors.fullName = 'Enter the full name.';
  if (!MOBILE_RE.test(v.mobile)) errors.mobile = 'Enter a valid 10-digit Indian mobile number.';
  if (!PIN_RE.test(v.pincode)) errors.pincode = 'Enter a valid 6-digit PIN code.';
  if (!v.house.trim()) errors.house = 'Enter the house, flat or building.';
  if (!v.area.trim()) errors.area = 'Enter the area or street.';
  if (!v.city.trim()) errors.city = 'Enter the city.';
  if (!v.state) errors.state = 'Select the state.';
  return errors;
}
