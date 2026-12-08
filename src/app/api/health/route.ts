import { NextResponse } from "next/server";
import { getDashboardStats, getDb } from "@/lib/db";

export async function GET() {
  try {
    getDb();
    const stats = getDashboardStats();
    return NextResponse.json({
      ok: true,
      database: "sqlite",
      timestamp: new Date().toISOString(),
      stats,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "DB error" },
      { status: 500 }
    );
  }
}
