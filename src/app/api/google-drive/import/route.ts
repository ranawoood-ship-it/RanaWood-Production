import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, getGoogleAccessToken } from "@/lib/db";
import type { PortfolioSection } from "@/lib/types";
import { extractGoogleDriveFolderId, sanitizeText } from "@/lib/validation";

export async function POST(req: Request) {
  const session = await requireAdmin(["SUPER_ADMIN", "EDITOR"]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      folderUrl?: string;
      section?: PortfolioSection;
      category?: string;
      limit?: number;
      replaceExisting?: boolean;
    };

    const folderId = extractGoogleDriveFolderId(body.folderUrl || "");
    if (!folderId) {
      return NextResponse.json(
        { error: "Please enter a valid Google Drive folder URL or Folder ID." },
        { status: 400 }
      );
    }

    const section = (body.section || "pre_wedding") as PortfolioSection;
    const category = sanitizeText(body.category || "Imported Gallery", 80);
    const maxItems = Math.min(20, Math.max(1, Number(body.limit || 10)));

    let files: Array<{ id: string; name: string }> = [];
    const oauthToken = getGoogleAccessToken();

    // 1. Try Google Drive REST API v3 if OAuth token or API key exists
    if (oauthToken || process.env.GOOGLE_API_KEY) {
      const q = encodeURIComponent(`'${folderId}' in parents and trashed = false and mimeType contains 'image/'`);
      const apiUrl = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,mimeType)&pageSize=${maxItems}${
        process.env.GOOGLE_API_KEY && !oauthToken ? `&key=${process.env.GOOGLE_API_KEY}` : ""
      }`;
      const apiRes = await fetch(apiUrl, {
        headers: oauthToken ? { Authorization: `Bearer ${oauthToken}` } : undefined,
      });
      if (apiRes.ok) {
        const json = (await apiRes.json()) as { files?: Array<{ id: string; name: string }> };
        files = (json.files || []).slice(0, maxItems);
      }
    }

    // 2. Fallback for public Drive folders without API key: inspect public folder HTML
    if (files.length === 0) {
      const folderPageRes = await fetch(
        `https://drive.google.com/drive/folders/${folderId}`,
        { redirect: "follow" }
      );

      if (folderPageRes.url.includes("accounts.google.com")) {
        return NextResponse.json(
          {
            requiresAuth: true,
            error:
              "This Google Drive folder is private and requires Google authorization. Either set folder sharing to 'Anyone with the link' or connect Google OAuth in Admin Settings.",
          },
          { status: 403 }
        );
      }

      const html = await folderPageRes.text();
      const regex = /data-id="([a-zA-Z0-9_-]{20,})"[\s\S]{0,1200}?aria-label="([^"]+)"/g;
      const seen = new Set<string>();
      let match: RegExpExecArray | null;
      while ((match = regex.exec(html)) !== null && files.length < maxItems) {
        const id = match[1];
        const label = match[2];
        if (!seen.has(id) && /\.(jpg|jpeg|png|webp)/i.test(label)) {
          seen.add(id);
          files.push({ id, name: label.replace(/\s+(Image|Shared).*$/i, "").trim() });
        }
      }
    }

    if (files.length === 0) {
      return NextResponse.json(
        { error: "No accessible images found in this Google Drive folder." },
        { status: 404 }
      );
    }

    const destDir = path.join(process.cwd(), "public", "media", "uploads");
    fs.mkdirSync(destDir, { recursive: true });

    const db = getDb();
    if (body.replaceExisting) {
      db.prepare("DELETE FROM portfolio_items WHERE section = ? AND is_placeholder = 1").run(section);
    }

    const maxOrder = db
      .prepare("SELECT COALESCE(MAX(sort_order), 0) as m FROM portfolio_items WHERE section = ?")
      .get(section) as { m: number };
    let nextOrder = Number(maxOrder.m) + 1;
    const now = new Date().toISOString();

    const imported: Array<{ id: number; title: string; url: string }> = [];
    const insertStmt = db.prepare(`
      INSERT INTO portfolio_items (
        section, category, media_type, title, description, image_url, video_url,
        youtube_id, instagram_url, culture_tag, is_placeholder, source_label,
        sort_order, featured, created_at
      ) VALUES (?, ?, 'photo', ?, ?, ?, '', '', '', '', 0, ?, ?, 0, ?)
    `);

    for (const file of files) {
      let buf: Buffer | null = null;
      if (oauthToken) {
        const dlRes = await fetch(
          `https://www.googleapis.com/drive/v3/files/${file.id}?alt=media`,
          { headers: { Authorization: `Bearer ${oauthToken}` } }
        );
        if (dlRes.ok) buf = Buffer.from(await dlRes.arrayBuffer());
      }
      if (!buf) {
        const dlRes = await fetch(`https://lh3.googleusercontent.com/d/${file.id}=w1920`);
        if (dlRes.ok) buf = Buffer.from(await dlRes.arrayBuffer());
      }
      if (!buf) continue;

      const filename = `drive-${file.id.slice(0, 8)}-${Date.now()}.jpg`;
      fs.writeFileSync(path.join(destDir, filename), buf);
      const localUrl = `/media/uploads/${filename}`;
      const title = file.name.replace(/\.[^.]+$/, "") || "Google Drive Import";

      const res = insertStmt.run(
        section,
        category,
        title,
        `Imported from Google Drive folder (${folderId}).`,
        localUrl,
        "Google Drive Verified Import",
        nextOrder++,
        now
      );
      imported.push({ id: Number(res.lastInsertRowid), title, url: localUrl });
    }

    return NextResponse.json({
      ok: true,
      importedCount: imported.length,
      imported,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Google Drive import failed" },
      { status: 500 }
    );
  }
}
