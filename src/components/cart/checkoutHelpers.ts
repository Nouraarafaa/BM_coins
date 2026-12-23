import { BullionApiError } from '../../services/bullionApi';
import type { OrderCustomerInput } from '../../types';

export type CheckoutStep = 'review' | 'checkout' | 'confirmed';

export interface CheckoutFieldErrors {
  firstName?: string;
  lastName?: string;
  phone?: string;
  email?: string;
  state?: string;
  acceptedTerms?: string;
}

export interface CheckoutApiAlert {
  code: string;
  message: string;
  affectedProductId?: string;
  needsQuoteRefresh?: boolean;
  returnToBag?: boolean;
}

export const EMPTY_CHECKOUT_DRAFT: OrderCustomerInput = {
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  state: '',
  city: '',
  preferredContact: 'whatsapp',
  notes: '',
};

export interface UsRegionOption {
  code: string;
  label: string;
}

// Encoded compactly as pipe-delimited postal code and display label pairs (50 states + DC).
const US_REGION_STRING =
  'AL:Alabama|AK:Alaska|AZ:Arizona|AR:Arkansas|CA:California|CO:Colorado|CT:Connecticut|DE:Delaware|DC:District of Columbia|FL:Florida|GA:Georgia|HI:Hawaii|ID:Idaho|IL:Illinois|IN:Indiana|IA:Iowa|KS:Kansas|KY:Kentucky|LA:Louisiana|ME:Maine|MD:Maryland|MA:Massachusetts|MI:Michigan|MN:Minnesota|MS:Mississippi|MO:Missouri|MT:Montana|NE:Nebraska|NV:Nevada|NH:New Hampshire|NJ:New Jersey|NM:New Mexico|NY:New York|NC:North Carolina|ND:North Dakota|OH:Ohio|OK:Oklahoma|OR:Oregon|PA:Pennsylvania|RI:Rhode Island|SC:South Carolina|SD:South Dakota|TN:Tennessee|TX:Texas|UT:Utah|VT:Vermont|VA:Virginia|WA:Washington|WV:West Virginia|WI:Wisconsin|WY:Wyoming';

export const US_REGION_OPTIONS: UsRegionOption[] = US_REGION_STRING.split('|').map(
  (entry) => {
    const [code, label] = entry.split(':');
    return { code, label };
  }
);

const VALID_REGION_CODES = new Set(US_REGION_OPTIONS.map((r) => r.code));

export function formatLockCountdown(remainingSeconds: number): string {
  const safe = Math.max(0, Math.floor(remainingSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function validateCheckoutDraft(
  draft: OrderCustomerInput,
  acceptedTerms: boolean
): CheckoutFieldErrors {
  const errors: CheckoutFieldErrors = {};

  if (!draft.firstName.trim()) {
    errors.firstName = 'First name is required.';
  } else if (draft.firstName.trim().length > 80) {
    errors.firstName = 'First name must be 80 characters or fewer.';
  }

  if (!draft.lastName.trim()) {
    errors.lastName = 'Last name is required.';
  } else if (draft.lastName.trim().length > 80) {
    errors.lastName = 'Last name must be 80 characters or fewer.';
  }

  const digits = draft.phone.replace(/\D/g, '');
  if (!digits) {
    errors.phone = 'US phone number is required.';
  } else if (digits.length < 10 || digits.length > 15) {
    errors.phone = 'Enter a valid US phone number (at least 10 digits).';
  }

  const email = draft.email.trim();
  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address.';
  }

  const region = draft.state.trim().toUpperCase();
  if (region && !VALID_REGION_CODES.has(region)) {
    errors.state = 'Select a valid US state or DC.';
  }

  if (!acceptedTerms) {
    errors.acceptedTerms = 'Please accept the order terms to proceed.';
  }

  return errors;
}

export function normalizePhoneForPayload(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`;
  return digits ? `+${digits}` : rawPhone.trim();
}

export function mapCheckoutApiError(err: unknown): CheckoutApiAlert {
  if (!(err instanceof BullionApiError)) {
    return {
      code: 'NETWORK_ERROR',
      message:
        'Unable to reach the server right now. Please check your connection and try again.',
    };
  }

  const productId =
    typeof err.details?.productId === 'string'
      ? err.details.productId
      : undefined;

  switch (err.code) {
    case 'PRODUCT_NOT_ORDERABLE':
      return {
        code: err.code,
        message:
          err.message ||
          'One of the items in your bag is no longer available for checkout. Please remove it to continue.',
        affectedProductId: productId,
        returnToBag: true,
      };
    case 'PRODUCT_UNAVAILABLE':
      return {
        code: err.code,
        message:
          err.message ||
          'One of the items in your bag is currently unavailable. Please review your bag.',
        affectedProductId: productId,
        returnToBag: true,
      };
    case 'INSUFFICIENT_STOCK':
      return {
        code: err.code,
        message:
          err.message ||
          'Requested quantity exceeds available stock. Please adjust quantities in your bag.',
        affectedProductId: productId,
        returnToBag: true,
      };
    case 'PRICE_LOCK_EXPIRED':
      return {
        code: err.code,
        message:
          err.message ||
          'Your 10-minute price lock has expired. Refresh your locked quote to continue.',
        needsQuoteRefresh: true,
      };
    case 'PRICE_LOCK_USED':
    case 'PRICE_LOCK_MISMATCH':
    case 'INVALID_LOCK_TOKEN':
      return {
        code: err.code,
        message:
          err.message ||
          'Your locked quote is no longer valid for this bag. Please refresh your quote.',
        needsQuoteRefresh: true,
      };
    case 'PRICING_FROZEN':
    case 'SPOT_UNAVAILABLE':
      return {
        code: err.code,
        message:
          err.message ||
          'Live silver pricing is temporarily paused. Please try again shortly.',
      };
    case 'INVALID_PHONE':
    case 'INVALID_STATE':
    case 'TERMS_NOT_ACCEPTED':
    case 'VALIDATION_ERROR':
      return {
        code: err.code,
        message:
          err.message ||
          'Please double-check your contact details and accepted terms.',
      };
    default:
      return {
        code: err.code,
        message: err.message || 'Could not complete your request. Please try again.',
      };
  }
}

export function extractRemainingSeconds(expiresAtIso: string): number {
  const targetMs = Date.parse(expiresAtIso);
  if (Number.isNaN(targetMs)) return 0;
  return Math.max(0, Math.ceil((targetMs - Date.now()) / 1000));
}
