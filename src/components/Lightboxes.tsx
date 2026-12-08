"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { PortfolioItem } from "@/lib/types";
import { extractInstagramReelId } from "@/lib/validation";

interface ImageLightboxProps {
  items: PortfolioItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
  onBookSimilar?: (category: string) => void;
}

export function ImageLightbox({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
  onBookSimilar,
}: ImageLightboxProps) {
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    setZoom(1);
  }, [activeIndex]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onChangeIndex((activeIndex + 1) % items.length);
      if (e.key === "ArrowLeft")
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, items.length, onChangeIndex, onClose]);

  const item = activeIndex !== null ? items[activeIndex] : null;

  return (
    <AnimatePresence>
      {item && activeIndex !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex flex-col justify-between bg-black/95 p-4 backdrop-blur-md sm:p-8"
          onClick={onClose}
        >
          {/* Top Controls */}
          <div
            className="flex items-center justify-between gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <span className="text-xs uppercase tracking-[0.2em] text-[#C9A44C]">
                {item.culture_tag || item.category} • {activeIndex + 1} / {items.length}
              </span>
              <h3 className="font-serif text-lg font-semibold text-[#F5F2EA] sm:text-2xl">
                {item.title}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
                className="rounded-full border border-[#C9A44C]/35 bg-[#171717] p-2.5 text-[#E8D6A3] transition hover:border-[#C9A44C]"
                aria-label="Zoom Out"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(3, Number((z + 0.5).toFixed(1))))}
                className="rounded-full border border-[#C9A44C]/35 bg-[#171717] p-2.5 text-[#E8D6A3] transition hover:border-[#C9A44C]"
                aria-label="Zoom In"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                className="rounded-full border border-[#C9A44C]/35 bg-[#171717] p-2.5 text-[#E8D6A3] transition hover:border-[#C9A44C]"
                aria-label="Reset Zoom"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[#C9A44C]/50 bg-[#C9A44C]/15 p-2.5 text-[#F5F2EA] transition hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
                aria-label="Close Lightbox"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Center Image */}
          <div
            className="relative my-4 flex flex-1 items-center justify-center overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {items.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  onChangeIndex((activeIndex - 1 + items.length) % items.length)
                }
                className="absolute left-2 z-10 rounded-full border border-[#C9A44C]/40 bg-black/70 p-3 text-[#E8D6A3] transition hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <div className="flex max-h-[75vh] max-w-[90vw] items-center justify-center overflow-auto">
              <img
                src={item.image_url}
                alt={item.title}
                style={{ transform: `scale(${zoom})` }}
                className="max-h-[72vh] w-auto rounded-lg object-contain transition-transform duration-200"
              />
            </div>

            {items.length > 1 && (
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
                className="absolute right-2 z-10 rounded-full border border-[#C9A44C]/40 bg-black/70 p-3 text-[#E8D6A3] transition hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
                aria-label="Next image"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Caption & CTA */}
          <div
            className="flex flex-col items-start justify-between gap-4 border-t border-[#C9A44C]/20 pt-4 sm:flex-row sm:items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="max-w-2xl">
              <p className="text-sm text-[#F5F2EA]/85">{item.description}</p>
              {item.is_placeholder && (
                <span className="mt-1 inline-block rounded bg-[#C9A44C]/15 px-2 py-0.5 text-[11px] text-[#E8D6A3]">
                  {item.source_label || "Licensed Demonstration Showcase"}
                </span>
              )}
            </div>
            {onBookSimilar && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBookSimilar(item.category);
                }}
                className="shrink-0 rounded-full bg-gradient-to-r from-[#C9A44C] to-[#E8D6A3] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B0B0B] transition hover:shadow-[0_0_24px_rgba(201,164,76,0.45)]"
              >
                Book Similar Shoot
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface VideoLightboxProps {
  item: PortfolioItem | null;
  onClose: () => void;
}

export function VideoLightbox({ item, onClose }: VideoLightboxProps) {
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [item, onClose]);

  const reelId = item?.instagram_url
    ? extractInstagramReelId(item.instagram_url)
    : "";

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/95 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <div
            className="relative w-full max-w-4xl rounded-2xl border border-[#C9A44C]/35 bg-[#111111] p-4 shadow-[0_0_50px_rgba(201,164,76,0.18)] sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <span className="text-xs uppercase tracking-[0.2em] text-[#C9A44C]">
                  {item.category}
                </span>
                <h3 className="font-serif text-xl font-semibold text-[#F5F2EA] sm:text-2xl">
                  {item.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[#C9A44C]/40 p-2 text-[#E8D6A3] transition hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
                aria-label="Close Video Player"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {item.media_type === "youtube" && item.youtube_id ? (
              <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
                <iframe
                  src={`https://www.youtube.com/embed/${item.youtube_id}?autoplay=1&rel=0`}
                  title={item.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : item.media_type === "instagram_reel" && reelId ? (
              <div className="flex flex-col items-center gap-4">
                <div className="aspect-[9/16] w-full max-w-[360px] overflow-hidden rounded-xl border border-[#C9A44C]/25 bg-black">
                  <iframe
                    src={`https://www.instagram.com/reel/${reelId}/embed`}
                    title={item.title}
                    className="h-full w-full"
                    allowTransparency
                    allowFullScreen
                  />
                </div>
                <a
                  href={item.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C9A44C]/50 px-5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#E8D6A3] transition hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
                >
                  Open Reel on Instagram <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            ) : item.video_url ? (
              <video
                src={item.video_url}
                controls
                autoPlay
                className="aspect-video w-full rounded-xl bg-black"
              />
            ) : null}

            {item.description && (
              <p className="mt-4 text-sm text-[#F5F2EA]/80">{item.description}</p>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
