"use client";

import { motion } from "framer-motion";
import { Clapperboard, ExternalLink, Play } from "lucide-react";
import { useMemo, useState } from "react";
import type { PortfolioCategory, PortfolioItem } from "@/lib/types";
import { VideoLightbox } from "./Lightboxes";
import { InstagramIcon } from "./SocialIcons";

interface FilmmakingSectionProps {
  items: PortfolioItem[];
  categories: PortfolioCategory[];
  onBookService: (service: string) => void;
}

export function FilmmakingSection({
  items,
  categories,
  onBookService,
}: FilmmakingSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [activeVideo, setActiveVideo] = useState<PortfolioItem | null>(null);

  const filterNames = useMemo(() => {
    const dbNames = categories.map((c) => c.name);
    const itemCats = items.map((i) => i.category);
    return ["All", ...Array.from(new Set([...dbNames, ...itemCats]))];
  }, [categories, items]);

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return items;
    return items.filter((i) => i.category === selectedCategory);
  }, [items, selectedCategory]);

  const landscapeVideos = filtered.filter((i) => i.media_type !== "instagram_reel");
  const instagramReels = filtered.filter((i) => i.media_type === "instagram_reel");

  return (
    <section
      id="filmmaking"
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
              <Clapperboard className="h-3.5 w-3.5" />
              <span>04 • Cinema, Documentaries & Vertical Reels</span>
            </div>
            <h2 className="font-serif text-4xl font-bold tracking-wide text-[#F5F2EA] sm:text-5xl lg:text-6xl">
              WE DON&apos;T JUST SHOOT VIDEOS. WE TELL STORIES.
            </h2>
            <p className="mt-2 font-serif text-xl italic text-[#E8D6A3]">
              Short Films, Documentaries, Brand Cinema & High-Impact Reels.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onBookService("Filmmaking")}
            className="self-start rounded-full border border-[#C9A44C]/55 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#E8D6A3] transition hover:bg-[#C9A44C] hover:text-[#0B0B0B] lg:self-auto"
          >
            Commission a Film
          </button>
        </motion.div>

        {/* Category Filter */}
        <div className="mb-10 flex flex-wrap gap-2">
          {filterNames.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium tracking-wider transition ${
                selectedCategory === cat
                  ? "bg-gradient-to-r from-[#C9A44C] to-[#E8D6A3] text-[#0B0B0B]"
                  : "border border-[#C9A44C]/25 bg-[#171717] text-[#F5F2EA]/75 hover:border-[#C9A44C]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* YouTube & Hosted Films Grid */}
        {landscapeVideos.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {landscapeVideos.map((video, idx) => {
              const thumb =
                video.image_url ||
                (video.youtube_id
                  ? `https://i.ytimg.com/vi/${video.youtube_id}/hqdefault.jpg`
                  : "/media/brand/logo.jpg");
              return (
                <motion.article
                  key={video.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.45, delay: idx * 0.05 }}
                  onClick={() => setActiveVideo(video)}
                  className="gold-border-glow group flex cursor-pointer flex-col overflow-hidden rounded-2xl bg-[#171717]"
                >
                  <div className="relative aspect-video overflow-hidden bg-black">
                    <img
                      src={thumb}
                      alt={video.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/35 transition group-hover:bg-black/20" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#E8D6A3] bg-[#0B0B0B]/80 text-[#E8D6A3] shadow-[0_0_26px_rgba(201,164,76,0.45)] transition duration-300 group-hover:scale-110 group-hover:bg-[#C9A44C] group-hover:text-[#0B0B0B]">
                        <Play className="ml-0.5 h-6 w-6 fill-current" />
                      </span>
                    </div>
                    <span className="absolute left-3 top-3 rounded-full bg-black/75 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-[#C9A44C]">
                      {video.category}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="line-clamp-2 font-serif text-lg font-semibold leading-snug text-[#F5F2EA]">
                        {video.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-xs text-[#F5F2EA]/70">
                        {video.description}
                      </p>
                    </div>
                    <div className="mt-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C9A44C]">
                      Watch Film →
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* Instagram Reels Vertical Showcase */}
        {instagramReels.length > 0 && (
          <div className="mt-14">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h3 className="flex items-center gap-2.5 font-serif text-2xl font-semibold text-[#E8D6A3]">
                <InstagramIcon className="h-5 w-5 text-[#C9A44C]" />
                Featured Instagram Reels
              </h3>
              <span className="text-xs text-[#F5F2EA]/60">
                Click any vertical reel card to play embed or view on Instagram
              </span>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {instagramReels.map((reel, idx) => (
                <motion.div
                  key={reel.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                  onClick={() => setActiveVideo(reel)}
                  className="gold-border-glow group relative aspect-[9/14] cursor-pointer overflow-hidden rounded-2xl bg-[#171717]"
                >
                  <img
                    src={reel.image_url || "/media/brand/logo.jpg"}
                    alt={reel.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/35 to-black/25" />

                  <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-[#C9A44C]/50 bg-black/70 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-[#E8D6A3]">
                    <InstagramIcon className="h-3.5 w-3.5" /> Reel
                  </div>

                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#E8D6A3] bg-black/70 text-[#E8D6A3] shadow-[0_0_28px_rgba(201,164,76,0.5)] transition group-hover:scale-110 group-hover:bg-[#C9A44C] group-hover:text-[#0B0B0B]">
                      <Play className="ml-0.5 h-6 w-6 fill-current" />
                    </span>
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <h4 className="font-serif text-lg font-semibold text-[#F5F2EA]">
                      {reel.title}
                    </h4>
                    <p className="mt-1 line-clamp-2 text-xs text-[#F5F2EA]/75">
                      {reel.description}
                    </p>
                    <a
                      href={reel.instagram_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C9A44C] hover:text-[#E8D6A3]"
                    >
                      Open on Instagram <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      <VideoLightbox item={activeVideo} onClose={() => setActiveVideo(null)} />
    </section>
  );
}
