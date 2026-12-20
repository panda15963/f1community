/**
 * Single owner account authorized for Race Control (/admin) and full moderation privileges.
 * Enforced alongside Supabase DB RLS & trigger in `20261220000001_restrict_admin_owner.sql`.
 */
export const OWNER_ADMIN_EMAIL = "seok7521@gmail.com";

export function isOwnerAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === OWNER_ADMIN_EMAIL;
}
