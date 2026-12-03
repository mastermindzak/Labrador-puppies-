import { Link } from 'react-router-dom';
import { GENERATED_IMAGES } from '../data/seedData';
import { useSiteData } from '../context/SiteDataContext';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';

export function AboutPage() {
  const { pageContent, parents, isUsingDemoParents } = useSiteData();

  return (
    <>
      <SeoHead
        title="About Us & Our Labradors | Labrador Retriever Puppies Victoria"
        description="Learn about our breeding philosophy, puppy welfare approach, responsible placement commitment, and parent Labrador Retrievers in Victoria, Australia."
        path="/about"
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
        <div className="max-w-3xl space-y-4">
          <p className="text-xs font-medium text-[#6D523E]">About Us · Victoria, Australia</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1C3A2B]">
            Raised With Patience, Transparency &amp; Care
          </h1>
          <p className="text-base sm:text-lg text-[#3F4A43] leading-relaxed">
            Labrador Retriever Puppies is dedicated to raising Chocolate, Yellow, and Black
            Labrador Retrievers in Victoria, Australia with an emphasis on steady
            temperament, clean living environments, and honest communication.
          </p>
        </div>

        {/* Hero environmental photograph */}
        <div className="mt-10 rounded-2xl overflow-hidden border border-[#E5DEC9] aspect-[16/9] max-h-[520px] bg-[#EAE3D3]">
          <SafeImage
            src={GENERATED_IMAGES.motherNursery}
            alt="Labrador Retriever mother resting calmly with her puppies inside a clean timber nursery in Victoria"
            loading="eager"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Three Pillars of Practice */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-[#F1ECE1]/60 border border-[#E5DEC9] rounded-2xl p-7 space-y-3">
            <h2 className="font-serif text-2xl font-semibold text-[#1C3A2B]">
              Our Breeding Philosophy
            </h2>
            <p className="text-sm sm:text-base text-[#3F4A43] leading-relaxed whitespace-pre-line">
              {pageContent.aboutPhilosophy}
            </p>
          </div>

          <div className="bg-[#F1ECE1]/60 border border-[#E5DEC9] rounded-2xl p-7 space-y-3">
            <h2 className="font-serif text-2xl font-semibold text-[#1C3A2B]">
              Approach to Puppy Welfare
            </h2>
            <p className="text-sm sm:text-base text-[#3F4A43] leading-relaxed whitespace-pre-line">
              {pageContent.aboutWelfare}
            </p>
          </div>

          <div className="bg-[#F1ECE1]/60 border border-[#E5DEC9] rounded-2xl p-7 space-y-3">
            <h2 className="font-serif text-2xl font-semibold text-[#1C3A2B]">
              Responsible Placement
            </h2>
            <p className="text-sm sm:text-base text-[#3F4A43] leading-relaxed whitespace-pre-line">
              {pageContent.aboutPlacement}
            </p>
          </div>
        </div>
      </section>

      {/* Parent Dogs Section */}
      <section className="bg-[#F1ECE1]/55 border-y border-[#E5DEC9] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10 space-y-2">
            <p className="text-xs font-medium text-[#6D523E]">Meet Our Labradors</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C3A2B]">
              Our Parent Dogs
            </h2>
            <p className="text-sm sm:text-base text-[#3F4A43]">
              {isUsingDemoParents
                ? 'Example parent profiles are shown below until the breeder publishes individual parent dog records in the dashboard.'
                : 'Meet the Labrador mothers and fathers shaping the gentle nature of our puppies.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {parents.map((dog) => (
              <article
                key={dog.id}
                className="bg-[#FAF8F3] border border-[#E5DEC9] rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-[#EAE3D3] overflow-hidden">
                  <SafeImage
                    src={dog.imageUrl}
                    alt={dog.altText}
                    className="w-full h-full object-cover"
                    fallbackTitle={dog.name}
                  />
                </div>
                <div className="p-6 sm:p-7 space-y-3">
                  <p className="text-xs text-[#6D523E] font-medium">
                    <span>{dog.role}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{dog.colour} Labrador</span>
                  </p>
                  <h3 className="font-serif text-2xl font-semibold text-[#1C3A2B]">
                    {dog.name}
                  </h3>
                  <p className="text-sm font-medium text-[#1E2420]">
                    Temperament: {dog.temperament}
                  </p>
                  <p className="text-sm text-[#3F4A43] leading-relaxed">
                    {dog.description}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap gap-4">
            <Link
              to="/puppies"
              className="px-6 py-3 rounded-lg bg-[#1C3A2B] text-[#FAF8F3] text-sm font-medium hover:bg-[#264D3A] transition-colors"
            >
              Browse Puppy Listings
            </Link>
            <Link
              to="/gallery"
              className="px-6 py-3 rounded-lg border border-[#C9BFA8] text-[#1E2420] text-sm font-medium hover:bg-[#EAE3D3] transition-colors"
            >
              View Photo Gallery
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
