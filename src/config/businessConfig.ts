/**
 * Business Contact & Location Configuration for SHREERAM TIMBERS.
 *
 * IMPORTANT: Leave fields empty ('') when not yet configured.
 * The UI automatically hides unconfigured contact methods instead of
 * inventing placeholder phone numbers, addresses, or coordinates.
 */
export interface BusinessConfig {
  brandName: string;
  tagline: string;
  /** International or local phone number, e.g. '+91 98XXXXXXXX' */
  phone: string;
  /** WhatsApp digits only with country code, e.g. '9198XXXXXXXX' */
  whatsappNumber: string;
  /** Official business email address */
  email: string;
  /** Physical showroom or yard address */
  address: string;
  /** Direct Google Maps share URL or place link */
  googleMapsUrl: string;
  /** Optional Google Maps embed iframe URL */
  googleMapsEmbedUrl: string;
  /** Optional endpoint URL if connecting a backend form handler */
  quoteWebhookUrl: string;
}

export const businessConfig: BusinessConfig = {
  brandName: 'SHREERAM TIMBERS',
  tagline: 'Quality Timber. Precision Craftsmanship. Reliable Packaging.',
  phone: '',
  whatsappNumber: '',
  email: '',
  address: '',
  googleMapsUrl: '',
  googleMapsEmbedUrl: '',
  quoteWebhookUrl: '',
};

export function hasAnyDirectContact(cfg: BusinessConfig): boolean {
  return Boolean(
    cfg.phone.trim() ||
      cfg.whatsappNumber.trim() ||
      cfg.email.trim() ||
      cfg.address.trim() ||
      cfg.googleMapsUrl.trim()
  );
}