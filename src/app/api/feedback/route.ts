import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb, listFeedback } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { validateFeedbackPayload } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const scope = searchParams.get("scope");
  if (scope === "all") {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ feedback: listFeedback(false) });
  }
  return NextResponse.json({ feedback: listFeedback(true) });
}

export async function POST(req: Request) {
  const ip = getClientIp(req.headers);
  const limit = checkRateLimit(`feedback:${ip}`, 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many submissions. Please retry in ${limit.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const validated = validateFeedbackPayload(body);
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }

    const db = getDb();
    const now = new Date().toISOString();
    const res = db
      .prepare(`
        INSERT INTO feedback (customer_name, rating, service_category, message, status, featured, created_at, updated_at)
        VALUES (?, ?, ?, ?, 'pending', 0, ?, ?)
      `)
      .run(
        validated.data.customer_name,
        validated.data.rating,
        validated.data.service_category,
        validated.data.message,
        now,
        now
      );

    return NextResponse.json(
      {
        ok: true,
        id: Number(res.lastInsertRowid),
        message:
          "Thank you! Your feedback has been submitted and will appear publicly once approved by our team.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
