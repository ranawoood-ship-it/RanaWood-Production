"use client";

import { motion } from "framer-motion";
import { Expand, Film, Heart, Play } from "lucide-react";
import { useMemo, useState } from "react";
import type { PortfolioItem } from "@/lib/types";
import { ImageLightbox, VideoLightbox } from "./Lightboxes";

interface WeddingSectionProps {
  weddingItems: PortfolioItem[];
  preWeddingItems: PortfolioItem[];
  onBookService: (service: string) => void;
}

const CULTURES = [
  "All Cultures",
  "Hindu Wedding",
  "Muslim Wedding",
  "Sikh Wedding",
  "Christian Wedding",
] as const;

export function WeddingSection({
  weddingItems,
  preWeddingItems,
  onBookService,
}: WeddingSectionProps) {
  const [activeTab, setActiveTab] = useState<"wedding" | "pre_wedding">("wedding");
  const [cultureFilter, setCultureFilter] = useState<string>("All Cultures");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeVideo, setActiveVideo] = useState<PortfolioItem | null>(null);

  const displayedItems = useMemo(() => {
    if (activeTab === "pre_wedding") return preWeddingItems;
    if (cultureFilter === "All Cultures") return weddingItems;
    return weddingItems.filter((i) => i.culture_tag === cultureFilter);
  }, [activeTab, cultureFilter, weddingItems, preWeddingItems]);

  const photoItems = useMemo(
    () => displayedItems.filter((i) => i.media_type === "photo"),
    [displayedItems]
  );

  return (
    <section
      id="wedding-shoot"
      className="relative border-t border-[#C9A44C]/15 bg-[#111111] py-24 xl:pl-56"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65 }}
          className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div>
            <div className="mb-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.26em] text-[#C9A44C]">
              <Heart className="h-3.5 w-3.5" />
              <span>02 • Luxury Indian Weddings & Pre-Wedding Cinema</span>
            </div>
            <h2 className="font-serif text-4xl font-bold tracking-wide text-[#F5F2EA] sm:text-5xl lg:text-6xl">
              WEDDINGS – STORIES THAT LAST FOREVER
            </h2>
            <p className="mt-2 font-serif text-xl italic text-[#E8D6A3] sm:text-2xl">
              Every Love Story Deserves a Cinematic Experience.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              onBookService(
                activeTab === "pre_wedding" ? "Pre-Wedding Shoot" : "Wedding Shoot"
              )
            }
            className="self-start rounded-full bg-gradient-to-r from-[#C9A44C] to-[#E8D6A3] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#0B0B0B] shadow-[0_0_28px_rgba(201,164,76,0.35)] transition hover:scale-[1.03] lg:self-auto"
          >
            BOOK YOUR WEDDING SHOOT
          </button>
        </motion.div>

        {/* Two Main Categories */}
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveTab("wedding");
              setLightboxIndex(null);
            }}
            className={`rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition ${
              activeTab === "wedding"
                ? "bg-[#C9A44C] text-[#0B0B0B] shadow-[0_0_20px_rgba(201,164,76,0.3)]"
                : "border border-[#C9A44C]/30 bg-[#171717] text-[#E8D6A3] hover:border-[#C9A44C]"
            }`}
          >
            Wedding Photography
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("pre_wedding");
              setLightboxIndex(null);
            }}
            className={`rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition ${
              activeTab === "pre_wedding"
                ? "bg-[#C9A44C] text-[#0B0B0B] shadow-[0_0_20px_rgba(201,164,76,0.3)]"
                : "border border-[#C9A44C]/30 bg-[#171717] text-[#E8D6A3] hover:border-[#C9A44C]"
            }`}
          >
            Pre-Wedding Photography
          </button>
        </div>

        {/* Culture Filters for Wedding Photography */}
        {activeTab === "wedding" && (
          <div className="mb-8 flex flex-wrap gap-2">
            {CULTURES.map((culture) => (
              <button
                key={culture}
                type="button"
                onClick={() => setCultureFilter(culture)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  cultureFilter === culture
                    ? "border border-[#E8D6A3] bg-[#C9A44C]/20 text-[#E8D6A3]"
                    : "border border-white/10 bg-[#171717] text-[#F5F2EA]/70 hover:border-[#C9A44C]/50"
                }`}
              >
                {culture}
              </button>
            ))}
          </div>
        )}

        {/* Transparent Showcase Notice if placeholders are active */}
        {displayedItems.some((i) => i.is_placeholder) && (
          <div className="mb-8 rounded-xl border border-[#C9A44C]/25 bg-[#171717]/90 px-4 py-3 text-xs text-[#E8D6A3]/90">
            <strong className="text-[#C9A44C]">Showcase Transparency:</strong>{" "}
            {activeTab === "pre_wedding"
              ? "The linked Pre-Wedding Google Drive folder is currently private. Clearly labelled demonstration showcase frames are displayed below until Google authorization or direct upload is completed in the Admin Dashboard."
              : "Items marked 'Demonstration Showcase' are clearly labelled licensed reference frames across Hindu, Muslim, Sikh & Christian wedding traditions and can be replaced anytime from the Admin Dashboard."}
          </div>
        )}

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayedItems.map((item) => {
            const isVideo = item.media_type !== "photo";
            const photoIdx = photoItems.findIndex((p) => p.id === item.id);
            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.5 }}
                onClick={() => {
                  if (isVideo) setActiveVideo(item);
                  else if (photoIdx !== -1) setLightboxIndex(photoIdx);
                }}
                className="gold-border-glow group relative cursor-pointer overflow-hidden rounded-2xl bg-[#171717]"
              >
                <div className="relative aspect-[4/5] overflow-hidden">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />

                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    {item.culture_tag && (
                      <span className="rounded-full border border-[#C9A44C]/50 bg-black/75 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#E8D6A3]">
                        {item.culture_tag}
                      </span>
                    )}
                    {item.is_placeholder && (
                      <span className="rounded-full bg-[#171717]/90 px-2.5 py-1 text-[10px] text-[#F5F2EA]/75">
                        Demo Showcase
                      </span>
                    )}
                  </div>

                  <div className="absolute right-3 top-3 rounded-full border border-[#C9A44C]/45 bg-black/65 p-2 text-[#E8D6A3] transition group-hover:bg-[#C9A44C] group-hover:text-[#0B0B0B]">
                    {isVideo ? <Play className="h-4 w-4" /> : <Expand className="h-4 w-4" />}
                  </div>

                  {isVideo && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#E8D6A3] bg-black/65 text-[#E8D6A3] shadow-[0_0_25px_rgba(201,164,76,0.45)] transition group-hover:scale-110">
                        <Film className="h-6 w-6" />
                      </span>
                    </div>
                  )}

                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <h3 className="font-serif text-xl font-semibold text-[#F5F2EA]">
                      {item.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-[#F5F2EA]/75">
                      {item.description}
                    </p>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      <ImageLightbox
        items={photoItems}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={(i) => setLightboxIndex(i)}
        onBookSimilar={() =>
          onBookService(
            activeTab === "pre_wedding" ? "Pre-Wedding Shoot" : "Wedding Shoot"
          )
        }
      />

      <VideoLightbox item={activeVideo} onClose={() => setActiveVideo(null)} />
    </section>
  );
}
