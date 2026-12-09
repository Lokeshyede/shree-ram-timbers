import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { businessConfig, hasAnyDirectContact } from '../../config/businessConfig';
import { TIMBER_SPECIES } from '../../config/timberConfig';

import { useViewportLayout } from '../../config/responsiveLayout';
import { MagneticButton } from '../motion/MagneticButton';
import { EditorialReveal } from '../motion/EditorialReveal';

interface ContactSectionProps {
  prefillInterest?: string;
}

export function ContactSection({ prefillInterest = '' }: ContactSectionProps) {
  const { layoutMode } = useViewportLayout();
  const isPortraitMobile = layoutMode === 'mobile-portrait';
  const [name, setName] = useState('');
  const [contactDetail, setContactDetail] = useState('');
  const [interest, setInterest] = useState(prefillInterest || 'Industrial Wooden Packaging Box / Custom Quote');
  const [dimensions, setDimensions] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submittedRefCode, setSubmittedRefCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (prefillInterest) {
      setInterest(prefillInterest);
    }
  }, [prefillInterest]);

  const showDirectContacts = hasAnyDirectContact(businessConfig);

  const buildSummaryText = () =>
    [
      `SHREERAM TIMBERS — Industrial Quote Enquiry`,
      `Name: ${name.trim()}`,
      `Contact: ${contactDetail.trim()}`,
      `Interest: ${interest}`,
      dimensions.trim() ? `Dimensions / Qty: ${dimensions.trim()}` : null,
      message.trim() ? `Notes: ${message.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter your name so we can address your quote.');
      return;
    }
    if (!contactDetail.trim()) {
      setError('Please provide a phone number or email address for follow-up.');
      return;
    }

    if (businessConfig.quoteWebhookUrl.trim()) {
      try {
        await fetch(businessConfig.quoteWebhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name.trim(),
            contact: contactDetail.trim(),
            interest,
            dimensions: dimensions.trim(),
            message: message.trim(),
          }),
        });
      } catch {
        // Still generate local confirmation summary cleanly
      }
    }

    const code = `SRT-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmittedRefCode(code);
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildSummaryText());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const whatsappHref = businessConfig.whatsappNumber.trim()
    ? `https://wa.me/${businessConfig.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
        buildSummaryText()
      )}`
    : '';

  const emailHref = businessConfig.email.trim()
    ? `mailto:${businessConfig.email.trim()}?subject=${encodeURIComponent(
        `Industrial Quote Enquiry: ${interest}`
      )}&body=${encodeURIComponent(buildSummaryText())}`
    : '';

  return (
    <section
      id="contact"
      data-scene-id="contact"
      className="relative min-h-[120svh] flex items-center py-20 sm:py-28 px-4 sm:px-6 lg:px-8 pointer-events-none scroll-mt-16"
    >
      <div className="mx-auto w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        {/* Left side showcases the open 3D Brand Reveal stage above crisp identity copy */}
        <div className="lg:col-span-6 flex flex-col justify-between pointer-events-auto">
          {isPortraitMobile ? (
            <>
              <div className="rounded-2xl border border-[#1a1a1a]/10 bg-white/95 p-5 backdrop-blur-md shadow-sm">
                <span className="font-mono-tech text-[10px] tracking-[0.22em] uppercase text-[#a67c52]">
                  14 · SHREERAM TIMBERS · Brand Reveal
                </span>
                <h2 className="mt-1.5 font-display text-[clamp(2rem,8vw,3rem)] font-medium leading-[1.02] text-[#1a1a1a]">
                  Let&apos;s Build Reliable{' '}
                  <span className="italic text-[#a67c52]">Solutions.</span>
                </h2>
              </div>
              {/* Clear unobstructed stage window for rotating 3D wood ST brand emblem */}
              <div aria-hidden="true" className="min-h-[34dvh] w-full pointer-events-none" />
              <div className="rounded-2xl border border-[#1a1a1a]/10 bg-white p-5 shadow-sm">
                <p className="text-xs sm:text-sm text-[#4a453e] leading-relaxed">
                  Share your industrial packaging requirements, door frame measurements, or custom
                  wooden crate enquiry. Our team responds directly once project details are received.
                </p>
              </div>
            </>
          ) : (
            <>
              {/* Dedicated open upper-left viewport stage for BrandRevealScene */}
              <div aria-hidden="true" className="hidden lg:block min-h-[290px] xl:min-h-[340px] pointer-events-none" />

              <EditorialReveal>
                <div className="rounded-3xl border border-[#1a1a1a]/10 bg-white/90 p-6 xl:p-8 backdrop-blur-md shadow-[0_16px_45px_rgba(26,26,26,0.06)]">
                  <span className="font-mono-tech text-[11px] tracking-[0.24em] uppercase text-[#a67c52]">
                    14 · SHREERAM TIMBERS · Brand Reveal
                  </span>
                  <h2 className="mt-2 font-display text-4xl xl:text-5xl font-medium leading-[1.02] text-[#1a1a1a]">
                    Let&apos;s Build Reliable{' '}
                    <span className="italic text-[#a67c52]">Solutions.</span>
                  </h2>
                  <p className="mt-3 text-sm xl:text-base text-[#4a453e] leading-relaxed">
                    Share your industrial packaging requirements, door frame measurements, or custom
                    wooden crate enquiry. Our team can respond directly once project details are
                    received.
                  </p>
                </div>
              </EditorialReveal>
            </>
          )}

          {/* Direct Contacts — rendered strictly only when configured */}
          {showDirectContacts && (
            <div className="mt-6 space-y-3 rounded-2xl border border-[#1a1a1a]/10 bg-[#f8f7f4]/95 p-5 backdrop-blur-md shadow-sm">
              {businessConfig.phone.trim() && (
                <a
                  href={`tel:${businessConfig.phone.trim()}`}
                  className="flex items-center gap-3 text-sm text-[#1a1a1a] hover:text-[#54351f]"
                >
                  <Phone className="h-4 w-4 text-[#a67c52]" />
                  <span>{businessConfig.phone}</span>
                </a>
              )}

              {businessConfig.whatsappNumber.trim() && (
                <a
                  href={`https://wa.me/${businessConfig.whatsappNumber.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 text-sm text-[#1a1a1a] hover:text-[#54351f]"
                >
                  <MessageCircle className="h-4 w-4 text-[#a67c52]" />
                  <span>WhatsApp Enquiry</span>
                </a>
              )}

              {businessConfig.email.trim() && (
                <a
                  href={`mailto:${businessConfig.email.trim()}`}
                  className="flex items-center gap-3 text-sm text-[#1a1a1a] hover:text-[#54351f]"
                >
                  <Mail className="h-4 w-4 text-[#a67c52]" />
                  <span>{businessConfig.email}</span>
                </a>
              )}

              {businessConfig.address.trim() && (
                <div className="flex items-start gap-3 text-sm text-[#4a453e]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#a67c52]" />
                  <span>{businessConfig.address}</span>
                </div>
              )}

              {businessConfig.googleMapsUrl.trim() && (
                <a
                  href={businessConfig.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 pt-1 text-xs uppercase tracking-[0.14em] text-[#54351f] hover:underline"
                >
                  Open in Google Maps
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}

              {businessConfig.googleMapsEmbedUrl.trim() && (
                <div className="mt-3 overflow-hidden rounded-xl border border-[#1a1a1a]/10">
                  <iframe
                    title="SHREERAM TIMBERS Location"
                    src={businessConfig.googleMapsEmbedUrl}
                    className="h-44 w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right side: Get a Quote Form on Solid Crisp White Elevation */}
        <div className="lg:col-span-6 pointer-events-auto">
          <div className="rounded-3xl border border-[#1a1a1a]/10 bg-white p-6 sm:p-10 shadow-[0_24px_75px_rgba(26,26,26,0.08)]">
            <h3 className="font-display text-3xl sm:text-4xl text-[#1a1a1a]">
              Get an Industrial Quote
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[#5a544c]">
              Specify the timber species, packaging box, door frame, or custom packaging solution you would like to discuss.
            </p>

            {submittedRefCode ? (
              <div className="mt-6 rounded-2xl border border-[#a67c52]/35 bg-[#f8f7f4] p-6">
                <div className="flex items-center gap-3 text-[#54351f]">
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-[#a67c52]" />
                  <div>
                    <h4 className="font-display text-2xl text-[#1a1a1a]">
                      Quote Summary Ready ({submittedRefCode})
                    </h4>
                    <p className="text-xs text-[#5a544c]">
                      Your enquiry summary has been prepared below.
                    </p>
                  </div>
                </div>

                <pre className="mt-4 whitespace-pre-wrap rounded-xl border border-[#1a1a1a]/10 bg-white p-4 font-mono-tech text-xs text-[#1a1a1a]">
                  {buildSummaryText()}
                </pre>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="inline-flex items-center gap-2 rounded-full border border-[#1a1a1a]/15 bg-white px-5 py-2.5 text-xs uppercase tracking-[0.12em] text-[#1a1a1a] hover:border-[#54351f] cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5 text-[#a67c52]" />
                    {copied ? 'Copied!' : 'Copy Enquiry Summary'}
                  </button>

                  {whatsappHref && (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#54351f] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-white hover:bg-[#3f2716]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Send via WhatsApp
                    </a>
                  )}

                  {emailHref && (
                    <a
                      href={emailHref}
                      className="inline-flex items-center gap-2 rounded-full bg-[#a67c52] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Send via Email
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => setSubmittedRefCode(null)}
                    className="text-xs text-[#54351f] underline hover:text-[#1a1a1a] cursor-pointer ml-auto"
                  >
                    New Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="quote-name"
                      className="block font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#54351f]"
                    >
                      Your Name *
                    </label>
                    <input
                      id="quote-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name or firm"
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#1a1a1a]/15 bg-[#f8f7f4] px-4 py-3 text-base sm:text-sm text-[#1a1a1a] placeholder-[#6b655d]/60 focus:border-[#54351f] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="quote-contact"
                      className="block font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#54351f]"
                    >
                      Phone or Email *
                    </label>
                    <input
                      id="quote-contact"
                      type="text"
                      required
                      value={contactDetail}
                      onChange={(e) => setContactDetail(e.target.value)}
                      placeholder="Your phone number or email"
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#1a1a1a]/15 bg-[#f8f7f4] px-4 py-3 text-base sm:text-sm text-[#1a1a1a] placeholder-[#6b655d]/60 focus:border-[#54351f] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="quote-interest"
                      className="block font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#54351f]"
                    >
                      Product Category
                    </label>
                    <select
                      id="quote-interest"
                      value={interest}
                      onChange={(e) => setInterest(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#1a1a1a]/15 bg-[#f8f7f4] px-4 py-3 text-base sm:text-sm text-[#1a1a1a] focus:border-[#54351f] focus:bg-white focus:outline-none"
                    >
                      <option value="Industrial Wooden Packaging Box / Custom Quote">
                        Industrial Wooden Packaging Box / Custom Quote
                      </option>
                      <option value="Industrial Wooden Crate">
                        Industrial Wooden Crate
                      </option>
                      <option value="Wooden Pallet">
                        Wooden Pallet
                      </option>
                      <option value="Wooden Door Frame (Chaukhat)">
                        Wooden Door Frame (Chaukhat)
                      </option>
                      <option value="Wooden Window Frame">
                        Wooden Window Frame
                      </option>
                      <option value="Custom Industrial Packaging">
                        Custom Industrial Packaging
                      </option>
                      {TIMBER_SPECIES.map((s) => (
                        <option key={s.id} value={`Timber Species: ${s.name}`}>
                          Timber Species: {s.name} (Sample)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="quote-dims"
                      className="block font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#54351f]"
                    >
                      Dimensions / Quantity (Optional)
                    </label>
                    <input
                      id="quote-dims"
                      type="text"
                      value={dimensions}
                      onChange={(e) => setDimensions(e.target.value)}
                      placeholder="e.g., L1200xW1000xH144mm pallet, 100 boxes"
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#1a1a1a]/15 bg-[#f8f7f4] px-4 py-3 text-base sm:text-sm text-[#1a1a1a] placeholder-[#6b655d]/60 focus:border-[#54351f] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="quote-notes"
                    className="block font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#54351f]"
                  >
                    Project Requirements
                  </label>
                  <textarea
                    id="quote-notes"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share load requirements, ISPM-15 needs, delivery location, timeline, or special specifications..."
                    className="mt-1.5 w-full rounded-xl border border-[#1a1a1a]/15 bg-[#f8f7f4] px-4 py-3 text-base sm:text-sm text-[#1a1a1a] placeholder-[#6b655d]/60 focus:border-[#54351f] focus:bg-white focus:outline-none"
                  />
                </div>

                {error && (
                  <p className="text-xs text-red-700" role="alert">
                    {error}
                  </p>
                )}

                <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                  <MagneticButton
                    type="submit"
                    className="inline-flex items-center gap-2.5 rounded-full bg-[#54351f] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-white shadow-md hover:bg-[#3f2716]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Submit Quote Request
                  </MagneticButton>

                  <span className="text-[11px] text-[#6b655d]">
                    Direct contact channels appear when configured
                  </span>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}