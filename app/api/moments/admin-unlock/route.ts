import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { requireAdmin } from "@/lib/api-auth";
import {
  MOMENTS_COOKIE_NAME,
  createSessionToken,
  getSessionCookieOptions,
  isMomentsAdminAllowlistConfigured,
  isMomentsAdminEmail,
} from "@/lib/moments-auth";

type DenyReason = "not_admin" | "not_configured" | "email_unconfirmed" | "not_listed";

function deny(reason: DenyReason, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ success: false, error: "Ruxsat yo'q", reason, ...extra }, { status: 403 });
}

// POST - opens /moments as owner for a signed-in site admin, without the
// password. Three server-side checks, all required:
//   1. A Supabase access token sent explicitly as a Bearer header (the
//      cookie fallback in lib/api-auth is not accepted here), verified by
//      Supabase itself via auth.getUser().
//   2. The account holds the admin or super_admin role.
//   3. The account's confirmed email is listed in MOMENTS_ADMIN_EMAILS.
// Callers who fail check 1 or 2 learn nothing beyond "not_admin". Only a
// verified admin is told which later check failed, plus their *own*
// account email, so the owner can see what to put in MOMENTS_ADMIN_EMAILS.
// Everyone who fails still faces the password gate exactly as before.
export async function POST(request: Request) {
  try {
    if (!request.headers.get("authorization")?.startsWith("Bearer ")) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const auth = await requireAdmin(request);
    if ("error" in auth) return deny("not_admin");

    const { user } = auth;
    if (!isMomentsAdminAllowlistConfigured()) return deny("not_configured");
    if (!user.email_confirmed_at) return deny("email_unconfirmed", { email: user.email ?? null });
    if (!isMomentsAdminEmail(user.email)) return deny("not_listed", { email: user.email ?? null });

    const cookieStore = await cookies();
    cookieStore.set(MOMENTS_COOKIE_NAME, createSessionToken("owner"), getSessionCookieOptions("owner"));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("moments/admin-unlock error:", error);
    return NextResponse.json({ success: false, error: "Xatolik yuz berdi" }, { status: 500 });
  }
}
