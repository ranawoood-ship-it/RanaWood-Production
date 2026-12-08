import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, listPortfolioItems } from "@/lib/db";
import type { PortfolioSection } from "@/lib/types";
import {
  extractInstagramReelId,
  extractYouTubeId,
  sanitizeMultiline,
  sanitizeText,
} from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const section = searchParams.get("section") as PortfolioSection | null;
  const items = listPortfolioItems(section || undefined);
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const session = await requireAdmin(["SUPER_ADMIN", "EDITOR"]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const section = sanitizeText(body.section, 40) as PortfolioSection;
    const category = sanitizeText(body.category, 80);
    const mediaType = sanitizeText(body.media_type, 30) || "photo";
    const title = sanitizeText(body.title, 160);
    const description = sanitizeMultiline(body.description, 1000);
    let imageUrl = sanitizeText(body.image_url, 500);
    let videoUrl = sanitizeText(body.video_url, 500);
    let youtubeId = sanitizeText(body.youtube_id, 40);
    const instagramUrl = sanitizeText(body.instagram_url, 500);
    const cultureTag = sanitizeText(body.culture_tag, 60);
    const isPlaceholder = body.is_placeholder ? 1 : 0;
    const sourceLabel = sanitizeText(body.source_label, 120) || "Admin Upload";
    const featured = body.featured ? 1 : 0;

    if (!section || !category || !title) {
      return NextResponse.json(
        { error: "Section, category, and title are required." },
        { status: 400 }
      );
    }

    if (mediaType === "youtube") {
      youtubeId = extractYouTubeId(youtubeId || videoUrl);
      if (!youtubeId) {
        return NextResponse.json(
          { error: "Please provide a valid YouTube video URL or 11-char ID." },
          { status: 400 }
        );
      }
      if (!imageUrl) {
        imageUrl = `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;
      }
      videoUrl = `https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0`;
    }

    if (mediaType === "instagram_reel") {
      const reelId = extractInstagramReelId(instagramUrl || videoUrl);
      if (!reelId) {
        return NextResponse.json(
          { error: "Please provide a valid Instagram Reel URL." },
          { status: 400 }
        );
      }
    }

    const db = getDb();
    const maxOrder = db
      .prepare("SELECT COALESCE(MAX(sort_order), 0) as m FROM portfolio_items WHERE section = ?")
      .get(section) as { m: number };
    const now = new Date().toISOString();

    const res = db
      .prepare(`
        INSERT INTO portfolio_items (
          section, category, media_type, title, description, image_url, video_url,
          youtube_id, instagram_url, culture_tag, is_placeholder, source_label,
          sort_order, featured, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        section,
        category,
        mediaType,
        title,
        description,
        imageUrl,
        videoUrl,
        youtubeId,
        instagramUrl,
        cultureTag,
        isPlaceholder,
        sourceLabel,
        Number(maxOrder.m) + 1,
        featured,
        now
      );

    const created = db
      .prepare("SELECT * FROM portfolio_items WHERE id = ?")
      .get(Number(res.lastInsertRowid));
    return NextResponse.json({ ok: true, item: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create item" },
      { status: 400 }
    );
  }
}

// Reorder portfolio items
export async function PATCH(req: Request) {
  const session = await requireAdmin(["SUPER_ADMIN", "EDITOR"]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as { orderedIds?: number[] };
    if (!Array.isArray(body.orderedIds)) {
      return NextResponse.json({ error: "orderedIds array required" }, { status: 400 });
    }
    const db = getDb();
    const stmt = db.prepare("UPDATE portfolio_items SET sort_order = ? WHERE id = ?");
    body.orderedIds.forEach((id, idx) => {
      stmt.run(idx + 1, Number(id));
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to reorder" }, { status: 400 });
  }
}
