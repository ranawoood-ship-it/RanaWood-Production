import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { sanitizeMultiline } from "@/lib/validation";

const VALID_STATUSES = new Set(["new", "pending", "confirmed", "rejected"]);

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdmin(["SUPER_ADMIN", "EDITOR"]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const bookingId = Number(id);
  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    return NextResponse.json({ error: "Invalid booking ID" }, { status: 400 });
  }

  const body = (await req.json()) as {
    status?: string;
    internal_notes?: string;
  };
  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM bookings WHERE id = ?")
    .get(bookingId) as Record<string, unknown> | undefined;
  if (!existing) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  const nextStatus = body.status
    ? VALID_STATUSES.has(body.status)
      ? body.status
      : null
    : String(existing.status);
  if (!nextStatus) {
    return NextResponse.json({ error: "Invalid status value" }, { status: 400 });
  }

  const nextNotes =
    body.internal_notes !== undefined
      ? sanitizeMultiline(body.internal_notes, 2000)
      : String(existing.internal_notes || "");

  const now = new Date().toISOString();
  db.prepare(
    "UPDATE bookings SET status = ?, internal_notes = ?, updated_at = ? WHERE id = ?"
  ).run(nextStatus, nextNotes, now, bookingId);

  const updated = db.prepare("SELECT * FROM bookings WHERE id = ?").get(bookingId);
  return NextResponse.json({ ok: true, booking: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdmin(["SUPER_ADMIN"]);
  if (!session) {
    return NextResponse.json(
      { error: "Only Super Admin can delete booking records." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const bookingId = Number(id);
  const db = getDb();
  db.prepare("DELETE FROM bookings WHERE id = ?").run(bookingId);
  return NextResponse.json({ ok: true });
}
