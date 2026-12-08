"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Lock, Mail, Menu, Phone, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { SiteSettings } from "@/lib/types";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  XTwitterIcon,
  YouTubeIcon,
} from "./SocialIcons";

interface HeaderProps {
  settings: SiteSettings;
}

export function Header({ settings }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { label: "Home", href: "/#home" },
    { label: "Portfolio", href: "/#product-shoot" },
    { label: "Pricing", href: "/#pricing" },
    { label: "Testimonials", href: "/#testimonials" },
    { label: "Contact", href: "/contact" },
  ];

  const socialItems = [
    {
      label: `Instagram (${settings.instagram_handle})`,
      href: settings.instagram_url,
      icon: <InstagramIcon className="h-4 w-4" />,
    },
    {
      label: "X (Twitter)",
      href: settings.x_url,
      icon: <XTwitterIcon className="h-4 w-4" />,
    },
    {
      label: "Facebook",
      href: settings.facebook_url,
      icon: <FacebookIcon className="h-4 w-4" />,
    },
    {
      label: `YouTube (${settings.youtube_handle})`,
      href: settings.youtube_url,
      icon: <YouTubeIcon className="h-4 w-4" />,
    },
    {
      label: "LinkedIn",
      href: settings.linkedin_url,
      icon: <LinkedInIcon className="h-4 w-4" />,
    },
  ];

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "border-b border-[#C9A44C]/25 bg-[#0B0B0B]/92 shadow-[0_8px_32px_rgba(0,0,0,0.75)] backdrop-blur-xl"
            : "bg-gradient-to-b from-[#0B0B0B]/95 via-[#0B0B0B]/70 to-transparent"
        }`}
      >
        {/* Top Contact & Social Bar */}
        <div className="hidden border-b border-[#C9A44C]/15 bg-[#0B0B0B]/80 py-1.5 text-[11px] text-[#E8D6A3]/85 md:block">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6">
            <div className="flex items-center gap-6">
              <a
                href={`tel:${settings.phone}`}
                className="inline-flex items-center gap-1.5 transition hover:text-[#C9A44C]"
              >
                <Phone className="h-3.5 w-3.5 text-[#C9A44C]" />
                <span>{settings.phone}</span>
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="inline-flex items-center gap-1.5 transition hover:text-[#C9A44C]"
              >
                <Mail className="h-3.5 w-3.5 text-[#C9A44C]" />
                <span>{settings.email}</span>
              </a>
              <span className="text-[#F5F2EA]/50">•</span>
              <span className="tracking-[0.14em] text-[#F5F2EA]/70 uppercase">
                {settings.tagline}
              </span>
            </div>

            <div className="flex items-center gap-3">
              {socialItems.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  title={s.label}
                  className="rounded-full p-1 text-[#E8D6A3]/80 transition hover:bg-[#C9A44C]/15 hover:text-[#C9A44C]"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Main Header Row */}
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/" className="group flex items-center gap-3.5">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[#C9A44C]/60 shadow-[0_0_20px_rgba(201,164,76,0.22)] transition group-hover:border-[#E8D6A3] sm:h-14 sm:w-14">
              <img
                src={settings.logo_url || "/media/brand/logo.jpg"}
                alt={settings.company_name}
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <div className="font-serif text-xl font-bold tracking-[0.12em] text-[#F5F2EA] transition group-hover:text-[#E8D6A3] sm:text-2xl">
                {settings.company_name}
              </div>
              <div className="text-[10px] tracking-[0.24em] text-[#C9A44C] uppercase sm:text-[11px]">
                {settings.tagline}
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-7 lg:flex">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="text-xs font-medium uppercase tracking-[0.18em] text-[#F5F2EA]/85 transition hover:text-[#C9A44C]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5">
            <a
              href="/#booking"
              className="hidden rounded-full bg-gradient-to-r from-[#C9A44C] to-[#E8D6A3] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B0B0B] shadow-[0_0_22px_rgba(201,164,76,0.28)] transition hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(201,164,76,0.45)] sm:inline-flex"
            >
              Book Shoot
            </a>
            <Link
              href="/admin"
              title="Admin Dashboard"
              aria-label="Admin Dashboard"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C9A44C]/35 bg-[#171717]/80 text-[#E8D6A3] transition hover:border-[#C9A44C] hover:bg-[#C9A44C]/15"
            >
              <Lock className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open Navigation Menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C9A44C]/35 bg-[#171717]/80 text-[#F5F2EA] transition hover:border-[#C9A44C] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm lg:hidden"
            onClick={() => setDrawerOpen(false)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 26, stiffness: 260 }}
              onClick={(e) => e.stopPropagation()}
              className="ml-auto flex h-full w-80 max-w-full flex-col justify-between border-l border-[#C9A44C]/30 bg-[#0B0B0B] p-6"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#C9A44C]/20 pb-4">
                  <span className="font-serif text-lg font-semibold tracking-widest text-[#E8D6A3]">
                    {settings.company_name}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="rounded-full border border-[#C9A44C]/30 p-2 text-[#E8D6A3]"
                    aria-label="Close Menu"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <ul className="mt-6 space-y-3">
                  {navLinks.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        onClick={() => setDrawerOpen(false)}
                        className="block rounded-lg px-3 py-2.5 text-sm uppercase tracking-[0.16em] text-[#F5F2EA] transition hover:bg-[#171717] hover:text-[#C9A44C]"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      href="/#booking"
                      onClick={() => setDrawerOpen(false)}
                      className="mt-2 block rounded-full bg-gradient-to-r from-[#C9A44C] to-[#E8D6A3] px-4 py-3 text-center text-xs font-semibold uppercase tracking-[0.18em] text-[#0B0B0B]"
                    >
                      Book Your Shoot
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/admin"
                      onClick={() => setDrawerOpen(false)}
                      className="block rounded-lg border border-[#C9A44C]/30 px-3 py-2.5 text-center text-xs uppercase tracking-[0.16em] text-[#E8D6A3]"
                    >
                      Admin Dashboard
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-4 border-t border-[#C9A44C]/20 pt-5">
                <div className="space-y-1.5 text-xs text-[#F5F2EA]/80">
                  <a href={`tel:${settings.phone}`} className="flex items-center gap-2 hover:text-[#C9A44C]">
                    <Phone className="h-3.5 w-3.5 text-[#C9A44C]" /> {settings.phone}
                  </a>
                  <a href={`mailto:${settings.email}`} className="flex items-center gap-2 hover:text-[#C9A44C]">
                    <Mail className="h-3.5 w-3.5 text-[#C9A44C]" /> {settings.email}
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  {socialItems.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="rounded-full border border-[#C9A44C]/30 p-2 text-[#E8D6A3] hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
                    >
                      {s.icon}
                    </a>
                  ))}
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
