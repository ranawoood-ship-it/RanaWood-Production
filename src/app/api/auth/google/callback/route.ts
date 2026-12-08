import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { updateSiteSettings } from "@/lib/db";

export async function GET(req: Request) {
  const session = await requireAdmin(["SUPER_ADMIN", "EDITOR"]);
  if (!session) {
    return NextResponse.redirect(new URL("/admin/login?error=unauthorized", req.url));
  }

  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  if (!code) {
    return NextResponse.redirect(new URL("/admin?google=cancelled", req.url));
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri =
    process.env.GOOGLE_REDIRECT_URI ||
    `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/api/auth/google/callback`;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL("/admin?google=not_configured", req.url));
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(new URL("/admin?google=token_failed", req.url));
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    const accessToken = tokenData.access_token || "";
    if (!accessToken) {
      return NextResponse.redirect(new URL("/admin?google=no_token", req.url));
    }

    const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const profile = (await userRes.json()) as {
      name?: string;
      email?: string;
      picture?: string;
    };

    let localAvatarPath = profile.picture || "";
    if (profile.picture) {
      try {
        const imgRes = await fetch(profile.picture);
        if (imgRes.ok) {
          const buf = Buffer.from(await imgRes.arrayBuffer());
          const uploadDir = path.join(process.cwd(), "public", "media", "uploads");
          fs.mkdirSync(uploadDir, { recursive: true });
          const filename = `google-avatar-${Date.now()}.jpg`;
          fs.writeFileSync(path.join(uploadDir, filename), buf);
          localAvatarPath = `/media/uploads/${filename}`;
        }
      } catch {
        // keep remote URL if download fails
      }
    }

    const applyAsLogo = searchParams.get("sync_logo") === "1";
    updateSiteSettings({
      google_oauth_connected: true,
      google_profile_name: profile.name || "",
      google_profile_email: profile.email || "",
      google_profile_avatar: localAvatarPath,
      google_access_token: accessToken,
      ...(applyAsLogo && localAvatarPath ? { logo_url: localAvatarPath } : {}),
    });

    return NextResponse.redirect(new URL("/admin?google=connected", req.url));
  } catch {
    return NextResponse.redirect(new URL("/admin?google=error", req.url));
  }
}
