import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { sanitizeMultiline, sanitizeText } from "@/lib/validation";

const VALID_STATUSES = new Set(["pending", "approved", "rejected"]);

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdmin(["SUPER_ADMIN", "EDITOR"]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const feedbackId = Number(id);
  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM feedback WHERE id = ?")
    .get(feedbackId) as Record<string, unknown> | undefined;
  if (!existing) {
    return NextResponse.json({ error: "Feedback not found" }, { status: 404 });
  }

  const body = (await req.json()) as {
    status?: string;
    featured?: boolean;
    customer_name?: string;
    message?: string;
    service_category?: string;
    rating?: number;
  };

  const status =
    body.status && VALID_STATUSES.has(body.status)
      ? body.status
      : String(existing.status);
  const featured =
    body.featured !== undefined ? (body.featured ? 1 : 0) : Number(existing.featured);
  const customerName =
    body.customer_name !== undefined
      ? sanitizeText(body.customer_name, 100)
      : String(existing.customer_name);
  const message =
    body.message !== undefined
      ? sanitizeMultiline(body.message, 1200)
      : String(existing.message);
  const serviceCategory =
    body.service_category !== undefined
      ? sanitizeText(body.service_category, 80)
      : String(existing.service_category);
  const rating =
    body.rating !== undefined && body.rating >= 1 && body.rating <= 5
      ? Math.round(body.rating)
      : Number(existing.rating);

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE feedback SET status = ?, featured = ?, customer_name = ?, message = ?, service_category = ?, rating = ?, updated_at = ?
    WHERE id = ?
  `).run(status, featured, customerName, message, serviceCategory, rating, now, feedbackId);

  const updated = db.prepare("SELECT * FROM feedback WHERE id = ?").get(feedbackId);
  return NextResponse.json({ ok: true, feedback: updated });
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
  db.prepare("DELETE FROM feedback WHERE id = ?").run(Number(id));
  return NextResponse.json({ ok: true });
}
