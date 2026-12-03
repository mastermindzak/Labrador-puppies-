import { useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { GalleryCategory } from '../types';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';
import { LightboxMediaItem, MediaLightbox } from '../components/MediaLightbox';

const CATEGORIES: Array<'All' | GalleryCategory> = [
  'All',
  'Individual Puppies',
  'Labrador Mothers',
  'Labrador Fathers',
  'Puppies Playing',
  'Growing Up',
  'Family Environment',
];

export function GalleryPage() {
  const { gallery } = useSiteData();
  const [selectedCategory, setSelectedCategory] = useState<'All' | GalleryCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') return gallery;
    return gallery.filter((item) => item.category === selectedCategory);
  }, [gallery, selectedCategory]);

  const lightboxItems: LightboxMediaItem[] = useMemo(
    () =>
      filteredItems.map((item) => ({
        id: item.id,
        mediaType: item.mediaType,
        src: item.mediaType === 'video' ? item.videoUrl : item.imageUrl,
        alt: item.altText,
        title: item.title,
        subtitle: item.category,
        caption: item.caption,
      })),
    [filteredItems]
  );

  return (
    <>
      <SeoHead
        title="Our Gallery | Labrador Retriever Puppies Victoria"
        description="View high-resolution photographs and videos of Chocolate, Yellow, and Black Labrador puppies, mothers, fathers, and home surroundings in Victoria."
        path="/gallery"
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20">
        <div className="max-w-3xl space-y-4 mb-10">
          <p className="text-xs font-medium text-[#6D523E]">
            Life in Victoria · Photo &amp; Video Gallery
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1C3A2B]">
            Our Gallery
          </h1>
          <p className="text-base text-[#3F4A43] leading-relaxed">
            Explore photographs and videos of our Labrador puppies, mothers, fathers, and
            outdoor paddocks. Tap any tile to open the full-screen viewer with zoom and
            swipe controls.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="group"
          aria-label="Filter gallery by category"
          className="flex flex-wrap gap-2 mb-10 pb-6 border-b border-[#E5DEC9]"
        >
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => {
                setSelectedCategory(category);
                setLightboxIndex(null);
              }}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === category
                  ? 'bg-[#1C3A2B] text-[#FAF8F3]'
                  : 'bg-white text-[#56635A] hover:text-[#1E2420] border border-[#E5DEC9]'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item, idx) => (
              <figure
                key={item.id}
                className="group bg-white border border-[#E5DEC9] rounded-2xl overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="relative block w-full aspect-[4/3] overflow-hidden bg-[#EAE3D3] text-left cursor-zoom-in"
                  aria-label={`Open full-screen view of ${item.title}`}
                >
                  {item.mediaType === 'video' ? (
                    <div className="w-full h-full bg-[#1C3A2B] relative flex items-center justify-center">
                      {item.imageUrl ? (
                        <SafeImage
                          src={item.imageUrl}
                          alt={item.altText}
                          className="w-full h-full object-cover opacity-80"
                        />
                      ) : (
                        <video
                          src={item.videoUrl}
                          muted
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-cover opacity-80"
                        />
                      )}
                      <span className="absolute w-14 h-14 rounded-full bg-[#FAF8F3]/95 text-[#1C3A2B] flex items-center justify-center shadow-md">
                        <Play className="w-6 h-6 ml-0.5" aria-hidden="true" />
                      </span>
                    </div>
                  ) : (
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.altText}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      fallbackTitle={item.title}
                    />
                  )}
                </button>

                <figcaption className="p-5 space-y-1.5">
                  <p className="text-xs text-[#6D523E] font-medium">
                    {item.category}
                    {item.mediaType === 'video' && (
                      <>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>Video</span>
                      </>
                    )}
                  </p>
                  <h2 className="font-serif text-lg font-semibold text-[#1C3A2B]">
                    {item.title}
                  </h2>
                  {item.caption && (
                    <p className="text-sm text-[#3F4A43] leading-relaxed">
                      {item.caption}
                    </p>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-[#E5DEC9] rounded-2xl p-10 text-center space-y-3">
            <h2 className="font-serif text-xl font-semibold text-[#1C3A2B]">
              No media in this category yet
            </h2>
            <p className="text-sm text-[#3F4A43]">
              Select another category or view all gallery items.
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="px-4 py-2 rounded-lg border border-[#1C3A2B] text-[#1C3A2B] text-sm font-medium hover:bg-[#1C3A2B] hover:text-[#FAF8F3] transition-colors"
            >
              Show All Media
            </button>
          </div>
        )}
      </section>

      <MediaLightbox
        items={lightboxItems}
        initialIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />
    </>
  );
}
