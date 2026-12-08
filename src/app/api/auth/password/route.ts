import { NextResponse } from "next/server";
import { hashPassword, requireAdmin, verifyPassword } from "@/lib/auth";
import { findAdminByLogin, getDb } from "@/lib/db";

export async function POST(req: Request) {
  const session = await requireAdmin(["SUPER_ADMIN", "EDITOR"]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      currentPassword?: string;
      newPassword?: string;
    };
    if (!body.currentPassword || !body.newPassword || body.newPassword.length < 8) {
      return NextResponse.json(
        { error: "New password must be at least 8 characters." },
        { status: 400 }
      );
    }

    const user = findAdminByLogin(session.username);
    if (!user || !verifyPassword(body.currentPassword, user.password_hash)) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 403 }
      );
    }

    const db = getDb();
    db.prepare("UPDATE admin_users SET password_hash = ? WHERE id = ?").run(
      hashPassword(body.newPassword),
      user.id
    );
    return NextResponse.json({ ok: true, message: "Password updated securely." });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
