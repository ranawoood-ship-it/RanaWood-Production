"use client";

import { useState } from "react";
import type {
  FeedbackItem,
  PortfolioCategory,
  PortfolioItem,
  SiteSettings,
  SocialClient,
} from "@/lib/types";
import { BookingSection } from "./BookingSection";
import { CustomCursor } from "./CustomCursor";
import { EventsSection } from "./EventsSection";
import { FilmmakingSection } from "./FilmmakingSection";
import { FloatingActions } from "./FloatingActions";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { HeroSection } from "./HeroSection";
import { LeftSectionNav } from "./LeftSectionNav";
import { LuxuryLoader } from "./LuxuryLoader";
import { PricingSection } from "./PricingSection";
import { ProductSection } from "./ProductSection";
import { SocialMediaSection } from "./SocialMediaSection";
import { TestimonialsSection } from "./TestimonialsSection";
import { WeddingSection } from "./WeddingSection";

interface HomeClientProps {
  settings: SiteSettings;
  categories: PortfolioCategory[];
  portfolio: PortfolioItem[];
  socialClients: SocialClient[];
  testimonials: FeedbackItem[];
}

export function HomeClient({
  settings,
  categories,
  portfolio,
  socialClients,
  testimonials,
}: HomeClientProps) {
  const [preselectedService, setPreselectedService] = useState<string>("Wedding Shoot");

  const scrollToBooking = (service?: string) => {
    if (service) {
      setPreselectedService(service);
    }
    const el = document.getElementById("booking");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const productItems = portfolio.filter((p) => p.section === "product");
  const weddingItems = portfolio.filter((p) => p.section === "wedding");
  const preWeddingItems = portfolio.filter((p) => p.section === "pre_wedding");
  const filmmakingItems = portfolio.filter((p) => p.section === "filmmaking");
  const eventItems = portfolio.filter((p) => p.section === "events");

  const productCategories = categories.filter((c) => c.section === "product");
  const filmmakingCategories = categories.filter((c) => c.section === "filmmaking");
  const eventCategories = categories.filter((c) => c.section === "events");

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F2EA]">
      <LuxuryLoader
        logoUrl={settings.logo_url}
        companyName={settings.company_name}
        tagline={settings.tagline}
      />
      <CustomCursor />
      <Header settings={settings} />
      <LeftSectionNav />

      <main>
        <HeroSection settings={settings} />
        <ProductSection
          items={productItems}
          categories={productCategories}
          onBookService={scrollToBooking}
        />
        <WeddingSection
          weddingItems={weddingItems}
          preWeddingItems={preWeddingItems}
          onBookService={scrollToBooking}
        />
        <SocialMediaSection
          clients={socialClients}
          settings={settings}
          onBookService={scrollToBooking}
        />
        <FilmmakingSection
          items={filmmakingItems}
          categories={filmmakingCategories}
          onBookService={scrollToBooking}
        />
        <EventsSection
          items={eventItems}
          categories={eventCategories}
          onBookService={scrollToBooking}
        />
        <PricingSection
          settings={settings}
          onRequestQuote={(pkg) => scrollToBooking(pkg)}
        />
        <TestimonialsSection testimonials={testimonials} />
        <BookingSection
          settings={settings}
          preselectedService={preselectedService}
        />
      </main>

      <Footer settings={settings} />
      <FloatingActions settings={settings} />
    </div>
  );
}
