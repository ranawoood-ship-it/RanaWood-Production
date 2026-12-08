import { NextResponse } from "next/server";
import { setAdminSessionCookie, verifyPassword } from "@/lib/auth";
import { findAdminByLogin } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const ip = getClientIp(req.headers);
  const limit = checkRateLimit(`admin-login:${ip}`, 15, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many login attempts. Retry in ${limit.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as { username?: string; password?: string };
    const identifier = (body.username || "").trim();
    const password = body.password || "";

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Username/email and password are required." },
        { status: 400 }
      );
    }

    const user = findAdminByLogin(identifier);
    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json(
        { error: "Invalid credentials." },
        { status: 401 }
      );
    }

    const publicUser = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    };
    await setAdminSessionCookie(publicUser);
    return NextResponse.json({ ok: true, user: publicUser });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
