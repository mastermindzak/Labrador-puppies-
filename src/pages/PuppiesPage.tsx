import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { GENERATED_IMAGES } from '../data/seedData';
import { useSiteData } from '../context/SiteDataContext';
import { PER_VERIFICATION_URL } from '../firebase';
import { PuppyColour, PuppyStatus } from '../types';
import { canShowAsAvailableForPurchase } from '../utils/validation';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';
import { PuppyCard } from '../components/PuppyCard';

const CATEGORY_CARDS: Array<{
  colour: PuppyColour;
  title: string;
  subtitle: string;
  image: string;
}> = [
  {
    colour: 'Yellow',
    title: 'Yellow Labrador Puppies',
    subtitle: 'Cream to golden coats with gentle, warm family temperaments',
    image: GENERATED_IMAGES.yellowPuppy,
  },
  {
    colour: 'Chocolate',
    title: 'Chocolate Labrador Puppies',
    subtitle: 'Rich cocoa coats with affectionate, playful personalities',
    image: GENERATED_IMAGES.chocolatePuppy,
  },
  {
    colour: 'Black',
    title: 'Black Labrador Puppies',
    subtitle: 'Glossy dark coats with calm, attentive expressions',
    image: GENERATED_IMAGES.blackPuppy,
  },
];

const COLOURS: Array<{ value: 'All' | PuppyColour; label: string }> = [
  { value: 'All', label: 'All Colours' },
  { value: 'Yellow', label: 'Yellow Labrador Puppies' },
  { value: 'Chocolate', label: 'Chocolate Labrador Puppies' },
  { value: 'Black', label: 'Black Labrador Puppies' },
];

const STATUSES: Array<'All' | PuppyStatus> = [
  'All',
  'Available',
  'Reserved',
  'Unavailable',
  'Adopted',
];

export function PuppiesPage() {
  const { puppies, isUsingDemoPuppies, loading } = useSiteData();
  const [searchTerm, setSearchTerm] = useState('');
  const [colourFilter, setColourFilter] = useState<'All' | PuppyColour>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | PuppyStatus>('All');

  const countsByColour = useMemo(() => {
    const counts: Record<PuppyColour, number> = { Yellow: 0, Chocolate: 0, Black: 0 };
    if (!isUsingDemoPuppies) {
      puppies.forEach((p) => {
        counts[p.colour] = (counts[p.colour] || 0) + 1;
      });
    }
    return counts;
  }, [puppies, isUsingDemoPuppies]);

  const filteredPuppies = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return puppies.filter((puppy) => {
      if (colourFilter !== 'All' && puppy.colour !== colourFilter) return false;

      if (statusFilter === 'Available') {
        if (!canShowAsAvailableForPurchase(puppy)) return false;
      } else if (statusFilter !== 'All' && puppy.status !== statusFilter) {
        return false;
      }

      if (!q) return true;
      return (
        puppy.name.toLowerCase().includes(q) ||
        puppy.colour.toLowerCase().includes(q) ||
        puppy.description.toLowerCase().includes(q) ||
        puppy.microchipNumber.toLowerCase().includes(q) ||
        puppy.sourceNumber.toLowerCase().includes(q)
      );
    });
  }, [puppies, searchTerm, colourFilter, statusFilter]);

  return (
    <>
      <SeoHead
        title="Puppy Catalogue & Gallery | Labrador Retriever Puppies Victoria"
        description="Browse Yellow, Chocolate, and Black Labrador Retriever puppy profiles in Victoria, Australia with large photo galleries, videos, and verified compliance details."
        path="/puppies"
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20">
        <div className="max-w-3xl space-y-3 mb-10">
          <p className="text-xs font-medium text-[#6D523E]">
            Puppy Catalogue · Victoria, Australia
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1C3A2B]">
            Labrador Puppy Catalogue
          </h1>
          <p className="text-base text-[#3F4A43] leading-relaxed">
            Explore our three Labrador coat categories below. Open any individual profile
            to view multi-photo galleries, full-screen enlarged views, videos, and
            verified identification details.
          </p>
        </div>

        {/* 3 Visual Category Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {CATEGORY_CARDS.map((cat) => {
            const active = colourFilter === cat.colour;
            return (
              <button
                key={cat.colour}
                type="button"
                onClick={() =>
                  setColourFilter((prev) => (prev === cat.colour ? 'All' : cat.colour))
                }
                className={`text-left rounded-2xl overflow-hidden border transition-all bg-white ${
                  active
                    ? 'border-[#1C3A2B] ring-2 ring-[#1C3A2B]/25'
                    : 'border-[#E5DEC9] hover:border-[#1C3A2B]/50'
                }`}
              >
                <div className="aspect-[16/10] bg-[#EAE3D3] overflow-hidden">
                  <SafeImage
                    src={cat.image}
                    alt={cat.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-serif text-lg font-semibold text-[#1C3A2B]">
                      {cat.title}
                    </h2>
                    {!isUsingDemoPuppies && (
                      <span className="text-xs font-mono text-[#56635A] tabular-nums">
                        {countsByColour[cat.colour]}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#56635A] leading-relaxed">{cat.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Sample Layout / Compliance Banner */}
        <div className="mb-8 rounded-2xl bg-[#F1ECE1]/70 border border-[#E5DEC9] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#1C3A2B]">
              {isUsingDemoPuppies
                ? 'Sample Layouts Only — No Puppies Currently Listed For Sale'
                : 'Victorian Pet Exchange Register Compliance'}
            </p>
            <p className="text-xs sm:text-sm text-[#3F4A43]">
              {isUsingDemoPuppies
                ? 'Sample visual layouts are shown below until genuine puppy photographs and verified details are uploaded by the breeder. No fictional puppy is presented as available.'
                : 'Puppies marked Available include verified 15-digit microchip numbers and Victorian Pet Exchange Register source details.'}
            </p>
          </div>
          <a
            href={PER_VERIFICATION_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs sm:text-sm font-medium text-[#1C3A2B] underline underline-offset-4 hover:text-[#264D3A] whitespace-nowrap shrink-0"
          >
            Verify on Pet Exchange Register
          </a>
        </div>

        {/* Search & Filter Controls */}
        <div className="mb-10 flex flex-col gap-4 pb-6 border-b border-[#E5DEC9]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-[#56635A] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by puppy name, colour, or microchip..."
                aria-label="Search puppies"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-[#D4CCB8] text-sm text-[#1E2420] focus:border-[#1C3A2B]"
              />
            </div>

            <div
              role="group"
              aria-label="Filter by availability"
              className="flex flex-wrap items-center gap-1 p-1 bg-[#F1ECE1] border border-[#E5DEC9] rounded-lg self-start lg:self-auto"
            >
              {STATUSES.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    statusFilter === status
                      ? 'bg-[#1C3A2B] text-[#FAF8F3]'
                      : 'text-[#56635A] hover:text-[#1E2420]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div
            role="group"
            aria-label="Filter by coat category"
            className="flex flex-wrap items-center gap-2"
          >
            {COLOURS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setColourFilter(item.value)}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  colourFilter === item.value
                    ? 'bg-[#1C3A2B] text-[#FAF8F3]'
                    : 'bg-white text-[#56635A] border border-[#E5DEC9] hover:text-[#1E2420]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-96 rounded-2xl bg-[#F1ECE1] border border-[#E5DEC9] animate-pulse"
              />
            ))}
          </div>
        ) : filteredPuppies.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPuppies.map((puppy) => (
              <PuppyCard key={puppy.id} puppy={puppy} />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-[#E5DEC9] rounded-2xl p-10 text-center space-y-3">
            <h2 className="font-serif text-2xl font-semibold text-[#1C3A2B]">
              No matching puppies in this filter
            </h2>
            <p className="text-sm text-[#3F4A43] max-w-md mx-auto">
              Clear your filters to browse all categories, or send us an enquiry about
              upcoming Yellow, Chocolate, or Black Labrador litters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setColourFilter('All');
                setStatusFilter('All');
              }}
              className="px-4 py-2 rounded-lg border border-[#1C3A2B] text-[#1C3A2B] text-sm font-medium hover:bg-[#1C3A2B] hover:text-[#FAF8F3] transition-colors"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>
    </>
  );
}
