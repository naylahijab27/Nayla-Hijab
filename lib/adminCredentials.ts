import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const PASSWORD_PREFIX = "scrypt";
const KEY_LENGTH = 64;

export function hashAdminPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(password, salt, KEY_LENGTH).toString("hex");
  return `${PASSWORD_PREFIX}$${salt}$${derivedKey}`;
}

export function verifyAdminPassword(
  password: string,
  storedPassword: string | null | undefined,
): boolean {
  if (!storedPassword) return false;

  if (storedPassword.startsWith(`${PASSWORD_PREFIX}$`)) {
    const [prefix, salt, hash, ...extra] = storedPassword.split("$");
    if (prefix !== PASSWORD_PREFIX || !salt || !hash || extra.length > 0) {
      return false;
    }

    const expected = Buffer.from(hash, "hex");
    if (expected.length !== KEY_LENGTH) return false;

    const actual = scryptSync(password, salt, KEY_LENGTH);
    return timingSafeEqual(actual, expected);
  }

  // Legacy rows stored plaintext. They are upgraded to a hash after a valid login.
  const actual = Buffer.from(password);
  const expected = Buffer.from(storedPassword);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function isLegacyAdminPassword(
  storedPassword: string | null | undefined,
): boolean {
  return Boolean(storedPassword && !storedPassword.startsWith(`${PASSWORD_PREFIX}$`));
}
