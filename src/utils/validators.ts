import { getTodayISO } from './formatters';

export interface ValidationErrors {
  [field: string]: string | undefined;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d\s()-]{7,18}$/;

export function validateEmail(email: string): string | undefined {
  const trimmed = email.trim();
  if (!trimmed) return 'Email address is required.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Enter a valid email address (e.g., name@company.com).';
  return undefined;
}

export function validatePassword(password: string, minLength = 6): string | undefined {
  if (!password) return 'Password is required.';
  if (password.length < minLength) {
    return `Password must be at least ${minLength} characters.`;
  }
  return undefined;
}

export function validateRequiredName(name: string, label = 'Full name'): string | undefined {
  const trimmed = name.trim();
  if (!trimmed) return `${label} is required.`;
  if (trimmed.length < 2) return `${label} must be at least 2 characters.`;
  return undefined;
}

export function validatePhone(phone: string, required = false): string | undefined {
  const trimmed = phone.trim();
  if (!trimmed) return required ? 'Phone number is required.' : undefined;
  if (!PHONE_REGEX.test(trimmed)) return 'Enter a valid phone number.';
  return undefined;
}

export function validateFutureDate(dateStr: string): string | undefined {
  if (!dateStr) return 'Session date is required.';
  if (dateStr < getTodayISO()) return 'Please select today or an upcoming date.';
  return undefined;
}

export function validateSafeImageUrl(url: string): string | undefined {
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('data:image/')) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return undefined;
    return 'Image URL must use http://, https://, or a valid image file.';
  } catch {
    return 'Enter a valid URL (e.g., https://example.com/photo.jpg).';
  }
}
