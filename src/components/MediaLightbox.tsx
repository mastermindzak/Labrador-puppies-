import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { SafeImage } from './SafeImage';

export interface LightboxMediaItem {
  id: string;
  mediaType: 'image' | 'video';
  src: string;
  alt: string;
  title: string;
  subtitle?: string;
  caption?: string;
}

interface MediaLightboxProps {
  items: LightboxMediaItem[];
  initialIndex: number | null;
  onClose: () => void;
}

export function MediaLightbox({ items, initialIndex, onClose }: MediaLightboxProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(initialIndex);
  const [zoomed, setZoomed] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setActiveIndex(initialIndex);
    setZoomed(false);
  }, [initialIndex]);

  const showPrev = useCallback(() => {
    setZoomed(false);
    setActiveIndex((prev) => {
      if (prev === null || items.length === 0) return null;
      return (prev - 1 + items.length) % items.length;
    });
  }, [items.length]);

  const showNext = useCallback(() => {
    setZoomed(false);
    setActiveIndex((prev) => {
      if (prev === null || items.length === 0) return null;
      return (prev + 1) % items.length;
    });
  }, [items.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, onClose, showPrev, showNext]);

  if (activeIndex === null || !items[activeIndex]) return null;
  const activeItem = items[activeIndex];

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || zoomed) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 45) {
      if (delta > 0) showPrev();
      else showNext();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={activeItem.title}
      className="fixed inset-0 z-50 bg-[#0D1611]/95 backdrop-blur-sm flex flex-col justify-between p-3 sm:p-6"
      onClick={onClose}
    >
      {/* Top Toolbar */}
      <div
        className="flex items-center justify-between gap-4 text-[#FAF8F3] max-w-6xl w-full mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          {activeItem.subtitle && (
            <p className="text-xs text-[#E5DEC9] truncate">{activeItem.subtitle}</p>
          )}
          <h2 className="font-serif text-base sm:text-xl font-semibold truncate">
            {activeItem.title}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-mono text-[#E5DEC9] tabular-nums mr-2">
            {activeIndex + 1} / {items.length}
          </span>

          {activeItem.mediaType === 'image' && (
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              aria-label={zoomed ? 'Reset zoom' : 'Enlarge photograph'}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#FAF8F3]/12 hover:bg-[#FAF8F3]/20 text-xs font-medium text-[#FAF8F3] transition-colors"
            >
              {zoomed ? (
                <>
                  <ZoomOut className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Fit</span>
                </>
              ) : (
                <>
                  <ZoomIn className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Enlarge</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close full-screen gallery"
            className="w-10 h-10 rounded-lg bg-[#FAF8F3]/12 hover:bg-[#FAF8F3]/20 text-[#FAF8F3] flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Viewport */}
      <div
        className="relative flex-1 flex items-center justify-center my-3 max-w-6xl w-full mx-auto overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {activeItem.mediaType === 'video' ? (
          <video
            key={activeItem.src}
            src={activeItem.src}
            controls
            autoPlay
            playsInline
            className="max-h-[70vh] max-w-full rounded-xl bg-black"
          />
        ) : (
          <div
            className={`w-full h-full flex items-center justify-center ${
              zoomed ? 'overflow-auto cursor-zoom-out' : 'cursor-zoom-in'
            }`}
            onClick={() => setZoomed((z) => !z)}
          >
            <SafeImage
              src={activeItem.src}
              alt={activeItem.alt}
              className={`rounded-lg transition-transform duration-200 ${
                zoomed
                  ? 'scale-150 sm:scale-[1.85] max-h-[70vh] object-contain'
                  : 'max-h-[70vh] max-w-full object-contain'
              }`}
            />
          </div>
        )}

        {items.length > 1 && (
          <>
            <button
              type="button"
              onClick={showPrev}
              aria-label="Previous media item"
              className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#1C3A2B]/85 text-[#FAF8F3] flex items-center justify-center hover:bg-[#1C3A2B] transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={showNext}
              aria-label="Next media item"
              className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#1C3A2B]/85 text-[#FAF8F3] flex items-center justify-center hover:bg-[#1C3A2B] transition-colors"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}
      </div>

      {/* Caption & Thumbnail Strip */}
      <div
        className="max-w-6xl w-full mx-auto space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        {activeItem.caption && (
          <p className="text-xs sm:text-sm text-[#FAF8F3]/85 text-center max-w-2xl mx-auto">
            {activeItem.caption}
          </p>
        )}

        {items.length > 1 && (
          <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1">
            {items.map((item, idx) => (
              <button
                key={`${item.id}-${idx}`}
                type="button"
                onClick={() => {
                  setZoomed(false);
                  setActiveIndex(idx);
                }}
                aria-label={`Select ${item.title}`}
                className={`w-14 h-14 rounded-lg overflow-hidden border-2 shrink-0 transition-opacity ${
                  idx === activeIndex
                    ? 'border-[#FAF8F3] opacity-100'
                    : 'border-transparent opacity-55 hover:opacity-90'
                }`}
              >
                {item.mediaType === 'video' ? (
                  <div className="w-full h-full bg-[#1C3A2B] text-[#FAF8F3] flex items-center justify-center text-[10px] font-medium">
                    Video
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
    </div>
  );
}
