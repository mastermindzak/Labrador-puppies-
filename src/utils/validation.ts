import { Puppy } from '../types';

export const FIELD_LIMITS = {
  slug: { min: 2, max: 120, pattern: /^[a-z0-9-]+$/ },
  name: { min: 1, max: 80 },
  price: { max: 40 },
  dateOfBirth: { length: 10, pattern: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/ },
  microchip: { max: 30, validPattern: /^[0-9]{15}$/ },
  sourceNumber: { max: 30, validPattern: /^[A-Z0-9]{6,20}$/ },
  healthSummary: { max: 1000 },
  vaccinationStatus: { max: 300 },
  description: { min: 1, max: 2000 },
  enquiryName: { min: 2, max: 120 },
  enquiryEmail: { min: 5, max: 160, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  enquiryPhone: { max: 30 },
  enquirySuburb: { min: 2, max: 120 },
  enquiryMessage: { min: 10, max: 3000 },
} as const;

export function slugify(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, FIELD_LIMITS.slug.max);
  return cleaned.length >= 2 ? cleaned : `puppy-${Date.now()}`;
}

export function getFeaturedImage(puppy: Pick<Puppy, 'images' | 'featuredImageIndex'>): string {
  if (!puppy.images || puppy.images.length === 0) return '';
  const idx =
    typeof puppy.featuredImageIndex === 'number' &&
    puppy.featuredImageIndex >= 0 &&
    puppy.featuredImageIndex < puppy.images.length
      ? puppy.featuredImageIndex
      : 0;
  return puppy.images[idx] || puppy.images[0] || '';
}

export function isPuppyCompliantForAvailableSale(
  puppy: Pick<
    Puppy,
    'isDemonstration' | 'status' | 'complianceVerified' | 'microchipNumber' | 'sourceNumber'
  >
): boolean {
  if (puppy.isDemonstration) return false;
  if (puppy.status !== 'Available') return true;
  return (
    puppy.complianceVerified === true &&
    FIELD_LIMITS.microchip.validPattern.test(puppy.microchipNumber.trim()) &&
    FIELD_LIMITS.sourceNumber.validPattern.test(puppy.sourceNumber.trim().toUpperCase())
  );
}

export function canShowAsAvailableForPurchase(puppy: Puppy): boolean {
  return (
    !puppy.isDemonstration &&
    puppy.published === true &&
    puppy.status === 'Available' &&
    puppy.complianceVerified === true &&
    FIELD_LIMITS.microchip.validPattern.test(puppy.microchipNumber.trim()) &&
    FIELD_LIMITS.sourceNumber.validPattern.test(puppy.sourceNumber.trim().toUpperCase())
  );
}

export function formatAustralianDate(isoDate: string): string {
  if (!FIELD_LIMITS.dateOfBirth.pattern.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function calculateAgeLabel(isoDate: string): string {
  if (!FIELD_LIMITS.dateOfBirth.pattern.test(isoDate)) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  const dob = Date.UTC(y, m - 1, d);
  const now = Date.now();
  const diffDays = Math.max(0, Math.floor((now - dob) / (1000 * 60 * 60 * 24)));
  const weeks = Math.floor(diffDays / 7);
  if (weeks < 1) return `${diffDays} days old`;
  if (weeks < 20) return `${weeks} week${weeks === 1 ? '' : 's'} old`;
  const months = Math.floor(diffDays / 30);
  return `${months} month${months === 1 ? '' : 's'} old`;
}

export function formatWhatsAppLink(phoneRaw: string, message: string): string | null {
  const digits = phoneRaw.replace(/[^0-9]/g, '');
  if (!digits) return null;
  let international = digits;
  if (digits.startsWith('0') && digits.length === 10) {
    international = `61${digits.slice(1)}`;
  }
  return `https://wa.me/${international}?text=${encodeURIComponent(message)}`;
}
