import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  getDashboardStats,
  getSiteSettings,
  listBookings,
  listEmailLogs,
  listFeedback,
  listPortfolioCategories,
  listPortfolioItems,
  listSocialClients,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const session = await requireAdmin(["SUPER_ADMIN", "EDITOR"]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  if (searchParams.get("backup") === "1") {
    const backup = {
      exportedAt: new Date().toISOString(),
      settings: getSiteSettings(),
      categories: listPortfolioCategories(),
      portfolio: listPortfolioItems(),
      socialClients: listSocialClients(),
      bookings: listBookings(),
      feedback: listFeedback(false),
      emailLogs: listEmailLogs(100),
    };
    return new NextResponse(JSON.stringify(backup, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="ranawood-backup-${new Date().toISOString().slice(0, 10)}.json"`,
      },
    });
  }

  return NextResponse.json({
    user: session,
    stats: getDashboardStats(),
    settings: getSiteSettings(),
    categories: listPortfolioCategories(),
    portfolio: listPortfolioItems(),
    socialClients: listSocialClients(),
    bookings: listBookings(),
    feedback: listFeedback(false),
    emailLogs: listEmailLogs(30),
  });
}
