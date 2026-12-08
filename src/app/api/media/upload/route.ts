import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

const ALLOWED_EXT = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".svg",
  ".ico",
  ".mp4",
  ".webm",
  ".mov",
]);

export async function POST(req: Request) {
  const session = await requireAdmin(["SUPER_ADMIN", "EDITOR"]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") || "uploads").replace(/[^a-z0-9_-]/gi, "");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase() || ".jpg";
    if (!ALLOWED_EXT.has(ext)) {
      return NextResponse.json(
        { error: `Unsupported file type (${ext}).` },
        { status: 400 }
      );
    }

    const maxBytes = 50 * 1024 * 1024;
    if (file.size > maxBytes) {
      return NextResponse.json(
        { error: "File exceeds 50MB limit." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const targetFolder = folder || "uploads";
    const destDir = path.join(process.cwd(), "public", "media", targetFolder);
    fs.mkdirSync(destDir, { recursive: true });

    const safeBase = path
      .basename(file.name, ext)
      .replace(/[^a-z0-9_-]/gi, "-")
      .slice(0, 40);
    const filename = `${safeBase || "media"}-${Date.now()}${ext}`;
    fs.writeFileSync(path.join(destDir, filename), buffer);

    return NextResponse.json(
      {
        ok: true,
        url: `/media/${targetFolder}/${filename}`,
        filename,
        size: file.size,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 500 }
    );
  }
}
