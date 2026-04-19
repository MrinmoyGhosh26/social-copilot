import crypto from "crypto";

/**
 * Generates a high-entropy code verifier (RFC 7636)
 */
export function generateCodeVerifier(): string {
  // Verifier should be between 43 and 128 characters
  return crypto.randomBytes(32).toString("base64url");
}

/**
 * Generates a code challenge from a verifier using S256 (RFC 7636)
 */
export function generateCodeChallenge(verifier: string): string {
  const hash = crypto.createHash("sha256").update(verifier).digest();
  return hash.toString("base64url");
}
