type AdminUser = {
  email?: string | null;
  user_metadata?: Record<string, unknown> | null;
  app_metadata?: Record<string, unknown> | null;
};

/**
 * Admin access is granted explicitly through ADMIN_EMAILS or an admin role in
 * Supabase metadata. Changing the panel credentials must not leave a hard-coded
 * legacy identity with permanent admin access.
 */
export function isUserAdmin(user: AdminUser | null | undefined): boolean {
  if (!user) return false;

  const email = typeof user.email === "string" ? user.email.toLowerCase().trim() : "";
  const metadataUsername = user.user_metadata?.username;
  const username = typeof metadataUsername === "string" ? metadataUsername.toLowerCase().trim() : "";

  const envAdmins = (process.env.ADMIN_EMAILS || "")
    .toLowerCase()
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  if (envAdmins.includes(email) || (username && envAdmins.includes(username))) {
    return true;
  }

  return user.user_metadata?.role === "admin" || user.app_metadata?.role === "admin";
}
