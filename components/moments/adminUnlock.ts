import { supabase } from "@/lib/supabase";

export type AdminUnlockResult = "unlocked" | "no-session" | "denied" | "error";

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
    if (!session?.access_token) return "no-session";

    const res = await fetch("/api/moments/admin-unlock", {
      method: "POST",
      headers: { Authorization: `Bearer ${session.access_token}` },
    });
    if (res.ok) return "unlocked";
    return res.status === 401 || res.status === 403 ? "denied" : "error";
  } catch {
    return "error";
  }
}
