import { redirect } from "next/navigation";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { getAdminSession } from "@/lib/auth";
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

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <AdminDashboardClient
      user={session}
      initialStats={getDashboardStats()}
      initialSettings={getSiteSettings()}
      initialCategories={listPortfolioCategories()}
      initialPortfolio={listPortfolioItems()}
      initialSocialClients={listSocialClients()}
      initialBookings={listBookings()}
      initialFeedback={listFeedback(false)}
      initialEmailLogs={listEmailLogs(30)}
    />
  );
}
