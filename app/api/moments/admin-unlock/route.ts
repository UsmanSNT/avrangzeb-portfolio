import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { requireAdmin } from "@/lib/api-auth";
import {
  MOMENTS_COOKIE_NAME,
  createSessionToken,
  getSessionCookieOptions,
  isMomentsAdminEmail,
} from "@/lib/moments-auth";

// POST - opens /moments as owner for a signed-in site admin, without the
// password. Three server-side checks, all required:
//   1. A Supabase access token sent explicitly as a Bearer header (the
//      cookie fallback in lib/api-auth is not accepted here), verified by
//      Supabase itself via auth.getUser().
//   2. The account holds the admin or super_admin role.
//   3. The account's confirmed email is listed in MOMENTS_ADMIN_EMAILS.
// Anyone failing a check gets the same generic 403 and still faces the
// password gate exactly as before.
export async function POST(request: Request) {
  try {
    if (!request.headers.get("authorization")?.startsWith("Bearer ")) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const auth = await requireAdmin(request);
    if ("error" in auth) {
      return NextResponse.json({ success: false, error: "Ruxsat yo'q" }, { status: 403 });
    }

    const { user } = auth;
    if (!user.email_confirmed_at || !isMomentsAdminEmail(user.email)) {
      return NextResponse.json({ success: false, error: "Ruxsat yo'q" }, { status: 403 });
    }

    const cookieStore = await cookies();
    cookieStore.set(MOMENTS_COOKIE_NAME, createSessionToken("owner"), getSessionCookieOptions("owner"));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("moments/admin-unlock error:", error);
    return NextResponse.json({ success: false, error: "Xatolik yuz berdi" }, { status: 500 });
  }
}
