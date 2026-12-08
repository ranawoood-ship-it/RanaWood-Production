import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import { BookingSection } from "@/components/BookingSection";
import { FloatingActions } from "@/components/FloatingActions";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  XTwitterIcon,
  YouTubeIcon,
} from "@/components/SocialIcons";
import { getSiteSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function ContactPage() {
  const settings = getSiteSettings();
  const whatsappUrl = `https://wa.me/${settings.whatsapp_number}?text=${encodeURIComponent(
    `Hello ${settings.company_name}, I would like to discuss a project.`
  )}`;

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F2EA]">
      <Header settings={settings} />

      <main className="pt-32 pb-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-8">
          <div className="mb-12 text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.26em] text-[#C9A44C]">
              Direct Concierge
            </span>
            <h1 className="mt-3 font-serif text-4xl font-bold text-[#F5F2EA] sm:text-6xl">
              CONTACT {settings.company_name}
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-[#F5F2EA]/75">
              Reach our production desk directly for luxury weddings, commercial shoots,
              documentaries, podcasts, events, and brand retainers.
            </p>
          </div>

          <div className="mb-16 grid grid-cols-1 gap-6 md:grid-cols-3">
            <a
              href={`tel:${settings.phone}`}
              className="gold-border-glow rounded-2xl bg-[#171717] p-6 transition"
            >
              <Phone className="h-6 w-6 text-[#C9A44C]" />
              <h2 className="mt-4 font-serif text-xl font-semibold text-[#E8D6A3]">
                Phone & Studio Desk
              </h2>
              <p className="mt-1 text-sm text-[#F5F2EA]/85">{settings.phone}</p>
              <span className="mt-3 inline-block text-xs text-[#C9A44C]">
                Click to Call →
              </span>
            </a>

            <a
              href={`mailto:${settings.email}`}
              className="gold-border-glow rounded-2xl bg-[#171717] p-6 transition"
            >
              <Mail className="h-6 w-6 text-[#C9A44C]" />
              <h2 className="mt-4 font-serif text-xl font-semibold text-[#E8D6A3]">
                Production Email
              </h2>
              <p className="mt-1 text-sm text-[#F5F2EA]/85">{settings.email}</p>
              <span className="mt-3 inline-block text-xs text-[#C9A44C]">
                Send Email →
              </span>
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="gold-border-glow rounded-2xl bg-[#171717] p-6 transition"
            >
              <MessageCircle className="h-6 w-6 text-emerald-400" />
              <h2 className="mt-4 font-serif text-xl font-semibold text-[#E8D6A3]">
                WhatsApp Concierge
              </h2>
              <p className="mt-1 text-sm text-[#F5F2EA]/85">
                Instant consultation & package quotes
              </p>
              <span className="mt-3 inline-block text-xs text-emerald-400">
                Chat on WhatsApp →
              </span>
            </a>
          </div>

          <div className="mb-16 rounded-2xl border border-[#C9A44C]/30 bg-[#171717] p-7">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div>
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#C9A44C]">
                  <MapPin className="h-4 w-4" />
                  New Delhi • Worldwide Travel
                </div>
                <h2 className="mt-2 font-serif text-2xl font-bold text-[#F5F2EA]">
                  Connect Across Official Channels
                </h2>
                <p className="mt-1 text-xs text-[#F5F2EA]/70">
                  Founder Direct: {settings.founder_name} ({settings.founder_email})
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C9A44C]/40 px-4 py-2 text-xs text-[#E8D6A3] hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
                >
                  <InstagramIcon className="h-4 w-4" /> {settings.instagram_handle}
                </a>
                <a
                  href={settings.youtube_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C9A44C]/40 px-4 py-2 text-xs text-[#E8D6A3] hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
                >
                  <YouTubeIcon className="h-4 w-4" /> {settings.youtube_handle}
                </a>
                <a
                  href={settings.x_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C9A44C]/40 px-4 py-2 text-xs text-[#E8D6A3] hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
                >
                  <XTwitterIcon className="h-4 w-4" /> X
                </a>
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C9A44C]/40 px-4 py-2 text-xs text-[#E8D6A3] hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
                >
                  <FacebookIcon className="h-4 w-4" /> Facebook
                </a>
                <a
                  href={settings.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C9A44C]/40 px-4 py-2 text-xs text-[#E8D6A3] hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
                >
                  <LinkedInIcon className="h-4 w-4" /> LinkedIn
                </a>
              </div>
            </div>
          </div>

          <div className="mb-8 text-center">
            <Link
              href="/"
              className="text-xs uppercase tracking-[0.2em] text-[#C9A44C] hover:underline"
            >
              ← Return to Full Portfolio Homepage
            </Link>
          </div>
        </div>

        <BookingSection settings={settings} />
      </main>

      <Footer settings={settings} />
      <FloatingActions settings={settings} />
    </div>
  );
}
