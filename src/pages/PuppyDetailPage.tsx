import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Maximize2, MessageCircle, Play } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { PER_VERIFICATION_URL } from '../firebase';
import {
  calculateAgeLabel,
  canShowAsAvailableForPurchase,
  formatAustralianDate,
  formatWhatsAppLink,
} from '../utils/validation';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';
import { EnquiryForm } from '../components/EnquiryForm';
import { LightboxMediaItem, MediaLightbox } from '../components/MediaLightbox';

export function PuppyDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { puppies, contactSettings } = useSiteData();

  const puppy = useMemo(
    () => puppies.find((p) => p.slug === slug || p.id === slug),
    [puppies, slug]
  );

  const initialIdx =
    puppy &&
    typeof puppy.featuredImageIndex === 'number' &&
    puppy.featuredImageIndex >= 0 &&
    puppy.featuredImageIndex < puppy.images.length
      ? puppy.featuredImageIndex
      : 0;

  const [selectedMediaIdx, setSelectedMediaIdx] = useState<number | null>(null);
  const [lightboxOpenIndex, setLightboxOpenIndex] = useState<number | null>(null);

  const mediaItems: LightboxMediaItem[] = useMemo(() => {
    if (!puppy) return [];
    const photos: LightboxMediaItem[] = puppy.images.map((url, idx) => ({
      id: `${puppy.id}-img-${idx}`,
      mediaType: 'image',
      src: url,
      alt: `${puppy.colour} Labrador Retriever puppy ${puppy.name} — photo ${idx + 1}`,
      title: puppy.name,
      subtitle: `${puppy.colour} Labrador · Photo ${idx + 1}`,
    }));
    const vids: LightboxMediaItem[] = (puppy.videos || []).map((url, idx) => ({
      id: `${puppy.id}-vid-${idx}`,
      mediaType: 'video',
      src: url,
      alt: `${puppy.name} video ${idx + 1}`,
      title: `${puppy.name} — Video ${idx + 1}`,
      subtitle: `${puppy.colour} Labrador`,
    }));
    return [...photos, ...vids];
  }, [puppy]);

  if (!puppy) {
    return (
      <>
        <SeoHead
          title="Puppy Not Found | Labrador Retriever Puppies"
          description="The requested puppy profile could not be found."
        />
        <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center space-y-5">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C3A2B]">
            Puppy Profile Not Found
          </h1>
          <p className="text-base text-[#3F4A43]">
            This listing may have been unpublished or updated. Browse our Labrador
            Retriever puppy catalogue below.
          </p>
          <Link
            to="/puppies"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1C3A2B] text-[#FAF8F3] text-sm font-medium hover:bg-[#264D3A] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Catalogue
          </Link>
        </section>
      </>
    );
  }

  const activeIdx = selectedMediaIdx !== null ? selectedMediaIdx : initialIdx;
  const activeMedia = mediaItems[activeIdx] ?? mediaItems[0];

  const genuinelyAvailable = canShowAsAvailableForPurchase(puppy);
  const displayStatus = puppy.isDemonstration
    ? 'Sample Layout — Not For Sale'
    : puppy.status === 'Available' && !genuinelyAvailable
      ? 'Pending Compliance Verification'
      : puppy.status;

  const whatsappUrl =
    contactSettings.whatsappNumber && !puppy.isDemonstration
      ? formatWhatsAppLink(
          contactSettings.whatsappNumber,
          `Hello, I am enquiring about ${puppy.name} (${puppy.colour} ${puppy.sex}) listed on Labrador Retriever Puppies.`
        )
      : null;

  return (
    <>
      <SeoHead
        title={`${puppy.name} | ${puppy.colour} Labrador Retriever Puppy`}
        description={`${puppy.colour} ${puppy.sex} Labrador Retriever puppy profile in Victoria, Australia. View photo gallery, birth date, health records, and enquiry form.`}
        path={`/puppies/${puppy.slug}`}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20">
        <div className="mb-6">
          <Link
            to="/puppies"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#56635A] hover:text-[#1C3A2B] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Puppy Catalogue
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Image-led Gallery + Full-Screen Launch + Video Playback */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#E5DEC9] bg-white">
              {activeMedia?.mediaType === 'video' ? (
                <video
                  key={activeMedia.src}
                  src={activeMedia.src}
                  controls
                  playsInline
                  className="w-full h-full object-contain bg-black"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setLightboxOpenIndex(activeIdx)}
                  className="w-full h-full block cursor-zoom-in text-left"
                  aria-label="Open full-screen photo gallery"
                >
                  <SafeImage
                    src={activeMedia?.src || ''}
                    alt={activeMedia?.alt || puppy.name}
                    loading="eager"
                    className="w-full h-full object-cover"
                    fallbackTitle={puppy.name}
                  />
                </button>
              )}

              <button
                type="button"
                onClick={() => setLightboxOpenIndex(activeIdx)}
                className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1C3A2B]/90 text-[#FAF8F3] text-xs font-medium hover:bg-[#1C3A2B] transition-colors shadow-sm"
              >
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                Full-Screen Gallery
              </button>
            </div>

            {mediaItems.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
                {mediaItems.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedMediaIdx(idx)}
                    aria-label={`View ${item.mediaType} ${idx + 1}`}
                    className={`relative aspect-square rounded-xl overflow-hidden border-2 bg-white transition-all ${
                      activeIdx === idx
                        ? 'border-[#1C3A2B]'
                        : 'border-[#E5DEC9] opacity-75 hover:opacity-100'
                    }`}
                  >
                    {item.mediaType === 'video' ? (
                      <div className="w-full h-full bg-[#1C3A2B] text-[#FAF8F3] flex flex-col items-center justify-center gap-1 text-[11px] font-medium">
                        <Play className="w-4 h-4" aria-hidden="true" />
                        <span>Video</span>
                      </div>
                    ) : (
                      <SafeImage
                        src={item.src}
                        alt={item.alt}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Structured Profile & Enquiry */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#6D523E]">{displayStatus}</p>
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C3A2B]">
                  {puppy.name}
                </h1>
                {puppy.price && !puppy.isDemonstration && (
                  <span className="font-serif text-2xl font-semibold text-[#1C3A2B] tabular-nums">
                    {puppy.price}
                  </span>
                )}
              </div>
              <p className="text-sm text-[#56635A]">
                <span>{puppy.colour} Labrador</span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span>{puppy.sex}</span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span>{calculateAgeLabel(puppy.dateOfBirth)}</span>
              </p>
            </div>

            <p className="text-base text-[#3F4A43] leading-relaxed whitespace-pre-line">
              {puppy.description}
            </p>

            {/* Key Profile Details */}
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white border border-[#E5DEC9] rounded-2xl p-6 text-sm">
              <div>
                <dt className="text-xs text-[#56635A]">Date of Birth</dt>
                <dd className="font-medium text-[#1E2420] mt-0.5">
                  {formatAustralianDate(puppy.dateOfBirth)}
                </dd>
              </div>

              <div>
                <dt className="text-xs text-[#56635A]">Colour &amp; Sex</dt>
                <dd className="font-medium text-[#1E2420] mt-0.5">
                  {puppy.colour} · {puppy.sex}
                </dd>
              </div>

              <div>
                <dt className="text-xs text-[#56635A]">Microchip Number</dt>
                <dd className="font-mono text-xs sm:text-sm font-medium text-[#1E2420] mt-0.5 tabular-nums">
                  {puppy.microchipNumber || 'Supplied upon verification'}
                </dd>
              </div>

              <div>
                <dt className="text-xs text-[#56635A]">Victorian PER Source</dt>
                <dd className="font-mono text-xs sm:text-sm font-medium text-[#1E2420] mt-0.5 tabular-nums">
                  {puppy.sourceNumber || 'Supplied upon verification'}
                </dd>
              </div>
            </dl>

            {/* Verified Health & Vaccination Records */}
            <div className="border border-[#E5DEC9] rounded-2xl p-6 space-y-2.5 bg-[#F1ECE1]/50">
              <h2 className="font-serif text-xl font-semibold text-[#1C3A2B]">
                Health &amp; Vaccination Records
              </h2>
              {puppy.healthRecordsVerified ? (
                <>
                  <p className="text-sm text-[#3F4A43] leading-relaxed">
                    {puppy.healthSummary ||
                      'Verified veterinary check completed for this individual puppy.'}
                  </p>
                  {puppy.vaccinationStatus && (
                    <p className="text-xs text-[#1E2420] pt-2 border-t border-[#E5DEC9]">
                      <strong>Vaccination Record:</strong> {puppy.vaccinationStatus}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-sm text-[#56635A] leading-relaxed">
                  Verified veterinary and vaccination records for this individual puppy
                  will appear here once confirmed and uploaded by the breeder.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#puppy-enquiry"
                className="px-6 py-3 rounded-lg bg-[#1C3A2B] text-[#FAF8F3] text-sm font-medium hover:bg-[#264D3A] transition-colors"
              >
                Enquire About {puppy.isDemonstration ? 'Upcoming Litters' : puppy.name}
              </a>

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#1C3A2B] text-[#1C3A2B] text-sm font-medium hover:bg-[#F1ECE1] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  WhatsApp
                </a>
              )}

              <a
                href={PER_VERIFICATION_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#56635A] hover:text-[#1C3A2B] underline underline-offset-4"
              >
                Verify Source Number
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Specific Puppy Enquiry Section */}
        <div id="puppy-enquiry" className="mt-16 pt-12 border-t border-[#E5DEC9] max-w-3xl">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C3A2B] mb-2">
            Enquire About {puppy.name}
          </h2>
          <p className="text-sm text-[#3F4A43] mb-6">
            Share a little about your home and family below. Enquiries go directly to our
            breeder inbox.
          </p>
          <EnquiryForm
            enquiryType="puppy"
            puppyId={puppy.id}
            puppyName={puppy.name}
            isDemonstration={puppy.isDemonstration}
          />
        </div>
      </section>

      <MediaLightbox
        items={mediaItems}
        initialIndex={lightboxOpenIndex}
        onClose={() => setLightboxOpenIndex(null)}
      />
    </>
  );
}
