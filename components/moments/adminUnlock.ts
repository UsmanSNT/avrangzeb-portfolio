import { supabase } from "@/lib/supabase";

export type AdminUnlockDenyReason = "not_admin" | "not_configured" | "email_unconfirmed" | "not_listed";

export type AdminUnlockResult =
  | { status: "unlocked" }
  | { status: "no-session" }
  | { status: "denied"; reason: AdminUnlockDenyReason; email: string | null }
  | { status: "error" };

const DENY_REASONS: readonly AdminUnlockDenyReason[] = ["not_admin", "not_configured", "email_unconfirmed", "not_listed"];

/**
 * Asks the server to open /moments for the signed-in site admin. The server
 * decides everything (role + MOMENTS_ADMIN_EMAILS allowlist); this only
 * forwards the current Supabase access token as a Bearer header.
 */
export async function requestAdminUnlock(): Promise<AdminUnlockResult> {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.access_token) return { status: "no-session" };

    const res = await fetch("/api/moments/admin-unlock", {
      method: "POST",
      headers: { Authorization: `Bearer ${session.access_token}` },
    });
    if (res.ok) return { status: "unlocked" };
    if (res.status !== 401 && res.status !== 403) return { status: "error" };

    const body = await res.json().catch(() => null);
    const reason = DENY_REASONS.includes(body?.reason) ? (body.reason as AdminUnlockDenyReason) : "not_admin";
    const email = typeof body?.email === "string" ? body.email : null;
    return { status: "denied", reason, email };
  } catch {
    return { status: "error" };
  }
}

/** Human-readable (Uzbek) explanation of why the admin shortcut was refused. */
export function describeAdminUnlockDenial(reason: AdminUnlockDenyReason, email: string | null): string {
  switch (reason) {
    case "not_configured":
      return "MOMENTS_ADMIN_EMAILS bu deploy'da topilmadi. Vercel'da kalitni shu muhitga (Production/Preview) qo'shib, qayta deploy qiling.";
    case "email_unconfirmed":
      return `Hisobingiz emaili (${email ?? "noma'lum"}) tasdiqlanmagan.`;
    case "not_listed":
      return `Hisobingiz emaili: ${email ?? "noma'lum"}. U MOMENTS_ADMIN_EMAILS ro'yxatida yo'q.`;
    default:
      return "Ruxsat yo'q: admin sessiyasi topilmadi. Chiqib, qaytadan kiring.";
  }
}
