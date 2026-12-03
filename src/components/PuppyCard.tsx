import { Link } from 'react-router-dom';
import { Puppy } from '../types';
import {
  calculateAgeLabel,
  canShowAsAvailableForPurchase,
  formatAustralianDate,
  getFeaturedImage,
} from '../utils/validation';
import { SafeImage } from './SafeImage';

export function PuppyCard({ puppy }: { puppy: Puppy }) {
  const genuinelyAvailable = canShowAsAvailableForPurchase(puppy);
  const displayStatus = puppy.isDemonstration
    ? 'Sample Layout Only'
    : puppy.status === 'Available' && !genuinelyAvailable
      ? 'Pending Verification'
      : puppy.status;

  const statusColorClass =
    displayStatus === 'Available'
      ? 'text-[#1C3A2B] font-semibold'
      : displayStatus === 'Reserved'
        ? 'text-[#6D523E] font-medium'
        : 'text-[#56635A] font-medium';

  const featuredImage = getFeaturedImage(puppy);
  const mediaLabel = [
    puppy.images.length > 0
      ? `${puppy.images.length} photo${puppy.images.length === 1 ? '' : 's'}`
      : null,
    puppy.videos.length > 0
      ? `${puppy.videos.length} video${puppy.videos.length === 1 ? '' : 's'}`
      : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <article className="group bg-white border border-[#E5DEC9] rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 shadow-[0_2px_12px_rgba(28,58,43,0.04)]">
      <Link
        to={`/puppies/${puppy.slug}`}
        className="block aspect-[4/3] overflow-hidden bg-[#EAE3D3]"
      >
        <SafeImage
          src={featuredImage}
          alt={`${puppy.colour} Labrador Retriever puppy — ${puppy.name}`}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          fallbackTitle={puppy.name}
        />
      </Link>

      <div className="p-6 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className={statusColorClass}>{displayStatus}</span>
            <span className="text-[#56635A]">{calculateAgeLabel(puppy.dateOfBirth)}</span>
          </div>

          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-serif text-xl font-semibold text-[#1E2420] leading-snug">
              <Link
                to={`/puppies/${puppy.slug}`}
                className="hover:text-[#1C3A2B] transition-colors"
              >
                {puppy.name}
              </Link>
            </h3>
            {puppy.price && !puppy.isDemonstration && (
              <span className="text-sm font-semibold text-[#1C3A2B] tabular-nums shrink-0">
                {puppy.price}
              </span>
            )}
          </div>

          <p className="text-xs text-[#56635A]">
            <span>{puppy.colour} Labrador</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>{puppy.sex}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>Born {formatAustralianDate(puppy.dateOfBirth)}</span>
          </p>

          <p className="text-sm text-[#3F4A43] leading-relaxed line-clamp-2 pt-1">
            {puppy.description}
          </p>
        </div>

        <div className="pt-4 border-t border-[#E5DEC9] flex items-center justify-between gap-4">
          <span className="text-xs text-[#56635A] truncate">
            {mediaLabel || 'Gallery profile'}
          </span>
          <Link
            to={`/puppies/${puppy.slug}`}
            className="text-sm font-medium text-[#1C3A2B] hover:text-[#264D3A] underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            View Photos &amp; Profile
          </Link>
        </div>
      </div>
    </article>
  );
}
