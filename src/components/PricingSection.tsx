"use client";

import { motion } from "framer-motion";
import { Award, Check, Sparkles } from "lucide-react";
import type { SiteSettings } from "@/lib/types";

interface PricingSectionProps {
  settings: SiteSettings;
  onRequestQuote: (packageName?: string) => void;
}

export function PricingSection({ settings, onRequestQuote }: PricingSectionProps) {
  return (
    <section
      id="pricing"
      className="relative border-t border-[#C9A44C]/15 bg-[#111111] py-24 xl:pl-56"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65 }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.26em] text-[#C9A44C]">
            <Sparkles className="h-3.5 w-3.5" /> Bespoke Production Quotes
          </span>
          <h2 className="mt-3 font-serif text-3xl font-bold tracking-wide text-[#F5F2EA] sm:text-5xl">
            {settings.pricing_heading}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#F5F2EA]/75 sm:text-base">
            {settings.pricing_subtitle}
          </p>

          {settings.promotional_offer && (
            <div className="mx-auto mt-6 inline-flex items-center gap-2.5 rounded-full border border-[#C9A44C]/45 bg-[#C9A44C]/10 px-5 py-2 text-xs font-medium text-[#E8D6A3]">
              <Award className="h-4 w-4 shrink-0 text-[#C9A44C]" />
              <span>{settings.promotional_offer}</span>
            </div>
          )}
        </motion.div>

        {/* Custom Package Tiers (No Fixed Prices) */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {settings.custom_packages.map((pkg, idx) => (
            <motion.div
              key={pkg.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="gold-border-glow flex flex-col justify-between rounded-2xl bg-[#171717] p-7"
            >
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9A44C]">
                  {pkg.highlight || "Custom Tailored Package"}
                </div>
                <h3 className="mt-2 font-serif text-2xl font-bold text-[#F5F2EA]">
                  {pkg.name}
                </h3>
                <p className="mt-1 text-xs text-[#E8D6A3]/80">{pkg.subtitle}</p>

                <ul className="mt-6 space-y-3 border-t border-white/10 pt-5">
                  {pkg.deliverables.map((d) => (
                    <li
                      key={d}
                      className="flex items-start gap-2.5 text-xs leading-relaxed text-[#F5F2EA]/80"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A44C]" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onRequestQuote(pkg.name)}
                className="mt-8 w-full rounded-full border border-[#C9A44C]/55 bg-[#0B0B0B] py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#E8D6A3] transition hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
              >
                GET A CUSTOM QUOTE
              </button>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <button
            type="button"
            onClick={() => onRequestQuote()}
            className="rounded-full bg-gradient-to-r from-[#C9A44C] via-[#E8D6A3] to-[#C9A44C] px-9 py-4 text-xs font-bold uppercase tracking-[0.2em] text-[#0B0B0B] shadow-[0_0_32px_rgba(201,164,76,0.35)] transition hover:scale-[1.03]"
          >
            GET A CUSTOM QUOTE
          </button>
        </div>
      </div>
    </section>
  );
}
