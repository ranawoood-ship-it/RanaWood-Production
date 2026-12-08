"use client";

import {
  CalendarCheck,
  Check,
  Download,
  ExternalLink,
  Film,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquare,
  Search,
  Settings,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import type {
  AdminUserPublic,
  Booking,
  BookingStatus,
  DashboardStats,
  EmailLog,
  FeedbackItem,
  PortfolioCategory,
  PortfolioItem,
  SiteSettings,
  SocialClient,
} from "@/lib/types";
import { ALLOWED_SERVICES } from "@/lib/validation";
import { AdminPortfolioPanel } from "./AdminPortfolioPanel";
import { AdminSettingsPanel } from "./AdminSettingsPanel";

interface AdminDashboardClientProps {
  user: AdminUserPublic;
  initialStats: DashboardStats;
  initialSettings: SiteSettings;
  initialCategories: PortfolioCategory[];
  initialPortfolio: PortfolioItem[];
  initialSocialClients: SocialClient[];
  initialBookings: Booking[];
  initialFeedback: FeedbackItem[];
  initialEmailLogs: EmailLog[];
}

type AdminTab =
  | "overview"
  | "bookings"
  | "portfolio"
  | "content"
  | "feedback"
  | "pricing"
  | "settings";

export function AdminDashboardClient({
  user,
  initialStats,
  initialSettings,
  initialCategories,
  initialPortfolio,
  initialSocialClients,
  initialBookings,
  initialFeedback,
  initialEmailLogs,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [stats, setStats] = useState(initialStats);
  const [settings, setSettings] = useState(initialSettings);
  const [categories, setCategories] = useState(initialCategories);
  const [portfolio, setPortfolio] = useState(initialPortfolio);
  const [socialClients, setSocialClients] = useState(initialSocialClients);
  const [bookings, setBookings] = useState(initialBookings);
  const [feedbackList, setFeedbackList] = useState(initialFeedback);
  const [emailLogs, setEmailLogs] = useState(initialEmailLogs);

  const [toast, setToast] = useState<{ msg: string; type: "ok" | "err" } | null>(
    null
  );

  // Bookings search & filter
  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingService, setBookingService] = useState("");
  const [editingNotes, setEditingNotes] = useState<Record<number, string>>({});

  // Feedback edit
  const [editingFeedback, setEditingFeedback] = useState<FeedbackItem | null>(null);

  const notify = useCallback((msg: string, type: "ok" | "err" = "ok") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const refreshAll = useCallback(async () => {
    const res = await fetch("/api/admin/overview");
    if (!res.ok) return;
    const data = (await res.json()) as {
      stats: DashboardStats;
      settings: SiteSettings;
      categories: PortfolioCategory[];
      portfolio: PortfolioItem[];
      socialClients: SocialClient[];
      bookings: Booking[];
      feedback: FeedbackItem[];
      emailLogs: EmailLog[];
    };
    setStats(data.stats);
    setSettings(data.settings);
    setCategories(data.categories);
    setPortfolio(data.portfolio);
    setSocialClients(data.socialClients);
    setBookings(data.bookings);
    setFeedbackList(data.feedback);
    setEmailLogs(data.emailLogs);
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const s = bookingSearch.trim().toLowerCase();
      const matchSearch =
        !s ||
        b.full_name.toLowerCase().includes(s) ||
        b.booking_code.toLowerCase().includes(s) ||
        b.email.toLowerCase().includes(s) ||
        b.event_location.toLowerCase().includes(s);
      const matchSvc = !bookingService || b.service_type === bookingService;
      return matchSearch && matchSvc;
    });
  }, [bookings, bookingSearch, bookingService]);

  const updateBooking = async (
    id: number,
    patch: { status?: BookingStatus; internal_notes?: string }
  ) => {
    const res = await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await refreshAll();
      notify("Booking updated!");
    } else {
      notify("Failed to update booking", "err");
    }
  };

  const updateFeedbackItem = async (
    id: number,
    patch: Partial<FeedbackItem>
  ) => {
    const res = await fetch(`/api/feedback/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await refreshAll();
      notify("Feedback updated!");
    }
  };

  const deleteFeedbackItem = async (id: number) => {
    if (!confirm("Delete this feedback entry?")) return;
    const res = await fetch(`/api/feedback/${id}`, { method: "DELETE" });
    if (res.ok) {
      await refreshAll();
      notify("Feedback deleted");
    }
  };

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: "bookings", label: "Bookings", icon: <CalendarCheck className="h-4 w-4" /> },
    { id: "portfolio", label: "Portfolio & Drive", icon: <ImageIcon className="h-4 w-4" /> },
    { id: "content", label: "Website Content", icon: <Film className="h-4 w-4" /> },
    { id: "feedback", label: "Feedback", icon: <MessageSquare className="h-4 w-4" /> },
    { id: "pricing", label: "Pricing", icon: <Sparkles className="h-4 w-4" /> },
    { id: "settings", label: "Settings & Backup", icon: <Settings className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F2EA]">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed right-5 top-5 z-50 rounded-xl border px-4 py-3 text-xs font-semibold shadow-2xl ${
            toast.type === "err"
              ? "border-red-500/50 bg-red-950/90 text-red-100"
              : "border-[#C9A44C]/60 bg-[#171717] text-[#E8D6A3]"
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-[#C9A44C]/25 bg-[#0B0B0B]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src={settings.logo_url || "/media/brand/logo.jpg"}
              alt={settings.company_name}
              className="h-11 w-11 rounded-full border border-[#C9A44C] object-cover"
            />
            <div>
              <div className="font-serif text-lg font-bold tracking-wider text-[#E8D6A3]">
                {settings.company_name}
              </div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-[#C9A44C]">
                Admin Dashboard • Signed in as {user.username} ({user.role})
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A44C]/45 px-4 py-2 text-xs font-semibold text-[#E8D6A3] hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
            >
              Live Website <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#171717] px-4 py-2 text-xs text-[#F5F2EA] hover:border-red-400"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-3 sm:px-6">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                tab === t.id
                  ? "bg-gradient-to-r from-[#C9A44C] to-[#E8D6A3] text-[#0B0B0B]"
                  : "text-[#F5F2EA]/75 hover:bg-[#171717] hover:text-[#E8D6A3]"
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* OVERVIEW TAB */}
        {tab === "overview" && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {[
                { label: "Total Bookings", val: stats.totalBookings },
                { label: "New Requests", val: stats.newBookings },
                { label: "Pending Bookings", val: stats.pendingBookings },
                { label: "Confirmed Bookings", val: stats.confirmedBookings },
                { label: "Feedback Submissions", val: stats.totalFeedback },
                { label: "Approved Reviews", val: stats.approvedFeedback },
                { label: "Portfolio Images", val: stats.totalPortfolioImages },
                { label: "Portfolio Videos / Reels", val: stats.totalPortfolioVideos },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#C9A44C]/25 bg-[#171717] p-5"
                >
                  <div className="font-serif text-3xl font-bold text-[#E8D6A3]">
                    {stat.val}
                  </div>
                  <div className="mt-1 text-xs uppercase tracking-wider text-[#F5F2EA]/65">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Email Notifications Log */}
            <div className="rounded-2xl border border-[#C9A44C]/25 bg-[#171717] p-6">
              <h3 className="flex items-center gap-2 font-serif text-2xl font-semibold text-[#E8D6A3]">
                <Mail className="h-5 w-5 text-[#C9A44C]" /> Automated Email Notifications Log
              </h3>
              <p className="mt-1 text-xs text-[#F5F2EA]/65">
                Every booking triggers a studio alert to{" "}
                <span className="text-[#E8D6A3]">{settings.booking_recipient_email}</span>{" "}
                and a customer confirmation email (via Resend / SMTP when configured, or
                local .eml archive in <code className="text-[#C9A44C]">data/outbox/</code>).
              </p>

              {emailLogs.length === 0 ? (
                <p className="mt-4 text-xs text-[#F5F2EA]/50">
                  No booking emails dispatched yet. Submit a booking request to test live
                  dispatch.
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-[#C9A44C]">
                        <th className="py-2 pr-4">Booking ID</th>
                        <th className="py-2 pr-4">Recipient</th>
                        <th className="py-2 pr-4">Subject</th>
                        <th className="py-2 pr-4">Provider</th>
                        <th className="py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {emailLogs.map((log) => (
                        <tr key={log.id} className="border-b border-white/5">
                          <td className="py-2.5 pr-4 font-mono text-[#E8D6A3]">
                            {log.booking_code}
                          </td>
                          <td className="py-2.5 pr-4">{log.recipient}</td>
                          <td className="py-2.5 pr-4">{log.subject}</td>
                          <td className="py-2.5 pr-4 uppercase">{log.provider}</td>
                          <td className="py-2.5">
                            <span className="rounded-full bg-[#C9A44C]/20 px-2.5 py-0.5 text-[10px] text-[#E8D6A3]">
                              {log.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* BOOKINGS TAB */}
        {tab === "bookings" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#C9A44C]/25 bg-[#171717] p-5">
              <div className="flex flex-1 flex-wrap items-center gap-3">
                <div className="relative min-w-[220px] flex-1">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#C9A44C]" />
                  <input
                    type="text"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder="Search by client name, ID, email or city..."
                    className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] py-2 pl-9 pr-3 text-xs text-[#F5F2EA]"
                  />
                </div>
                <select
                  value={bookingService}
                  onChange={(e) => setBookingService(e.target.value)}
                  className="rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
                >
                  <option value="">All Service Types</option>
                  {ALLOWED_SERVICES.map((svc) => (
                    <option key={svc} value={svc}>
                      {svc}
                    </option>
                  ))}
                </select>
              </div>

              <a
                href="/api/bookings/export"
                className="inline-flex items-center gap-2 rounded-full bg-[#C9A44C] px-5 py-2 text-xs font-bold text-[#0B0B0B]"
              >
                <Download className="h-3.5 w-3.5" /> Export CSV
              </a>
            </div>

            {filteredBookings.length === 0 ? (
              <div className="rounded-2xl border border-[#C9A44C]/20 bg-[#171717] p-10 text-center text-sm text-[#F5F2EA]/65">
                No matching booking requests found.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredBookings.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-2xl border border-[#C9A44C]/25 bg-[#171717] p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="rounded-full bg-[#C9A44C]/20 px-3 py-0.5 font-mono text-xs font-semibold text-[#E8D6A3]">
                            {b.booking_code}
                          </span>
                          <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-[#C9A44C]">
                            {b.status}
                          </span>
                        </div>
                        <h4 className="mt-2 font-serif text-2xl font-semibold text-[#F5F2EA]">
                          {b.full_name}
                        </h4>
                        <div className="mt-1 text-xs text-[#F5F2EA]/75">
                          {b.mobile_number} • {b.email}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {(["new", "pending", "confirmed", "rejected"] as BookingStatus[]).map(
                          (st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => updateBooking(b.id, { status: st })}
                              className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider transition ${
                                b.status === st
                                  ? "bg-[#C9A44C] text-[#0B0B0B]"
                                  : "border border-white/15 bg-[#0B0B0B] text-[#E8D6A3] hover:border-[#C9A44C]"
                              }`}
                            >
                              {st}
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-4">
                      <div>
                        <span className="text-[#C9A44C]">Service:</span> {b.service_type}
                      </div>
                      <div>
                        <span className="text-[#C9A44C]">Event Date:</span> {b.event_date}
                      </div>
                      <div>
                        <span className="text-[#C9A44C]">Location:</span> {b.event_location}
                      </div>
                      <div>
                        <span className="text-[#C9A44C]">Budget:</span>{" "}
                        {b.estimated_budget || "Custom"}
                      </div>
                    </div>

                    <p className="mt-3 rounded-xl bg-[#0B0B0B] p-3 text-xs text-[#F5F2EA]/80">
                      {b.event_description}
                      {b.additional_requirements
                        ? ` — Requirements: ${b.additional_requirements}`
                        : ""}
                    </p>

                    <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={editingNotes[b.id] ?? b.internal_notes}
                        onChange={(e) =>
                          setEditingNotes({ ...editingNotes, [b.id]: e.target.value })
                        }
                        placeholder="Add internal production notes..."
                        className="flex-1 rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateBooking(b.id, {
                            internal_notes: editingNotes[b.id] ?? b.internal_notes,
                          })
                        }
                        className="rounded-xl border border-[#C9A44C]/50 px-4 py-2 text-xs font-semibold text-[#E8D6A3] hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
                      >
                        Save Note
                      </button>
                      <a
                        href={`https://wa.me/${b.mobile_number.replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-xl bg-emerald-600 px-4 py-2 text-center text-xs font-semibold text-white"
                      >
                        WhatsApp Client
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PORTFOLIO TAB */}
        {tab === "portfolio" && (
          <AdminPortfolioPanel
            portfolio={portfolio}
            categories={categories}
            socialClients={socialClients}
            onRefresh={refreshAll}
            notify={notify}
          />
        )}

        {/* WEBSITE CONTENT TAB */}
        {tab === "content" && (
          <AdminSettingsPanel
            settings={settings}
            mode="content"
            onRefresh={refreshAll}
            notify={notify}
          />
        )}

        {/* FEEDBACK TAB */}
        {tab === "feedback" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#C9A44C]/25 bg-[#171717] p-5">
              <h3 className="font-serif text-2xl font-semibold text-[#E8D6A3]">
                Client Feedback &amp; Testimonial Moderation
              </h3>
              <p className="mt-1 text-xs text-[#F5F2EA]/65">
                Only approved testimonials appear on the public website. Approve,
                feature, edit, hide, or delete submissions below.
              </p>
            </div>

            {feedbackList.length === 0 ? (
              <div className="rounded-2xl border border-[#C9A44C]/20 bg-[#171717] p-10 text-center text-sm text-[#F5F2EA]/65">
                No customer feedback submissions yet.
              </div>
            ) : (
              feedbackList.map((f) => (
                <div
                  key={f.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#C9A44C]/25 bg-[#171717] p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-serif text-xl font-semibold text-[#F5F2EA]">
                        {f.customer_name}
                      </span>
                      <span className="rounded-full bg-[#C9A44C]/20 px-2.5 py-0.5 text-[10px] uppercase text-[#E8D6A3]">
                        {f.status}
                      </span>
                      {f.featured && (
                        <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] text-emerald-300">
                          Featured
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-[#C9A44C]">
                      {Array.from({ length: f.rating }).map((_, idx) => (
                        <Star key={idx} className="h-3.5 w-3.5 fill-[#C9A44C]" />
                      ))}
                      {f.service_category && (
                        <span className="ml-2 text-xs text-[#F5F2EA]/60">
                          • {f.service_category}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-xs text-[#F5F2EA]/85">{f.message}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateFeedbackItem(f.id, { status: "approved" })}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      <Check className="h-3.5 w-3.5" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => updateFeedbackItem(f.id, { status: "rejected" })}
                      className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1.5 text-xs text-[#F5F2EA]"
                    >
                      <X className="h-3.5 w-3.5" /> Hide
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateFeedbackItem(f.id, { featured: !f.featured })
                      }
                      className="rounded-full border border-[#C9A44C]/40 px-3 py-1.5 text-xs text-[#E8D6A3]"
                    >
                      {f.featured ? "Unfeature" : "Feature"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingFeedback(f)}
                      className="rounded-full border border-white/20 px-3 py-1.5 text-xs text-[#F5F2EA]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteFeedbackItem(f.id)}
                      className="rounded-full border border-red-500/40 p-1.5 text-red-400"
                      aria-label="Delete feedback"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}

            {editingFeedback && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await updateFeedbackItem(editingFeedback.id, {
                      customer_name: editingFeedback.customer_name,
                      message: editingFeedback.message,
                    });
                    setEditingFeedback(null);
                  }}
                  className="w-full max-w-md space-y-3 rounded-2xl border border-[#C9A44C]/40 bg-[#171717] p-6"
                >
                  <h4 className="font-serif text-xl font-bold text-[#E8D6A3]">
                    Edit Testimonial
                  </h4>
                  <input
                    type="text"
                    value={editingFeedback.customer_name}
                    onChange={(e) =>
                      setEditingFeedback({
                        ...editingFeedback,
                        customer_name: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
                  />
                  <textarea
                    rows={4}
                    value={editingFeedback.message}
                    onChange={(e) =>
                      setEditingFeedback({
                        ...editingFeedback,
                        message: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingFeedback(null)}
                      className="rounded-full border border-white/20 px-4 py-1.5 text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-full bg-[#C9A44C] px-4 py-1.5 text-xs font-bold text-[#0B0B0B]"
                    >
                      Save
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* PRICING TAB */}
        {tab === "pricing" && (
          <AdminSettingsPanel
            settings={settings}
            mode="pricing"
            onRefresh={refreshAll}
            notify={notify}
          />
        )}

        {/* SETTINGS TAB */}
        {tab === "settings" && (
          <AdminSettingsPanel
            settings={settings}
            mode="settings"
            onRefresh={refreshAll}
            notify={notify}
          />
        )}
      </main>
    </div>
  );
}
