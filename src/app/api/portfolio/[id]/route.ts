import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { extractYouTubeId, sanitizeMultiline, sanitizeText } from "@/lib/validation";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdmin(["SUPER_ADMIN", "EDITOR"]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const itemId = Number(id);
  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM portfolio_items WHERE id = ?")
    .get(itemId) as Record<string, unknown> | undefined;
  if (!existing) {
    return NextResponse.json({ error: "Item not found" }, { status: 404 });
  }

  const body = (await req.json()) as Record<string, unknown>;
  const title =
    body.title !== undefined ? sanitizeText(body.title, 160) : String(existing.title);
  const description =
    body.description !== undefined
      ? sanitizeMultiline(body.description, 1000)
      : String(existing.description);
  const category =
    body.category !== undefined
      ? sanitizeText(body.category, 80)
      : String(existing.category);
  const imageUrl =
    body.image_url !== undefined
      ? sanitizeText(body.image_url, 500)
      : String(existing.image_url);
  const videoUrl =
    body.video_url !== undefined
      ? sanitizeText(body.video_url, 500)
      : String(existing.video_url);
  const youtubeId =
    body.youtube_id !== undefined
      ? extractYouTubeId(String(body.youtube_id))
      : String(existing.youtube_id);
  const instagramUrl =
    body.instagram_url !== undefined
      ? sanitizeText(body.instagram_url, 500)
      : String(existing.instagram_url);
  const cultureTag =
    body.culture_tag !== undefined
      ? sanitizeText(body.culture_tag, 60)
      : String(existing.culture_tag);
  const isPlaceholder =
    body.is_placeholder !== undefined
      ? body.is_placeholder
        ? 1
        : 0
      : Number(existing.is_placeholder);
  const sourceLabel =
    body.source_label !== undefined
      ? sanitizeText(body.source_label, 120)
      : String(existing.source_label);
  const featured =
    body.featured !== undefined ? (body.featured ? 1 : 0) : Number(existing.featured);

  db.prepare(`
    UPDATE portfolio_items SET
      title = ?, description = ?, category = ?, image_url = ?, video_url = ?,
      youtube_id = ?, instagram_url = ?, culture_tag = ?, is_placeholder = ?,
      source_label = ?, featured = ?
    WHERE id = ?
  `).run(
    title,
    description,
    category,
    imageUrl,
    videoUrl,
    youtubeId,
    instagramUrl,
    cultureTag,
    isPlaceholder,
    sourceLabel,
    featured,
    itemId
  );

  const updated = db.prepare("SELECT * FROM portfolio_items WHERE id = ?").get(itemId);
  return NextResponse.json({ ok: true, item: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdmin(["SUPER_ADMIN", "EDITOR"]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const db = getDb();
  db.prepare("DELETE FROM portfolio_items WHERE id = ?").run(Number(id));
  return NextResponse.json({ ok: true });
}
