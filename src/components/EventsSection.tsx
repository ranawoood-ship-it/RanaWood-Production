"use client";

import { motion } from "framer-motion";
import { CalendarDays, Expand, Play } from "lucide-react";
import { useMemo, useState } from "react";
import type { PortfolioCategory, PortfolioItem } from "@/lib/types";
import { ImageLightbox, VideoLightbox } from "./Lightboxes";

interface EventsSectionProps {
  items: PortfolioItem[];
  categories: PortfolioCategory[];
  onBookService: (service: string) => void;
}

export function EventsSection({
  items,
  categories,
  onBookService,
}: EventsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [mediaFilter, setMediaFilter] = useState<"all" | "photo" | "video">("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeVideo, setActiveVideo] = useState<PortfolioItem | null>(null);

  const filterNames = useMemo(() => {
    const dbNames = categories.map((c) => c.name);
    const itemCats = items.map((i) => i.category);
    return ["All", ...Array.from(new Set([...dbNames, ...itemCats]))];
  }, [categories, items]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const catOk =
        selectedCategory === "All" || item.category === selectedCategory;
      const mediaOk =
        mediaFilter === "all" ||
        (mediaFilter === "photo" && item.media_type === "photo") ||
        (mediaFilter === "video" && item.media_type !== "photo");
      return catOk && mediaOk;
    });
  }, [items, selectedCategory, mediaFilter]);

  const photoItems = useMemo(
    () => filtered.filter((i) => i.media_type === "photo"),
    [filtered]
  );

  return (
    <section
      id="event-coverage"
      className="relative border-t border-[#C9A44C]/15 bg-[#0B0B0B] py-24 xl:pl-56"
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
              <CalendarDays className="h-3.5 w-3.5" />
              <span>05 • Live Events, Corporates, Concerts & Celebrations</span>
            </div>
            <h2 className="font-serif text-4xl font-bold tracking-wide text-[#F5F2EA] sm:text-5xl lg:text-6xl">
              EVERY EVENT HAS A STORY. LET US CAPTURE YOURS.
            </h2>
            <p className="mt-2 font-serif text-xl italic text-[#E8D6A3]">
              Photography & Cinematography Across Every Milestone & Stage.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onBookService("Corporate Event")}
            className="self-start rounded-full border border-[#C9A44C]/55 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#E8D6A3] transition hover:bg-[#C9A44C] hover:text-[#0B0B0B] lg:self-auto"
          >
            Book Event Coverage
          </button>
        </motion.div>

        {/* Photo vs Video Toggle + 10 Event Categories */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {filterNames.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  selectedCategory === cat
                    ? "bg-gradient-to-r from-[#C9A44C] to-[#E8D6A3] text-[#0B0B0B]"
                    : "border border-[#C9A44C]/25 bg-[#171717] text-[#F5F2EA]/75 hover:border-[#C9A44C]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-full border border-[#C9A44C]/30 bg-[#171717] p-1 text-xs">
            {(["all", "photo", "video"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMediaFilter(m)}
                className={`rounded-full px-3.5 py-1 uppercase tracking-wider transition ${
                  mediaFilter === m
                    ? "bg-[#C9A44C] font-semibold text-[#0B0B0B]"
                    : "text-[#E8D6A3]/80"
                }`}
              >
                {m === "all" ? "All Media" : m === "photo" ? "Photos" : "Videos"}
              </button>
            ))}
          </div>
        </div>

        {/* Gallery */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#C9A44C]/20 bg-[#171717]/70 p-10 text-center text-sm text-[#F5F2EA]/70">
            No {mediaFilter === "video" ? "event videos" : "items"} in this filter yet.
            Add or import media anytime in the Admin Dashboard.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item, idx) => {
              const isVideo = item.media_type !== "photo";
              const photoIdx = photoItems.findIndex((p) => p.id === item.id);
              return (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.25) }}
                  onClick={() => {
                    if (isVideo) setActiveVideo(item);
                    else if (photoIdx !== -1) setLightboxIndex(photoIdx);
                  }}
                  className="gold-border-glow group relative cursor-pointer overflow-hidden rounded-2xl bg-[#171717]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img
                      src={item.image_url || "/media/brand/logo.jpg"}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

                    <span className="absolute left-3 top-3 rounded-full border border-[#C9A44C]/40 bg-black/75 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#E8D6A3]">
                      {item.category}
                    </span>

                    <div className="absolute right-3 top-3 rounded-full border border-[#C9A44C]/45 bg-black/65 p-2 text-[#E8D6A3] opacity-0 transition group-hover:opacity-100">
                      {isVideo ? <Play className="h-4 w-4" /> : <Expand className="h-4 w-4" />}
                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <h3 className="font-serif text-lg font-semibold text-[#F5F2EA]">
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
        )}
      </div>

      <ImageLightbox
        items={photoItems}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={(i) => setLightboxIndex(i)}
        onBookSimilar={(cat) => onBookService(cat || "Other Event")}
      />
      <VideoLightbox item={activeVideo} onClose={() => setActiveVideo(null)} />
    </section>
  );
}
