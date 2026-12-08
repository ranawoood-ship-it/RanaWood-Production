"use client";

import {
  ArrowDown,
  ArrowUp,
  CloudDownload,
  Edit3,
  FolderPlus,
  ImagePlus,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import { useState } from "react";
import type {
  MediaType,
  PortfolioCategory,
  PortfolioItem,
  PortfolioSection,
  SocialClient,
} from "@/lib/types";

interface AdminPortfolioPanelProps {
  portfolio: PortfolioItem[];
  categories: PortfolioCategory[];
  socialClients: SocialClient[];
  onRefresh: () => Promise<void>;
  notify: (msg: string, type?: "ok" | "err") => void;
}

const SECTION_LABELS: Record<PortfolioSection, string> = {
  product: "01 • Product Shoot",
  wedding: "02A • Wedding Photography",
  pre_wedding: "02B • Pre-Wedding Shoot",
  filmmaking: "04 • Filmmaking & Reels",
  events: "05 • Event Coverage",
};

export function AdminPortfolioPanel({
  portfolio,
  categories,
  socialClients,
  onRefresh,
  notify,
}: AdminPortfolioPanelProps) {
  const [section, setSection] = useState<PortfolioSection>("product");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [mediaType, setMediaType] = useState<MediaType>("photo");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [youtubeId, setYoutubeId] = useState("");
  const [instagramUrl, setInstagramUrl] = useState("");
  const [cultureTag, setCultureTag] = useState("");
  const [uploading, setUploading] = useState(false);

  // Edit existing item modal state
  const [editingItem, setEditingItem] = useState<PortfolioItem | null>(null);

  // Category creation
  const [newCatName, setNewCatName] = useState("");

  // Google Drive Importer
  const [driveUrl, setDriveUrl] = useState("");
  const [driveImporting, setDriveImporting] = useState(false);
  const [driveReplacePlaceholders, setDriveReplacePlaceholders] = useState(true);

  // Social Client Editor
  const [editingClient, setEditingClient] = useState<SocialClient | null>(null);
  const [newClient, setNewClient] = useState({
    name: "",
    handle: "",
    profile_url: "",
    logo_url: "",
    description: "",
    services_tags: "",
  });

  const sectionItems = portfolio.filter((p) => p.section === section);
  const sectionCats = categories.filter((c) => c.section === section);

  const handleFileUpload = async (
    file: File,
    onDone: (url: string) => void,
    folder = "uploads"
  ) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);
      const res = await fetch("/api/media/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        notify(data.error || "Upload failed", "err");
      } else {
        onDone(data.url);
        notify("Media uploaded successfully!");
      }
    } catch {
      notify("Upload error", "err");
    } finally {
      setUploading(false);
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosenCategory = category || sectionCats[0]?.name || "General";
    const res = await fetch("/api/portfolio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        section,
        category: chosenCategory,
        media_type: mediaType,
        title,
        description,
        image_url: imageUrl,
        video_url: videoUrl,
        youtube_id: youtubeId,
        instagram_url: instagramUrl,
        culture_tag: cultureTag,
        is_placeholder: false,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      notify(data.error || "Could not add portfolio item", "err");
      return;
    }
    setTitle("");
    setDescription("");
    setImageUrl("");
    setVideoUrl("");
    setYoutubeId("");
    setInstagramUrl("");
    setCultureTag("");
    await onRefresh();
    notify("Portfolio item added!");
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    const res = await fetch(`/api/portfolio/${editingItem.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingItem),
    });
    if (!res.ok) {
      notify("Failed to update item", "err");
      return;
    }
    setEditingItem(null);
    await onRefresh();
    notify("Portfolio item updated!");
  };

  const handleDeleteItem = async (id: number) => {
    if (!confirm("Delete this portfolio item permanently?")) return;
    const res = await fetch(`/api/portfolio/${id}`, { method: "DELETE" });
    if (res.ok) {
      await onRefresh();
      notify("Item deleted");
    }
  };

  const handleMove = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= sectionItems.length) return;
    const copy = [...sectionItems];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    await fetch("/api/portfolio", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: copy.map((c) => c.id) }),
    });
    await onRefresh();
    notify("Gallery order updated");
  };

  const handleAddCategory = async () => {
    if (!newCatName.trim()) return;
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section, name: newCatName }),
    });
    if (res.ok) {
      setNewCatName("");
      await onRefresh();
      notify("Category created");
    } else {
      notify("Could not create category", "err");
    }
  };

  const handleDeleteCategory = async (id: number) => {
    const res = await fetch(`/api/categories?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      await onRefresh();
      notify("Category removed");
    }
  };

  const handleDriveImport = async () => {
    if (!driveUrl.trim()) return;
    setDriveImporting(true);
    try {
      const res = await fetch("/api/google-drive/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          folderUrl: driveUrl,
          section,
          category: category || sectionCats[0]?.name || "Imported",
          limit: 10,
          replaceExisting: driveReplacePlaceholders,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        importedCount?: number;
        error?: string;
      };
      if (!res.ok) {
        notify(data.error || "Drive import failed", "err");
      } else {
        setDriveUrl("");
        await onRefresh();
        notify(`Imported ${data.importedCount || 0} photos from Google Drive!`);
      }
    } catch {
      notify("Google Drive import error", "err");
    } finally {
      setDriveImporting(false);
    }
  };

  const handleUpdateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClient) return;
    const res = await fetch("/api/social-clients", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingClient),
    });
    if (res.ok) {
      setEditingClient(null);
      await onRefresh();
      notify("Social media client profile updated!");
    }
  };

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/social-clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newClient),
    });
    if (res.ok) {
      setNewClient({
        name: "",
        handle: "",
        profile_url: "",
        logo_url: "",
        description: "",
        services_tags: "",
      });
      await onRefresh();
      notify("Social media client added!");
    }
  };

  return (
    <div className="space-y-8">
      {/* Section Switcher */}
      <div className="flex flex-wrap gap-2">
        {(Object.keys(SECTION_LABELS) as PortfolioSection[]).map((sec) => (
          <button
            key={sec}
            type="button"
            onClick={() => {
              setSection(sec);
              setCategory("");
            }}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              section === sec
                ? "bg-[#C9A44C] text-[#0B0B0B]"
                : "border border-[#C9A44C]/30 bg-[#171717] text-[#E8D6A3] hover:border-[#C9A44C]"
            }`}
          >
            {SECTION_LABELS[sec]}
          </button>
        ))}
      </div>

      {/* Category Management + Google Drive Importer */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#C9A44C]/25 bg-[#171717] p-5">
          <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-[#E8D6A3]">
            <FolderPlus className="h-4 w-4 text-[#C9A44C]" /> Categories for{" "}
            {SECTION_LABELS[section]}
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {sectionCats.map((c) => (
              <span
                key={c.id}
                className="inline-flex items-center gap-2 rounded-full border border-[#C9A44C]/30 bg-[#0B0B0B] px-3 py-1 text-xs text-[#F5F2EA]"
              >
                {c.name}
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(c.id)}
                  className="text-red-400 hover:text-red-300"
                  title="Delete category"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="New category name"
              className="flex-1 rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA] outline-none"
            />
            <button
              type="button"
              onClick={handleAddCategory}
              className="rounded-xl bg-[#C9A44C] px-4 py-2 text-xs font-bold text-[#0B0B0B]"
            >
              Add
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-[#C9A44C]/25 bg-[#171717] p-5">
          <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-[#E8D6A3]">
            <CloudDownload className="h-4 w-4 text-[#C9A44C]" /> Google Drive Folder Importer
          </h3>
          <p className="mt-1 text-[11px] text-[#F5F2EA]/65">
            Paste a public Google Drive folder link (or authorized private folder once
            Google OAuth is connected) to download &amp; import photos directly into this
            section.
          </p>
          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={driveUrl}
              onChange={(e) => setDriveUrl(e.target.value)}
              placeholder="https://drive.google.com/drive/folders/..."
              className="flex-1 rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA] outline-none"
            />
            <button
              type="button"
              disabled={driveImporting}
              onClick={handleDriveImport}
              className="rounded-xl bg-[#C9A44C] px-4 py-2 text-xs font-bold text-[#0B0B0B] disabled:opacity-50"
            >
              {driveImporting ? "Importing..." : "Import"}
            </button>
          </div>
          <label className="mt-2.5 inline-flex items-center gap-2 text-[11px] text-[#E8D6A3]/80">
            <input
              type="checkbox"
              checked={driveReplacePlaceholders}
              onChange={(e) => setDriveReplacePlaceholders(e.target.checked)}
            />
            Replace demo showcase placeholders in this section after import
          </label>
        </div>
      </div>

      {/* Add New Portfolio Item Form */}
      <form
        onSubmit={handleAddItem}
        className="rounded-2xl border border-[#C9A44C]/30 bg-[#171717] p-6"
      >
        <h3 className="flex items-center gap-2 font-serif text-xl font-semibold text-[#E8D6A3]">
          <ImagePlus className="h-5 w-5 text-[#C9A44C]" /> Add New Photo / Video / Link
        </h3>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#E8D6A3]">
              Media Type
            </label>
            <select
              value={mediaType}
              onChange={(e) => setMediaType(e.target.value as MediaType)}
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            >
              <option value="photo">Photograph</option>
              <option value="youtube">YouTube Video</option>
              <option value="instagram_reel">Instagram Reel</option>
              <option value="video">Direct MP4 / Uploaded Video</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#E8D6A3]">
              Category
            </label>
            <select
              value={category || sectionCats[0]?.name || ""}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            >
              {sectionCats.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#E8D6A3]">
              Culture / Tag (Optional)
            </label>
            <input
              type="text"
              value={cultureTag}
              onChange={(e) => setCultureTag(e.target.value)}
              placeholder="e.g. Hindu Wedding, Sikh Wedding"
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#E8D6A3]">
              Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Project or photograph title"
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#E8D6A3]">
              Upload Image / Thumbnail
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#C9A44C]/50 bg-[#0B0B0B] px-3 py-2 text-xs text-[#E8D6A3] hover:border-[#C9A44C]">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? "Uploading..." : "Choose Image File"}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file, (u) => setImageUrl(u));
                }}
              />
            </label>
          </div>

          <div className="md:col-span-3">
            <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#E8D6A3]">
              Image / Thumbnail URL (auto-filled on upload or YouTube)
            </label>
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="/media/uploads/... or https://..."
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            />
          </div>

          {mediaType === "youtube" && (
            <div className="md:col-span-3">
              <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#E8D6A3]">
                YouTube URL or Video ID *
              </label>
              <input
                type="text"
                required
                value={youtubeId}
                onChange={(e) => setYoutubeId(e.target.value)}
                placeholder="https://youtu.be/... or 11-character video ID"
                className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
              />
            </div>
          )}

          {mediaType === "instagram_reel" && (
            <div className="md:col-span-3">
              <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#E8D6A3]">
                Instagram Reel URL *
              </label>
              <input
                type="url"
                required
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                placeholder="https://www.instagram.com/reel/..."
                className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
              />
            </div>
          )}

          {mediaType === "video" && (
            <div className="md:col-span-3 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="Video URL or upload MP4 below"
                className="flex-1 rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
              />
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#C9A44C]/40 bg-[#0B0B0B] px-4 py-2 text-xs text-[#E8D6A3]">
                <Upload className="h-3.5 w-3.5" /> Upload MP4
                <input
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(file, (u) => setVideoUrl(u));
                  }}
                />
              </label>
            </div>
          )}

          <div className="md:col-span-3">
            <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#E8D6A3]">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short editorial description..."
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
            />
          </div>
        </div>

        <button
          type="submit"
          className="mt-4 rounded-full bg-gradient-to-r from-[#C9A44C] to-[#E8D6A3] px-6 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#0B0B0B]"
        >
          Save to {SECTION_LABELS[section]}
        </button>
      </form>

      {/* Existing Items Grid with Replace / Edit / Rearrange / Delete */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sectionItems.map((item, idx) => (
          <div
            key={item.id}
            className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#C9A44C]/25 bg-[#171717]"
          >
            <div>
              <div className="relative aspect-[4/3] bg-black">
                <img
                  src={item.image_url || "/media/brand/logo.jpg"}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-2.5 top-2.5 rounded-full bg-black/80 px-2.5 py-0.5 text-[10px] text-[#E8D6A3]">
                  #{idx + 1} • {item.media_type}
                </span>
                {item.is_placeholder && (
                  <span className="absolute right-2.5 top-2.5 rounded-full bg-amber-500/80 px-2 py-0.5 text-[10px] font-semibold text-black">
                    Demo
                  </span>
                )}
              </div>
              <div className="p-4">
                <div className="text-[10px] uppercase tracking-wider text-[#C9A44C]">
                  {item.culture_tag || item.category}
                </div>
                <h4 className="mt-1 line-clamp-1 font-serif text-base font-semibold text-[#F5F2EA]">
                  {item.title}
                </h4>
                <p className="mt-1 line-clamp-2 text-[11px] text-[#F5F2EA]/65">
                  {item.description}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#0B0B0B]/60 px-3 py-2.5">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMove(idx, -1)}
                  className="rounded-lg border border-white/10 p-1.5 text-[#E8D6A3] hover:border-[#C9A44C] disabled:opacity-30"
                  title="Move Up"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === sectionItems.length - 1}
                  onClick={() => handleMove(idx, 1)}
                  className="rounded-lg border border-white/10 p-1.5 text-[#E8D6A3] hover:border-[#C9A44C] disabled:opacity-30"
                  title="Move Down"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <label
                  className="cursor-pointer rounded-lg border border-[#C9A44C]/35 px-2.5 py-1 text-[11px] text-[#E8D6A3] hover:bg-[#C9A44C]/15"
                  title="Replace Image"
                >
                  <RefreshCw className="mr-1 inline h-3 w-3" />
                  Replace
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      handleFileUpload(file, async (url) => {
                        await fetch(`/api/portfolio/${item.id}`, {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            image_url: url,
                            is_placeholder: false,
                            source_label: "Admin Upload",
                          }),
                        });
                        await onRefresh();
                      });
                    }}
                  />
                </label>

                <button
                  type="button"
                  onClick={() => setEditingItem(item)}
                  className="rounded-lg border border-white/15 p-1.5 text-[#E8D6A3] hover:border-[#C9A44C]"
                  title="Edit Details"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteItem(item.id)}
                  className="rounded-lg border border-red-500/30 p-1.5 text-red-400 hover:bg-red-500/20"
                  title="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Portfolio Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-lg space-y-4 rounded-2xl border border-[#C9A44C]/40 bg-[#171717] p-6"
          >
            <h3 className="font-serif text-2xl font-bold text-[#E8D6A3]">
              Edit Portfolio Item
            </h3>
            <input
              type="text"
              required
              value={editingItem.title}
              onChange={(e) =>
                setEditingItem({ ...editingItem, title: e.target.value })
              }
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
              placeholder="Title"
            />
            <input
              type="text"
              value={editingItem.category}
              onChange={(e) =>
                setEditingItem({ ...editingItem, category: e.target.value })
              }
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
              placeholder="Category"
            />
            <input
              type="text"
              value={editingItem.image_url}
              onChange={(e) =>
                setEditingItem({ ...editingItem, image_url: e.target.value })
              }
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
              placeholder="Thumbnail / Image URL"
            />
            <textarea
              rows={3}
              value={editingItem.description}
              onChange={(e) =>
                setEditingItem({ ...editingItem, description: e.target.value })
              }
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
              placeholder="Description"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-full border border-white/20 px-4 py-2 text-xs text-[#F5F2EA]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#C9A44C] px-5 py-2 text-xs font-bold text-[#0B0B0B]"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Section 3: Social Media Client Profiles Management */}
      <div className="rounded-2xl border border-[#C9A44C]/25 bg-[#171717] p-6">
        <h3 className="font-serif text-2xl font-semibold text-[#E8D6A3]">
          Social Media Management — Client Profile Cards
        </h3>
        <p className="mt-1 text-xs text-[#F5F2EA]/65">
          Edit profile names, handles, clickable URLs, logos, and descriptions shown in
          Section 3.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {socialClients.map((client) => (
            <div
              key={client.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-[#0B0B0B] p-4"
            >
              <div className="min-w-0">
                <div className="font-serif text-lg font-semibold text-[#F5F2EA]">
                  {client.name}
                </div>
                <div className="text-xs text-[#C9A44C]">{client.handle}</div>
                <div className="mt-1 truncate text-[11px] text-[#F5F2EA]/55">
                  {client.profile_url}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingClient(client)}
                className="shrink-0 rounded-lg border border-[#C9A44C]/40 px-3 py-1.5 text-xs text-[#E8D6A3] hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
              >
                Edit
              </button>
            </div>
          ))}
        </div>

        {/* Add Client Form */}
        <form
          onSubmit={handleAddClient}
          className="mt-6 grid grid-cols-1 gap-3 border-t border-white/10 pt-5 md:grid-cols-3"
        >
          <input
            type="text"
            required
            placeholder="Client Name"
            value={newClient.name}
            onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
            className="rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
          />
          <input
            type="text"
            placeholder="Handle (@brand)"
            value={newClient.handle}
            onChange={(e) => setNewClient({ ...newClient, handle: e.target.value })}
            className="rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
          />
          <input
            type="url"
            required
            placeholder="Profile URL (https://...)"
            value={newClient.profile_url}
            onChange={(e) =>
              setNewClient({ ...newClient, profile_url: e.target.value })
            }
            className="rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
          />
          <input
            type="text"
            placeholder="Description"
            value={newClient.description}
            onChange={(e) =>
              setNewClient({ ...newClient, description: e.target.value })
            }
            className="md:col-span-2 rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#C9A44C] px-4 py-2 text-xs font-bold text-[#0B0B0B]"
          >
            + Add Social Profile
          </button>
        </form>

        {editingClient && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
            <form
              onSubmit={handleUpdateClient}
              className="w-full max-w-lg space-y-3 rounded-2xl border border-[#C9A44C]/40 bg-[#171717] p-6"
            >
              <h3 className="font-serif text-2xl font-bold text-[#E8D6A3]">
                Edit Client Profile
              </h3>
              <input
                type="text"
                required
                value={editingClient.name}
                onChange={(e) =>
                  setEditingClient({ ...editingClient, name: e.target.value })
                }
                className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
                placeholder="Name"
              />
              <input
                type="text"
                value={editingClient.handle}
                onChange={(e) =>
                  setEditingClient({ ...editingClient, handle: e.target.value })
                }
                className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
                placeholder="Handle"
              />
              <input
                type="url"
                required
                value={editingClient.profile_url}
                onChange={(e) =>
                  setEditingClient({ ...editingClient, profile_url: e.target.value })
                }
                className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
                placeholder="Profile URL"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={editingClient.logo_url}
                  onChange={(e) =>
                    setEditingClient({ ...editingClient, logo_url: e.target.value })
                  }
                  className="flex-1 rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
                  placeholder="Logo URL"
                />
                <label className="cursor-pointer rounded-xl border border-[#C9A44C]/40 px-3 py-2 text-xs text-[#E8D6A3]">
                  Upload Logo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        handleFileUpload(f, (u) =>
                          setEditingClient({ ...editingClient, logo_url: u })
                        );
                      }
                    }}
                  />
                </label>
              </div>
              <textarea
                rows={3}
                value={editingClient.description}
                onChange={(e) =>
                  setEditingClient({ ...editingClient, description: e.target.value })
                }
                className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F2EA]"
                placeholder="Description"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingClient(null)}
                  className="rounded-full border border-white/20 px-4 py-2 text-xs text-[#F5F2EA]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#C9A44C] px-5 py-2 text-xs font-bold text-[#0B0B0B]"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
