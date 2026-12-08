import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, listSocialClients } from "@/lib/db";
import { sanitizeMultiline, sanitizeText } from "@/lib/validation";

export async function GET() {
  return NextResponse.json({ clients: listSocialClients() });
}

export async function POST(req: Request) {
  const session = await requireAdmin(["SUPER_ADMIN", "EDITOR"]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as Record<string, unknown>;
  const name = sanitizeText(body.name, 100);
  const handle = sanitizeText(body.handle, 80);
  const profileUrl = sanitizeText(body.profile_url, 500);
  const logoUrl = sanitizeText(body.logo_url, 500);
  const platform = sanitizeText(body.platform, 40) || "Instagram";
  const description = sanitizeMultiline(body.description, 800);
  const servicesTags = sanitizeText(body.services_tags, 300);

  if (!name || !profileUrl) {
    return NextResponse.json(
      { error: "Name and profile URL are required." },
      { status: 400 }
    );
  }

  const db = getDb();
  const maxOrder = db
    .prepare("SELECT COALESCE(MAX(sort_order), 0) as m FROM social_clients")
    .get() as { m: number };
  const now = new Date().toISOString();

  const res = db
    .prepare(`
      INSERT INTO social_clients (name, handle, profile_url, logo_url, platform, description, services_tags, sort_order, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(name, handle, profileUrl, logoUrl, platform, description, servicesTags, Number(maxOrder.m) + 1, now);

  const created = db
    .prepare("SELECT * FROM social_clients WHERE id = ?")
    .get(Number(res.lastInsertRowid));
  return NextResponse.json({ ok: true, client: created }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await requireAdmin(["SUPER_ADMIN", "EDITOR"]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as Record<string, unknown>;
  const id = Number(body.id);
  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM social_clients WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;
  if (!existing) {
    return NextResponse.json({ error: "Client not found" }, { status: 404 });
  }

  db.prepare(`
    UPDATE social_clients SET
      name = ?, handle = ?, profile_url = ?, logo_url = ?, description = ?, services_tags = ?
    WHERE id = ?
  `).run(
    body.name !== undefined ? sanitizeText(body.name, 100) : String(existing.name),
    body.handle !== undefined ? sanitizeText(body.handle, 80) : String(existing.handle),
    body.profile_url !== undefined
      ? sanitizeText(body.profile_url, 500)
      : String(existing.profile_url),
    body.logo_url !== undefined ? sanitizeText(body.logo_url, 500) : String(existing.logo_url),
    body.description !== undefined
      ? sanitizeMultiline(body.description, 800)
      : String(existing.description),
    body.services_tags !== undefined
      ? sanitizeText(body.services_tags, 300)
      : String(existing.services_tags),
    id
  );

  const updated = db.prepare("SELECT * FROM social_clients WHERE id = ?").get(id);
  return NextResponse.json({ ok: true, client: updated });
}

export async function DELETE(req: Request) {
  const session = await requireAdmin(["SUPER_ADMIN", "EDITOR"]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  const db = getDb();
  db.prepare("DELETE FROM social_clients WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
