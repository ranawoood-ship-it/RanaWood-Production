"use client";

import {
  Download,
  Globe,
  KeyRound,
  RefreshCw,
  Save,
  Sparkles,
  Upload,
} from "lucide-react";
import { useState } from "react";
import type { CustomPackage, SiteSettings } from "@/lib/types";

interface AdminSettingsPanelProps {
  settings: SiteSettings;
  mode: "content" | "pricing" | "settings";
  onRefresh: () => Promise<void>;
  notify: (msg: string, type?: "ok" | "err") => void;
}

export function AdminSettingsPanel({
  settings,
  mode,
  onRefresh,
  notify,
}: AdminSettingsPanelProps) {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });

  const uploadImage = async (
    file: File,
    field: "logo_url" | "favicon_url" | "founder_image_url"
  ) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "brand");
    const res = await fetch("/api/media/upload", { method: "POST", body: fd });
    const data = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !data.url) {
      notify(data.error || "Upload failed", "err");
      return;
    }
    setForm((prev) => ({ ...prev, [field]: data.url }));
    notify("Uploaded! Click Save Changes to persist.");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        notify("Could not save settings", "err");
      } else {
        await onRefresh();
        notify("Website updated live!");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleGoogleSync = async () => {
    const res = await fetch("/api/auth/google/start");
    const data = (await res.json()) as {
      configured?: boolean;
      authUrl?: string;
      error?: string;
    };
    if (!res.ok || !data.authUrl) {
      notify(data.error || "Google OAuth requires client credentials in .env.local", "err");
      return;
    }
    window.location.href = data.authUrl;
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pwForm),
    });
    const data = (await res.json()) as { message?: string; error?: string };
    if (!res.ok) {
      notify(data.error || "Failed to update password", "err");
    } else {
      setPwForm({ currentPassword: "", newPassword: "" });
      notify(data.message || "Password updated");
    }
  };

  const updatePackage = (idx: number, patch: Partial<CustomPackage>) => {
    setForm((prev) => {
      const next = [...prev.custom_packages];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, custom_packages: next };
    });
  };

  const addPackage = () => {
    setForm((prev) => ({
      ...prev,
      custom_packages: [
        ...prev.custom_packages,
        {
          id: `pkg-${Date.now()}`,
          name: "New Custom Package",
          subtitle: "Bespoke Production Package",
          deliverables: ["Full Creative Coverage", "Color-Graded Deliverables"],
          highlight: "Custom Quote",
        },
      ],
    }));
  };

  const removePackage = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      custom_packages: prev.custom_packages.filter((_, i) => i !== idx),
    }));
  };

  if (mode === "pricing") {
    return (
      <form onSubmit={handleSave} className="space-y-6">
        <div className="rounded-2xl border border-[#C9A44C]/30 bg-[#171717] p-6 space-y-4">
          <h3 className="flex items-center gap-2 font-serif text-2xl font-semibold text-[#E8D6A3]">
            <Sparkles className="h-5 w-5 text-[#C9A44C]" /> Flexible Pricing & Offers
          </h3>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-[#E8D6A3]">
              Pricing Section Heading
            </label>
            <input
              type="text"
              value={form.pricing_heading}
              onChange={(e) => setForm({ ...form, pricing_heading: e.target.value })}
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2.5 text-sm text-[#F5F2EA]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-[#E8D6A3]">
              Pricing Subtitle
            </label>
            <textarea
              rows={2}
              value={form.pricing_subtitle}
              onChange={(e) => setForm({ ...form, pricing_subtitle: e.target.value })}
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2.5 text-sm text-[#F5F2EA]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-[#E8D6A3]">
              Promotional Offer Banner
            </label>
            <input
              type="text"
              value={form.promotional_offer}
              onChange={(e) => setForm({ ...form, promotional_offer: e.target.value })}
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2.5 text-sm text-[#F5F2EA]"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-serif text-xl font-semibold text-[#E8D6A3]">
              Customized Package Cards (No Fixed Prices)
            </h4>
            <button
              type="button"
              onClick={addPackage}
              className="rounded-full border border-[#C9A44C]/50 px-4 py-1.5 text-xs font-semibold text-[#E8D6A3] hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
            >
              + Add Package
            </button>
          </div>

          {form.custom_packages.map((pkg, idx) => (
            <div
              key={pkg.id}
              className="rounded-2xl border border-[#C9A44C]/25 bg-[#171717] p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <input
                  type="text"
                  value={pkg.name}
                  onChange={(e) => updatePackage(idx, { name: e.target.value })}
                  className="flex-1 rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-sm font-semibold text-[#F5F2EA]"
                  placeholder="Package Name"
                />
                <button
                  type="button"
                  onClick={() => removePackage(idx)}
                  className="rounded-xl border border-red-500/40 px-3 py-2 text-xs text-red-300"
                >
                  Remove
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={pkg.subtitle}
                  onChange={(e) => updatePackage(idx, { subtitle: e.target.value })}
                  className="rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
                  placeholder="Subtitle"
                />
                <input
                  type="text"
                  value={pkg.highlight}
                  onChange={(e) => updatePackage(idx, { highlight: e.target.value })}
                  className="rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
                  placeholder="Highlight Tag"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#E8D6A3]">
                  Deliverables (one per line)
                </label>
                <textarea
                  rows={4}
                  value={pkg.deliverables.join("\n")}
                  onChange={(e) =>
                    updatePackage(idx, {
                      deliverables: e.target.value
                        .split("\n")
                        .map((l) => l.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
                />
              </div>
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C9A44C] to-[#E8D6A3] px-7 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#0B0B0B]"
        >
          <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Pricing Changes"}
        </button>
      </form>
    );
  }

  if (mode === "settings") {
    return (
      <div className="space-y-8">
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-2xl border border-[#C9A44C]/30 bg-[#171717] p-6"
        >
          <h3 className="flex items-center gap-2 font-serif text-2xl font-semibold text-[#E8D6A3]">
            <Globe className="h-5 w-5 text-[#C9A44C]" /> SEO, Favicon, Analytics & Email
          </h3>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs uppercase tracking-wider text-[#E8D6A3]">
                SEO Page Title
              </label>
              <input
                type="text"
                value={form.seo_title}
                onChange={(e) => setForm({ ...form, seo_title: e.target.value })}
                className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs uppercase tracking-wider text-[#E8D6A3]">
                Booking Notification Email
              </label>
              <input
                type="email"
                value={form.booking_recipient_email}
                onChange={(e) =>
                  setForm({ ...form, booking_recipient_email: e.target.value })
                }
                className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-xs uppercase tracking-wider text-[#E8D6A3]">
                SEO Meta Description
              </label>
              <textarea
                rows={2}
                value={form.seo_description}
                onChange={(e) => setForm({ ...form, seo_description: e.target.value })}
                className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs uppercase tracking-wider text-[#E8D6A3]">
                Google Analytics ID (G-XXXXXXXXXX)
              </label>
              <input
                type="text"
                value={form.ga_measurement_id}
                onChange={(e) =>
                  setForm({ ...form, ga_measurement_id: e.target.value })
                }
                placeholder="G-XXXXXXXXXX"
                className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs uppercase tracking-wider text-[#E8D6A3]">
                Favicon Image
              </label>
              <div className="flex items-center gap-3">
                <img
                  src={form.favicon_url || "/media/brand/logo.jpg"}
                  alt="Favicon"
                  className="h-9 w-9 rounded-lg border border-[#C9A44C]/40 object-cover"
                />
                <label className="cursor-pointer rounded-xl border border-[#C9A44C]/40 bg-[#0B0B0B] px-3 py-2 text-xs text-[#E8D6A3]">
                  <Upload className="mr-1 inline h-3.5 w-3.5" /> Upload Favicon
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadImage(f, "favicon_url");
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C9A44C] to-[#E8D6A3] px-7 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#0B0B0B]"
          >
            <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Settings"}
          </button>
        </form>

        {/* Security & Backup */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <form
            onSubmit={handlePasswordChange}
            className="space-y-4 rounded-2xl border border-[#C9A44C]/25 bg-[#171717] p-6"
          >
            <h4 className="flex items-center gap-2 font-serif text-xl font-semibold text-[#E8D6A3]">
              <KeyRound className="h-4 w-4 text-[#C9A44C]" /> Change Admin Password
            </h4>
            <input
              type="password"
              required
              placeholder="Current Password"
              value={pwForm.currentPassword}
              onChange={(e) =>
                setPwForm({ ...pwForm, currentPassword: e.target.value })
              }
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="New Password (min 8 chars)"
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            />
            <button
              type="submit"
              className="rounded-full border border-[#C9A44C] px-5 py-2 text-xs font-semibold text-[#E8D6A3] hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
            >
              Update Password
            </button>
          </form>

          <div className="flex flex-col justify-between rounded-2xl border border-[#C9A44C]/25 bg-[#171717] p-6">
            <div>
              <h4 className="font-serif text-xl font-semibold text-[#E8D6A3]">
                Database Backup & Recovery
              </h4>
              <p className="mt-2 text-xs leading-relaxed text-[#F5F2EA]/70">
                Download a complete JSON snapshot of your bookings, portfolio catalog,
                categories, testimonials, social clients, and site configuration anytime.
              </p>
            </div>
            <a
              href="/api/admin/overview?backup=1"
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-[#C9A44C] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0B0B0B]"
            >
              <Download className="h-4 w-4" /> Download Full JSON Backup
            </a>
          </div>
        </div>
      </div>
    );
  }

  // mode === "content"
  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Brand Logo + Google OAuth Profile Sync */}
      <div className="rounded-2xl border border-[#C9A44C]/30 bg-[#171717] p-6">
        <h3 className="font-serif text-2xl font-semibold text-[#E8D6A3]">
          Company Logo &amp; Google Account Synchronization
        </h3>
        <p className="mt-1 text-xs text-[#F5F2EA]/70">
          Upload and replace the RanaWood PRODUCTION logo manually anytime, or authorize
          Google OAuth (when configured) to sync your Google profile image and unlock
          private Google Drive folders.
        </p>

        <div className="mt-5 flex flex-col gap-6 sm:flex-row sm:items-center">
          <img
            src={form.logo_url || "/media/brand/logo.jpg"}
            alt="Current Brand Logo"
            className="h-24 w-24 rounded-full border-2 border-[#C9A44C] object-cover"
          />
          <div className="space-y-3">
            <div className="flex flex-wrap gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#C9A44C] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0B0B0B]">
                <Upload className="h-4 w-4" /> Upload New Logo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadImage(f, "logo_url");
                  }}
                />
              </label>

              <button
                type="button"
                onClick={handleGoogleSync}
                className="inline-flex items-center gap-2 rounded-full border border-[#C9A44C]/50 px-5 py-2.5 text-xs font-semibold text-[#E8D6A3] hover:bg-[#C9A44C]/15"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {form.google_oauth_connected
                  ? `Synced (${form.google_profile_email})`
                  : "Connect Google OAuth"}
              </button>
            </div>
            {form.google_profile_avatar && (
              <div className="flex items-center gap-2 text-xs text-[#E8D6A3]">
                <img
                  src={form.google_profile_avatar}
                  alt="Google avatar"
                  className="h-6 w-6 rounded-full"
                />
                <span>Synced Google Profile: {form.google_profile_name}</span>
                <button
                  type="button"
                  onClick={() =>
                    setForm({ ...form, logo_url: form.google_profile_avatar })
                  }
                  className="underline"
                >
                  Use as Logo
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Brand Identity & Hero Text */}
      <div className="rounded-2xl border border-[#C9A44C]/25 bg-[#171717] p-6 space-y-4">
        <h3 className="font-serif text-2xl font-semibold text-[#E8D6A3]">
          Brand Identity, Contact &amp; Social Media Links
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-[#E8D6A3]">Company Name</label>
            <input
              type="text"
              value={form.company_name}
              onChange={(e) => setForm({ ...form, company_name: e.target.value })}
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#E8D6A3]">Tagline</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#E8D6A3]">Hero Eyebrow</label>
            <input
              type="text"
              value={form.hero_eyebrow}
              onChange={(e) => setForm({ ...form, hero_eyebrow: e.target.value })}
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#E8D6A3]">Hero Title</label>
            <input
              type="text"
              value={form.hero_title}
              onChange={(e) => setForm({ ...form, hero_title: e.target.value })}
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#E8D6A3]">Contact Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#E8D6A3]">Studio Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#E8D6A3]">WhatsApp (with country code)</label>
            <input
              type="text"
              value={form.whatsapp_number}
              onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#E8D6A3]">Instagram URL</label>
            <input
              type="url"
              value={form.instagram_url}
              onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#E8D6A3]">X (Twitter) URL</label>
            <input
              type="url"
              value={form.x_url}
              onChange={(e) => setForm({ ...form, x_url: e.target.value })}
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#E8D6A3]">Facebook URL</label>
            <input
              type="url"
              value={form.facebook_url}
              onChange={(e) => setForm({ ...form, facebook_url: e.target.value })}
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#E8D6A3]">YouTube URL</label>
            <input
              type="url"
              value={form.youtube_url}
              onChange={(e) => setForm({ ...form, youtube_url: e.target.value })}
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#E8D6A3]">LinkedIn URL</label>
            <input
              type="url"
              value={form.linkedin_url}
              onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            />
          </div>
        </div>
      </div>

      {/* Footer & Founder Info */}
      <div className="rounded-2xl border border-[#C9A44C]/25 bg-[#171717] p-6 space-y-4">
        <h3 className="font-serif text-2xl font-semibold text-[#E8D6A3]">
          Footer &amp; Founder Information
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-[#E8D6A3]">Founder Name</label>
            <input
              type="text"
              value={form.founder_name}
              onChange={(e) => setForm({ ...form, founder_name: e.target.value })}
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#E8D6A3]">Founder Email</label>
            <input
              type="email"
              value={form.founder_email}
              onChange={(e) => setForm({ ...form, founder_email: e.target.value })}
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#E8D6A3]">Founder Instagram</label>
            <input
              type="text"
              value={form.founder_instagram}
              onChange={(e) => setForm({ ...form, founder_instagram: e.target.value })}
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#E8D6A3]">Founder Portrait</label>
            <div className="flex items-center gap-3">
              <img
                src={form.founder_image_url || "/media/brand/ashish-rana.jpg"}
                alt="Founder"
                className="h-10 w-10 rounded-full border border-[#C9A44C]/50 object-cover"
              />
              <label className="cursor-pointer rounded-xl border border-[#C9A44C]/40 bg-[#0B0B0B] px-3 py-1.5 text-xs text-[#E8D6A3]">
                Upload Portrait
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadImage(f, "founder_image_url");
                  }}
                />
              </label>
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs text-[#E8D6A3]">Footer Tagline</label>
            <input
              type="text"
              value={form.footer_tagline}
              onChange={(e) => setForm({ ...form, footer_tagline: e.target.value })}
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs text-[#E8D6A3]">Copyright Text</label>
            <input
              type="text"
              value={form.copyright_text}
              onChange={(e) => setForm({ ...form, copyright_text: e.target.value })}
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C9A44C] to-[#E8D6A3] px-8 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#0B0B0B]"
      >
        <Save className="h-4 w-4" /> {saving ? "Saving..." : "Publish Content Changes"}
      </button>
    </form>
  );
}
