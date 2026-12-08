import { NextResponse } from "next/server";
import {
  getSiteSettings,
  listFeedback,
  listPortfolioCategories,
  listPortfolioItems,
  listSocialClients,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = getSiteSettings();
    const categories = listPortfolioCategories();
    const portfolio = listPortfolioItems();
    const socialClients = listSocialClients();
    const testimonials = listFeedback(true);

    return NextResponse.json({
      settings,
      categories,
      portfolio,
      socialClients,
      testimonials,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load site data" },
      { status: 500 }
    );
  }
}
