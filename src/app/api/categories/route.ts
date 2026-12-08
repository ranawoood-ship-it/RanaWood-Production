import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, listPortfolioCategories } from "@/lib/db";
import type { PortfolioSection } from "@/lib/types";
import { sanitizeText, slugify } from "@/lib/validation";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const section = searchParams.get("section") as PortfolioSection | null;
  return NextResponse.json({
    categories: listPortfolioCategories(section || undefined),
  });
}

export async function POST(req: Request) {
  const session = await requireAdmin(["SUPER_ADMIN", "EDITOR"]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as { section?: string; name?: string };
    const section = sanitizeText(body.section, 40) as PortfolioSection;
    const name = sanitizeText(body.name, 80);
    if (!section || !name) {
      return NextResponse.json(
        { error: "Section and category name are required." },
        { status: 400 }
      );
    }

    const slug = slugify(name);
    const db = getDb();
    const maxOrder = db
      .prepare("SELECT COALESCE(MAX(sort_order), 0) as m FROM portfolio_categories WHERE section = ?")
      .get(section) as { m: number };
    const now = new Date().toISOString();

    const res = db
      .prepare(
        "INSERT INTO portfolio_categories (section, name, slug, sort_order, created_at) VALUES (?, ?, ?, ?, ?)"
      )
      .run(section, name, slug, Number(maxOrder.m) + 1, now);

    const created = db
      .prepare("SELECT * FROM portfolio_categories WHERE id = ?")
      .get(Number(res.lastInsertRowid));
    return NextResponse.json({ ok: true, category: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create category" },
      { status: 400 }
    );
  }
}

export async function DELETE(req: Request) {
  const session = await requireAdmin(["SUPER_ADMIN", "EDITOR"]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "Category id required" }, { status: 400 });
  }

  const db = getDb();
  db.prepare("DELETE FROM portfolio_categories WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
