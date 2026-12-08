"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2, Share2 } from "lucide-react";
import type { SiteSettings, SocialClient } from "@/lib/types";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  XTwitterIcon,
  YouTubeIcon,
} from "./SocialIcons";

interface SocialMediaSectionProps {
  clients: SocialClient[];
  settings: SiteSettings;
  onBookService: (service: string) => void;
}

const SMM_SERVICES = [
  "Social Media Account Management",
  "Content Creation",
  "Reel Production",
  "Creative Graphic Designing",
  "Social Media Branding",
  "Content Strategy",
  "Account Growth & Engagement",
  "Campaign Management",
];

export function SocialMediaSection({
  clients,
  settings,
  onBookService,
}: SocialMediaSectionProps) {
  const platforms = [
    { name: "Instagram", icon: <InstagramIcon className="h-6 w-6" />, url: settings.instagram_url },
    { name: "Facebook", icon: <FacebookIcon className="h-6 w-6" />, url: settings.facebook_url },
    { name: "YouTube", icon: <YouTubeIcon className="h-6 w-6" />, url: settings.youtube_url },
    { name: "X (Twitter)", icon: <XTwitterIcon className="h-6 w-6" />, url: settings.x_url },
    { name: "LinkedIn", icon: <LinkedInIcon className="h-6 w-6" />, url: settings.linkedin_url },
  ];

  return (
    <section
      id="social-media"
      className="relative border-t border-[#C9A44C]/15 bg-[#0B0B0B] py-24 xl:pl-56"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65 }}
          className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div>
            <div className="mb-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.26em] text-[#C9A44C]">
              <Share2 className="h-3.5 w-3.5" />
              <span>03 • Social Media Strategy & Digital Growth</span>
            </div>
            <h2 className="font-serif text-4xl font-bold tracking-wide text-[#F5F2EA] sm:text-5xl lg:text-6xl">
              YOUR BRAND. OUR CREATIVE VISION.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#F5F2EA]/75 sm:text-base">
              We build unmistakable digital presence through strategic storytelling,
              cinematic reel production, cohesive brand aesthetics, and data-backed
              community growth across core social ecosystems.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onBookService("Social Media Management")}
            className="self-start rounded-full border border-[#C9A44C]/55 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#E8D6A3] transition hover:bg-[#C9A44C] hover:text-[#0B0B0B] lg:self-auto"
          >
            Scale Your Brand
          </button>
        </motion.div>

        {/* Five Supported Social Media Platform Logos */}
        <div className="mb-12 rounded-2xl border border-[#C9A44C]/25 bg-[#171717]/80 p-6">
          <div className="mb-4 text-center text-[11px] font-semibold uppercase tracking-[0.24em] text-[#C9A44C]">
            Managed Across Five Core Platforms
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            {platforms.map((platform) => (
              <a
                key={platform.name}
                href={platform.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center gap-2.5 rounded-xl border border-[#C9A44C]/20 bg-[#0B0B0B]/70 px-4 py-4 text-[#E8D6A3] transition hover:border-[#C9A44C] hover:bg-[#C9A44C]/10 hover:text-[#F5F2EA]"
              >
                {platform.icon}
                <span className="text-xs font-semibold tracking-wider">
                  {platform.name}
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* Highlighted Services Grid */}
        <div className="mb-14 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SMM_SERVICES.map((service) => (
            <div
              key={service}
              className="flex items-center gap-3 rounded-xl border border-[#C9A44C]/20 bg-[#171717]/75 px-4 py-3.5"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C9A44C]" />
              <span className="text-xs font-medium tracking-wide text-[#F5F2EA]/90">
                {service}
              </span>
            </div>
          ))}
        </div>

        {/* Five Client & Project Profiles */}
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-serif text-2xl font-semibold text-[#E8D6A3]">
            Featured Client & Institutional Profiles
          </h3>
          <span className="text-xs text-[#F5F2EA]/60">
            Live links managed via Admin CMS
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {clients.map((client, idx) => (
            <motion.div
              key={client.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="gold-border-glow flex flex-col justify-between rounded-2xl bg-[#171717] p-6"
            >
              <div>
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#C9A44C]/50 bg-[#0B0B0B] text-[#C9A44C]">
                    {client.logo_url ? (
                      <img
                        src={client.logo_url}
                        alt={client.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <InstagramIcon className="h-6 w-6" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="truncate font-serif text-xl font-semibold text-[#F5F2EA]">
                      {client.name}
                    </h4>
                    <p className="truncate text-xs font-medium text-[#C9A44C]">
                      {client.handle}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-xs leading-relaxed text-[#F5F2EA]/75">
                  {client.description}
                </p>

                {client.services_tags && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {client.services_tags.split(",").map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-[#C9A44C]/20 bg-[#0B0B0B] px-2.5 py-0.5 text-[10px] text-[#E8D6A3]/85"
                      >
                        {tag.trim()}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 border-t border-white/10 pt-4">
                <a
                  href={client.profile_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#C9A44C]/45 bg-[#0B0B0B] py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#E8D6A3] transition hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
                >
                  VISIT PROFILE <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
