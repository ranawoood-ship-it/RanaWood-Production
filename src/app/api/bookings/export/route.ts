import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { listBookings } from "@/lib/db";

export async function GET() {
  const session = await requireAdmin(["SUPER_ADMIN", "EDITOR"]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = listBookings();
  const headers = [
    "Booking ID",
    "Full Name",
    "Mobile",
    "Email",
    "Service Type",
    "Event Date",
    "Event Location",
    "Estimated Budget",
    "Status",
    "Description",
    "Additional Requirements",
    "Internal Notes",
    "Created At",
  ];

  const escapeCsv = (val: string) =>
    `"${(val || "").replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;

  const lines = [
    headers.join(","),
    ...rows.map((b) =>
      [
        b.booking_code,
        b.full_name,
        b.mobile_number,
        b.email,
        b.service_type,
        b.event_date,
        b.event_location,
        b.estimated_budget,
        b.status,
        b.event_description,
        b.additional_requirements,
        b.internal_notes,
        b.created_at,
      ]
        .map(escapeCsv)
        .join(",")
    ),
  ];

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ranawood-bookings-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
