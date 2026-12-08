import { HomeClient } from "@/components/HomeClient";
import {
  getSiteSettings,
  listFeedback,
  listPortfolioCategories,
  listPortfolioItems,
  listSocialClients,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const settings = getSiteSettings();
  const categories = listPortfolioCategories();
  const portfolio = listPortfolioItems();
  const socialClients = listSocialClients();
  const testimonials = listFeedback(true);

  return (
    <HomeClient
      settings={settings}
      categories={categories}
      portfolio={portfolio}
      socialClients={socialClients}
      testimonials={testimonials}
    />
  );
}
