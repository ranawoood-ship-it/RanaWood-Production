"use client";

import { ArrowUp, Mail, MessageCircle, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import type { SiteSettings } from "@/lib/types";

interface FloatingActionsProps {
  settings: SiteSettings;
}

export function FloatingActions({ settings }: FloatingActionsProps) {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 450);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const whatsappUrl = `https://wa.me/${settings.whatsapp_number}?text=${encodeURIComponent(
    `Hello ${settings.company_name}, I would like to enquire about a production shoot.`
  )}`;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          title="Back to top"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C9A44C]/50 bg-[#171717]/90 text-[#E8D6A3] shadow-lg backdrop-blur-md transition hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      <a
        href={`mailto:${settings.email}`}
        aria-label="Email RanaWood Production"
        title={`Email ${settings.email}`}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C9A44C]/50 bg-[#171717]/90 text-[#E8D6A3] shadow-lg backdrop-blur-md transition hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
      >
        <Mail className="h-4 w-4" />
      </a>

      <a
        href={`tel:${settings.phone}`}
        aria-label="Call RanaWood Production"
        title={`Call ${settings.phone}`}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C9A44C]/50 bg-[#171717]/90 text-[#E8D6A3] shadow-lg backdrop-blur-md transition hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
      >
        <Phone className="h-4 w-4" />
      </a>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        title="WhatsApp Instant Chat"
        className="flex h-12 items-center gap-2 rounded-full bg-emerald-600 px-4 text-xs font-bold uppercase tracking-wider text-white shadow-[0_6px_24px_rgba(16,185,129,0.4)] transition hover:scale-105 hover:bg-emerald-500"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
    </div>
  );
}
