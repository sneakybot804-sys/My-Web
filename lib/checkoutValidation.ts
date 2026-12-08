export type AddressType = 'Home' | 'Work' | 'Other';
export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'wallet';

export interface CheckoutValues {
  contactPhone: string;
  email: string;
  fullName: string;
  phone: string;
  pincode: string;
  house: string;
  area: string;
  landmark: string;
  city: string;
  state: string;
  addressType: AddressType;
  saveAddress: boolean;
  payment: PaymentMethod;
}

export type FieldName =
  | 'contactPhone'
  | 'email'
  | 'fullName'
  | 'phone'
  | 'pincode'
  | 'house'
  | 'area'
  | 'city'
  | 'state';

export type FieldErrors = Partial<Record<FieldName, string>>;

/** Order used to focus the first invalid field. */
export const FIELD_ORDER: FieldName[] = [
  'contactPhone',
  'email',
  'fullName',
  'phone',
  'pincode',
  'house',
  'area',
  'city',
  'state',
];

export const INITIAL_VALUES: CheckoutValues = {
  contactPhone: '',
  email: '',
  fullName: '',
  phone: '',
  pincode: '',
  house: '',
  area: '',
  landmark: '',
  city: '',
  state: '',
  addressType: 'Home',
  saveAddress: false,
  payment: 'upi',
};

export const MOBILE_RE = /^[6-9]\d{9}$/;
export const PIN_RE = /^[1-9]\d{5}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const digitsOnly = (value: string, max: number): string => value.replace(/\D/g, '').slice(0, max);

export function validate(v: CheckoutValues): FieldErrors {
  const errors: FieldErrors = {};

  if (!v.contactPhone) errors.contactPhone = 'Enter your mobile number.';
  else if (!MOBILE_RE.test(v.contactPhone)) errors.contactPhone = 'Enter a valid 10-digit Indian mobile number.';

  if (v.email.trim() && !EMAIL_RE.test(v.email.trim())) errors.email = 'Enter a valid email address.';

  if (!v.fullName.trim()) errors.fullName = 'Enter the recipient\'s full name.';

  if (!v.phone) errors.phone = 'Enter a delivery mobile number.';
  else if (!MOBILE_RE.test(v.phone)) errors.phone = 'Enter a valid 10-digit Indian mobile number.';

  if (!v.pincode) errors.pincode = 'Enter your PIN code.';
  else if (!PIN_RE.test(v.pincode)) errors.pincode = 'Enter a valid 6-digit PIN code.';

  if (!v.house.trim()) errors.house = 'Enter your house, flat or building.';
  if (!v.area.trim()) errors.area = 'Enter your area or street.';
  if (!v.city.trim()) errors.city = 'Enter your city.';
  if (!v.state) errors.state = 'Select your state.';

  return errors;
}
