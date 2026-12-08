import { Mail, Phone } from "lucide-react";
import Link from "next/link";
import type { SiteSettings } from "@/lib/types";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  XTwitterIcon,
  YouTubeIcon,
} from "./SocialIcons";

interface FooterProps {
  settings: SiteSettings;
}

export function Footer({ settings }: FooterProps) {
  const founderInstagramHandle = settings.founder_instagram.replace(/^@/, "");
  const founderInstagramUrl = `https://www.instagram.com/${founderInstagramHandle}/`;

  return (
    <footer className="border-t border-[#C9A44C]/30 bg-[#0B0B0B] pb-10 pt-16 xl:pl-56">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="grid grid-cols-1 gap-10 border-b border-[#C9A44C]/20 pb-12 lg:grid-cols-12">
          {/* Brand Summary */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3.5">
              <img
                src={settings.logo_url || "/media/brand/logo.jpg"}
                alt={settings.company_name}
                className="h-14 w-14 rounded-full border border-[#C9A44C]/60 object-cover"
              />
              <div>
                <h3 className="font-serif text-xl font-bold tracking-wider text-[#E8D6A3]">
                  {settings.company_name}
                </h3>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#C9A44C]">
                  {settings.tagline}
                </p>
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-[#F5F2EA]/70">
              Luxury wedding cinematography, editorial fashion & product shoots,
              documentaries, podcasts, event productions, and social media management.
            </p>

            <div className="mt-5 flex items-center gap-2.5">
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="rounded-full border border-[#C9A44C]/30 bg-[#171717] p-2.5 text-[#E8D6A3] transition hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
              >
                <InstagramIcon className="h-4 w-4" />
              </a>
              <a
                href={settings.x_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
                className="rounded-full border border-[#C9A44C]/30 bg-[#171717] p-2.5 text-[#E8D6A3] transition hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
              >
                <XTwitterIcon className="h-4 w-4" />
              </a>
              <a
                href={settings.facebook_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="rounded-full border border-[#C9A44C]/30 bg-[#171717] p-2.5 text-[#E8D6A3] transition hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
              >
                <FacebookIcon className="h-4 w-4" />
              </a>
              <a
                href={settings.youtube_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="rounded-full border border-[#C9A44C]/30 bg-[#171717] p-2.5 text-[#E8D6A3] transition hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
              >
                <YouTubeIcon className="h-4 w-4" />
              </a>
              <a
                href={settings.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="rounded-full border border-[#C9A44C]/30 bg-[#171717] p-2.5 text-[#E8D6A3] transition hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
              >
                <LinkedInIcon className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Founder / Owner Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#C9A44C]/30 bg-[#171717] p-5">
              <div className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#C9A44C]">
                Owner / Founder
              </div>
              <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center">
                <a
                  href={founderInstagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0"
                >
                  <img
                    src={settings.founder_image_url || "/media/brand/ashish-rana.jpg"}
                    alt={`${settings.founder_name} (${settings.founder_instagram})`}
                    className="h-24 w-24 rounded-full border-2 border-[#C9A44C] object-cover shadow-[0_0_24px_rgba(201,164,76,0.28)]"
                  />
                </a>
                <div className="space-y-1.5 text-xs">
                  <div className="font-serif text-2xl font-bold text-[#F5F2EA]">
                    {settings.founder_name}
                  </div>
                  <div className="text-[11px] uppercase tracking-wider text-[#C9A44C]">
                    {settings.company_name}
                  </div>
                  <div className="pt-1">
                    <a
                      href={`tel:${settings.phone}`}
                      className="flex items-center gap-2 text-[#F5F2EA]/85 transition hover:text-[#C9A44C]"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#C9A44C]" />
                      <span>{settings.phone}</span>
                    </a>
                  </div>
                  <div>
                    <a
                      href={`mailto:${settings.founder_email}`}
                      className="flex items-center gap-2 text-[#F5F2EA]/85 transition hover:text-[#C9A44C]"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#C9A44C]" />
                      <span>{settings.founder_email}</span>
                    </a>
                  </div>
                  <div>
                    <a
                      href={founderInstagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#E8D6A3] transition hover:text-[#C9A44C]"
                    >
                      <InstagramIcon className="h-3.5 w-3.5 text-[#C9A44C]" />
                      <span>{settings.founder_instagram}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Links & Policies */}
          <div className="grid grid-cols-2 gap-6 text-xs lg:col-span-3">
            <div>
              <h4 className="mb-3 font-semibold uppercase tracking-[0.2em] text-[#C9A44C]">
                Explore
              </h4>
              <ul className="space-y-2 text-[#F5F2EA]/75">
                <li><a href="/#product-shoot" className="hover:text-[#E8D6A3]">Product Shoot</a></li>
                <li><a href="/#wedding-shoot" className="hover:text-[#E8D6A3]">Wedding Shoot</a></li>
                <li><a href="/#social-media" className="hover:text-[#E8D6A3]">Social Media</a></li>
                <li><a href="/#filmmaking" className="hover:text-[#E8D6A3]">Filmmaking</a></li>
                <li><a href="/#event-coverage" className="hover:text-[#E8D6A3]">Event Coverage</a></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 font-semibold uppercase tracking-[0.2em] text-[#C9A44C]">
                Company
              </h4>
              <ul className="space-y-2 text-[#F5F2EA]/75">
                <li><Link href="/contact" className="hover:text-[#E8D6A3]">Contact Us</Link></li>
                <li><Link href="/privacy-policy" className="hover:text-[#E8D6A3]">Privacy Policy</Link></li>
                <li><Link href="/terms" className="hover:text-[#E8D6A3]">Terms & Conditions</Link></li>
                <li><Link href="/admin" className="hover:text-[#E8D6A3]">Admin Dashboard</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 text-center text-xs text-[#F5F2EA]/65 sm:flex-row sm:text-left">
          <p className="font-serif text-sm italic text-[#E8D6A3]">
            {settings.footer_tagline}
          </p>
          <p>{settings.copyright_text}</p>
        </div>
      </div>
    </footer>
  );
}
