"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, Camera, Clapperboard, Sparkles } from "lucide-react";
import { useRef } from "react";
import type { SiteSettings } from "@/lib/types";

interface HeroSectionProps {
  settings: SiteSettings;
}

const DISCIPLINES = [
  "Photography",
  "Cinematography",
  "Filmmaking",
  "Wedding Shoots",
  "Pre-Wedding Shoots",
  "Product Photography",
  "Documentaries",
  "Podcast Production",
  "Event Coverage",
  "Social Media Management",
];

export function HeroSection({ settings }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.15]);

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0B0B0B] pt-28 pb-20"
    >
      {/* Parallax Atmospheric Layer */}
      <motion.div
        style={{ y: bgY }}
        className="pointer-events-none absolute inset-0"
      >
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25 mix-blend-luminosity"
          style={{ backgroundImage: "url('/media/weddings/indian-grand.jpg')" }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(201,164,76,0.16)_0%,rgba(11,11,11,0.88)_55%,#0B0B0B_100%)]" />
        <div className="cinematic-grain absolute inset-0 opacity-60" />
      </motion.div>

      <motion.div
        style={{ opacity: textOpacity }}
        className="relative z-10 mx-auto max-w-6xl px-6 text-center"
      >
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-[#C9A44C]/40 bg-[#171717]/80 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.26em] text-[#E8D6A3] backdrop-blur-md"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#C9A44C]" />
          <span>{settings.hero_eyebrow}</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.1 }}
          className="gold-gradient-text font-serif text-5xl font-bold tracking-[0.06em] sm:text-7xl lg:text-8xl"
        >
          {settings.hero_title}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.22 }}
          className="mx-auto mt-5 max-w-2xl font-serif text-2xl italic tracking-wide text-[#E8D6A3] sm:text-3xl"
        >
          {settings.hero_subtitle}
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.85, delay: 0.34 }}
          className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-[#F5F2EA]/75 sm:text-base"
        >
          An international luxury visual production agency crafting timeless wedding
          cinema, couture fashion editorials, broadcast documentaries, podcasts, live
          event productions, and high-growth digital brand ecosystems.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.45 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <a
            href="#booking"
            className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#C9A44C] via-[#E8D6A3] to-[#C9A44C] px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] text-[#0B0B0B] shadow-[0_0_32px_rgba(201,164,76,0.35)] transition hover:scale-[1.03]"
          >
            <Camera className="h-4 w-4" />
            Book Your Production
          </a>
          <a
            href="#product-shoot"
            className="inline-flex items-center gap-2.5 rounded-full border border-[#C9A44C]/55 bg-[#171717]/75 px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#E8D6A3] backdrop-blur-md transition hover:border-[#E8D6A3] hover:bg-[#C9A44C]/15"
          >
            <Clapperboard className="h-4 w-4" />
            Explore 5 Divisions
          </a>
        </motion.div>

        {/* Service Tags */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="mx-auto mt-14 flex max-w-4xl flex-wrap items-center justify-center gap-2.5"
        >
          {DISCIPLINES.map((item) => (
            <span
              key={item}
              className="rounded-full border border-[#C9A44C]/20 bg-[#171717]/65 px-3.5 py-1 text-[11px] tracking-[0.12em] text-[#F5F2EA]/75"
            >
              {item}
            </span>
          ))}
        </motion.div>

        <a
          href="#product-shoot"
          aria-label="Scroll to Portfolio"
          className="mt-12 inline-flex animate-bounce flex-col items-center gap-1 text-[11px] uppercase tracking-[0.25em] text-[#C9A44C]/80 transition hover:text-[#E8D6A3]"
        >
          <span>Discover</span>
          <ArrowDown className="h-4 w-4" />
        </a>
      </motion.div>
    </section>
  );
}
