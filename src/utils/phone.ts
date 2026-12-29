import { COUNTRY_CODES, FIELD_LIMITS } from '../constants/options';

const ARABIC_INDIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

export function toWesternDigits(input: string): string {
  return input
    .replace(/[٠-٩]/g, (d) => String(ARABIC_INDIC_DIGITS.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)));
}

export function normalizeInternationalPhone(countryCode: string, localInput: string): string {
  const cleanedLocal = toWesternDigits(localInput).replace(/[^\d+]/g, '');
  if (!cleanedLocal) return '';

  if (cleanedLocal.startsWith('+')) {
    return `+${cleanedLocal.slice(1).replace(/\D/g, '')}`;
  }
  if (cleanedLocal.startsWith('00')) {
    return `+${cleanedLocal.slice(2).replace(/\D/g, '')}`;
  }

  const codeDigits = countryCode.replace(/\D/g, '');
  let nationalDigits = cleanedLocal.replace(/\D/g, '');

  // If user pasted full number with country code already, avoid double-prefixing
  if (nationalDigits.startsWith(codeDigits) && nationalDigits.length > codeDigits.length + 7) {
    return `+${nationalDigits}`;
  }

  // Drop leading trunk zero (e.g. 05xxxxxxxx -> 5xxxxxxxx)
  if (nationalDigits.startsWith('0')) {
    nationalDigits = nationalDigits.slice(1);
  }

  return `+${codeDigits}${nationalDigits}`;
}

export function splitStoredPhone(phone: string): { countryCode: string; localPhone: string } {
  const normalized = toWesternDigits(phone || '').replace(/[^\d+]/g, '');
  const sortedCodes = [...COUNTRY_CODES].sort((a, b) => b.code.length - a.code.length);
  for (const item of sortedCodes) {
    if (normalized.startsWith(item.code)) {
      return {
        countryCode: item.code,
        localPhone: normalized.slice(item.code.length),
      };
    }
  }
  if (normalized.startsWith('+')) {
    return { countryCode: '+966', localPhone: normalized };
  }
  return { countryCode: '+966', localPhone: normalized };
}

export function isValidPhone(phone: string): boolean {
  return FIELD_LIMITS.phonePattern.test(phone);
}

export function formatPhoneForDisplay(phone: string): string {
  const cleaned = toWesternDigits(phone || '').replace(/[^\d+]/g, '');
  if (!cleaned) return '';
  return cleaned;
}

export function buildWhatsAppUrl(phone: string, message?: string): string | null {
  const digitsOnly = toWesternDigits(phone || '').replace(/\D/g, '');
  if (digitsOnly.length < 8 || digitsOnly.length > 18) return null;
  const base = `https://wa.me/${digitsOnly}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function buildCallUrl(phone: string): string | null {
  const sanitized = toWesternDigits(phone || '').replace(/[^\d+]/g, '');
  if (!FIELD_LIMITS.phonePattern.test(sanitized)) return null;
  return `tel:${sanitized}`;
}
