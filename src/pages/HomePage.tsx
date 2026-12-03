import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { GENERATED_IMAGES } from '../data/seedData';
import { useSiteData } from '../context/SiteDataContext';
import { PER_VERIFICATION_URL } from '../firebase';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';
import { PuppyCard } from '../components/PuppyCard';

const REASONS = [
  {
    index: '01.',
    title: 'Home-Raised Socialisation',
    body: 'Every litter grows inside our Victorian household and sunlit nursery, gently introduced to everyday sounds, textures, and calm handling before transitioning to new homes.',
  },
  {
    index: '02.',
    title: 'Transparent Health Records',
    body: 'We maintain clear veterinary check, microchipping, worming, and vaccination records for each individual puppy and share every document openly prior to placement.',
  },
  {
    index: '03.',
    title: 'Victorian PER Compliance',
    body: 'Every genuine puppy advertisement carries its verified 15-digit microchip number and Victorian Pet Exchange Register source number for independent verification.',
  },
  {
    index: '04.',
    title: 'Thoughtful Lifetime Support',
    body: 'Our commitment continues beyond pickup day with practical nutrition, early training, and settling-in guidance tailored to Labrador Retrievers.',
  },
];

export function HomePage() {
  const { puppies, isUsingDemoPuppies, testimonials, pageContent, contactSettings } =
    useSiteData();
  const featuredPuppies = puppies.slice(0, 3);

  return (
    <>
      <SeoHead
        title="Labrador Retriever Puppies | Victoria, Australia"
        description="Labrador Retriever puppies in Victoria, Australia. Discover ethically raised Chocolate, Yellow, and Black Labrador puppies with verified care records."
        path="/"
      />

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 lg:pt-12 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex flex-col justify-center space-y-6"
          >
            <p className="text-xs font-medium tracking-wide text-[#6D523E]">
              Victoria, Australia · Chocolate, Yellow &amp; Black Labradors
            </p>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.35rem] font-semibold tracking-tight text-[#1C3A2B] leading-[1.1]">
              A Loving Companion Starts Here.
            </h1>

            <p className="text-base sm:text-lg text-[#3F4A43] leading-relaxed max-w-xl">
              {pageContent.heroIntro}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/puppies"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#1C3A2B] text-[#FAF8F3] text-sm font-medium hover:bg-[#264D3A] transition-colors whitespace-nowrap shrink-0"
              >
                Explore Available Puppies
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-lg border border-[#C9BFA8] text-[#1E2420] text-sm font-medium hover:bg-[#F1ECE1] transition-colors whitespace-nowrap shrink-0"
              >
                Meet Our Labradors
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <div className="h-full min-h-[280px] sm:min-h-[380px] lg:min-h-[460px] rounded-2xl overflow-hidden border border-[#E5DEC9] bg-[#EAE3D3] shadow-sm">
              <SafeImage
                src={GENERATED_IMAGES.hero}
                alt="Yellow, Chocolate, and Black Labrador Retriever puppies sitting together on sunlit green pasture in Victoria, Australia"
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
          </motion.div>
        </div>

        {/* Clean editorial summary strip below hero */}
        <div className="mt-12 pt-8 border-t border-[#E5DEC9] grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
          <div>
            <p className="font-serif text-base font-semibold text-[#1C3A2B]">
              Three Classic Colours
            </p>
            <p className="text-[#56635A] mt-1">
              Chocolate, Yellow, and Black Labrador Retriever puppies raised in Victoria.
            </p>
          </div>
          <div>
            <p className="font-serif text-base font-semibold text-[#1C3A2B]">
              Verified Identification
            </p>
            <p className="text-[#56635A] mt-1">
              Microchip and Victorian Pet Exchange Register source details checked before sale.
            </p>
          </div>
          <div>
            <p className="font-serif text-base font-semibold text-[#1C3A2B]">
              Calm Placement Process
            </p>
            <p className="text-[#56635A] mt-1">
              Open conversations, home suitability matching, and unhurried family introductions.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Puppy Listings */}
      <section className="bg-[#F1ECE1]/55 border-y border-[#E5DEC9] py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium text-[#6D523E]">
                Yellow, Chocolate &amp; Black Labradors · Victoria, Australia
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C3A2B]">
                {isUsingDemoPuppies ? 'Puppy Catalogue Preview' : 'Featured Puppies'}
              </h2>
              <p className="text-sm sm:text-base text-[#3F4A43] leading-relaxed">
                {isUsingDemoPuppies
                  ? 'Sample category layouts are shown below until genuine puppy photographs and details are uploaded. No fictional puppy is advertised as available for purchase.'
                  : 'Every puppy displayed as available includes verified microchip and Victorian Pet Exchange Register details.'}
              </p>
            </div>

            <Link
              to="/puppies"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#1C3A2B] hover:text-[#264D3A] underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              View All Puppies
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredPuppies.map((puppy) => (
              <PuppyCard key={puppy.id} puppy={puppy} />
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-medium text-[#6D523E]">Our Standards</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C3A2B]">
              Why Families Choose Our Labradors
            </h2>
            <p className="text-base text-[#3F4A43] leading-relaxed">
              We focus exclusively on healthy, well-socialised Labrador Retrievers raised
              with patience, honesty, and respect for Victorian animal welfare legislation.
            </p>
            <div className="rounded-2xl overflow-hidden border border-[#E5DEC9] aspect-[16/10] bg-[#EAE3D3]">
              <SafeImage
                src={GENERATED_IMAGES.motherNursery}
                alt="Yellow Labrador Retriever mother resting comfortably with her young puppies in a clean timber nursery"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-[#E5DEC9] border-t border-b border-[#E5DEC9]">
            {REASONS.map((item) => (
              <div key={item.index} className="py-6 sm:py-7 grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-2 font-serif text-lg font-medium text-[#6D523E] tabular-nums">
                  {item.index}
                </div>
                <div className="sm:col-span-10 space-y-1.5">
                  <h3 className="font-serif text-xl font-semibold text-[#1E2420]">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#3F4A43] leading-relaxed">
                    {item.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Puppy Care & Responsible Ownership Highlight */}
      <section className="bg-[#1C3A2B] text-[#FAF8F3] py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-medium text-[#E5DEC9]">
              Responsible Ownership · Victoria
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#FAF8F3]">
              Preparing for Life With a Labrador Retriever
            </h2>
            <p className="text-base text-[#FAF8F3]/85 leading-relaxed">
              Labrador Retrievers thrive on gentle consistency, balanced nutrition, safe
              low-impact exercise while joints develop, and early positive socialisation.
              Read our practical care guide covering veterinary checks, worming schedules,
              grooming, and preparing your home before bringing a puppy home.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/health-and-care"
                className="px-6 py-3 rounded-lg bg-[#FAF8F3] text-[#1C3A2B] text-sm font-medium hover:bg-[#F1ECE1] transition-colors"
              >
                Read Health &amp; Puppy Care
              </Link>
              <a
                href={PER_VERIFICATION_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 rounded-lg border border-[#FAF8F3]/35 text-[#FAF8F3] text-sm font-medium hover:bg-[#FAF8F3]/10 transition-colors"
              >
                Verify on Pet Exchange Register
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-[#FAF8F3]/15 aspect-[4/3] bg-[#264D3A]">
              <SafeImage
                src={GENERATED_IMAGES.countryPaddock}
                alt="Adult Chocolate and Black Labrador Retrievers walking across a sunlit Victorian country paddock"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section — Strictly Genuine Reviews Only */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="max-w-2xl mb-10 space-y-2">
          <p className="text-xs font-medium text-[#6D523E]">Owner Perspectives</p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C3A2B]">
            Genuine Family Reviews
          </h2>
          <p className="text-sm sm:text-base text-[#3F4A43]">
            We publish only verified feedback shared directly by families who have welcomed
            one of our Labradors.
          </p>
        </div>

        {testimonials.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.map((review) => (
              <blockquote
                key={review.id}
                className="bg-[#F1ECE1]/60 border border-[#E5DEC9] rounded-2xl p-6 flex flex-col justify-between gap-5"
              >
                <p className="text-sm sm:text-base text-[#1E2420] leading-relaxed">
                  &ldquo;{review.quote}&rdquo;
                </p>
                <footer className="pt-4 border-t border-[#E5DEC9] text-xs text-[#56635A]">
                  <p className="font-semibold text-[#1C3A2B]">{review.authorName}</p>
                  <p className="mt-0.5">
                    {review.location}
                    {review.puppyName && (
                      <>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>Puppy: {review.puppyName}</span>
                      </>
                    )}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{review.dateLabel}</span>
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        ) : (
          <div className="bg-[#F1ECE1]/50 border border-[#E5DEC9] rounded-2xl p-8 max-w-3xl">
            <p className="font-serif text-lg font-medium text-[#1C3A2B] mb-2">
              Verified Reviews Published As Received
            </p>
            <p className="text-sm text-[#3F4A43] leading-relaxed">
              No fabricated reviews are displayed on this site. Genuine owner feedback
              shared by Victorian families appears here once verified and published by our
              breeder team.
            </p>
          </div>
        )}
      </section>

      {/* Final Enquiry Call-to-Action */}
      <section className="border-t border-[#E5DEC9] bg-[#F1ECE1]/65 py-16 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C3A2B]">
            Ready to Start a Conversation?
          </h2>
          <p className="text-base text-[#3F4A43] leading-relaxed max-w-2xl mx-auto">
            Whether you are exploring Chocolate, Yellow, or Black Labrador Retriever puppies
            in Victoria or preparing for a future litter, we welcome thoughtful questions.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link
              to="/contact"
              className="px-6 py-3.5 rounded-lg bg-[#1C3A2B] text-[#FAF8F3] text-sm font-medium hover:bg-[#264D3A] transition-colors"
            >
              Send an Enquiry
            </Link>
            <Link
              to="/adoption-process"
              className="px-6 py-3.5 rounded-lg border border-[#C9BFA8] text-[#1E2420] text-sm font-medium hover:bg-[#EAE3D3] transition-colors"
            >
              View Adoption Process
            </Link>
            {contactSettings.facebookUrl && (
              <a
                href={contactSettings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 rounded-lg border border-[#1C3A2B] text-[#1C3A2B] text-sm font-medium hover:bg-[#EAE3D3] transition-colors"
              >
                Visit Our Facebook Page
              </a>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
