import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createBooking, listBookings } from "@/lib/db";
import { sendBookingEmails } from "@/lib/email";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { validateBookingPayload } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const session = await requireAdmin(["SUPER_ADMIN", "EDITOR"]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || "";
  const service = searchParams.get("service") || "";
  const bookings = listBookings(search, service);
  return NextResponse.json({ bookings });
}

export async function POST(req: Request) {
  const ip = getClientIp(req.headers);
  const limit = checkRateLimit(`booking:${ip}`, 8, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many booking requests from this network. Please wait ${limit.retryAfterSec}s or contact us via WhatsApp.`,
      },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const validated = validateBookingPayload(body);
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }

    const booking = createBooking({
      ...validated.data,
      ip_address: ip,
    });

    const emailResults = await sendBookingEmails(booking);

    return NextResponse.json(
      {
        ok: true,
        booking,
        emails: emailResults,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unable to process booking" },
      { status: 500 }
    );
  }
}
