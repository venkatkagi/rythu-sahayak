import crypto from "crypto";

/**
 * Verifies internal/automation API calls (e.g. admin scripts or future n8n workflows)
 * against process.env.INTERNAL_API_KEY using constant-time comparison.
 */
export function isAuthorizedInternalRequest(request: Request): boolean {
  const configuredKey = process.env.INTERNAL_API_KEY;
  if (!configuredKey) {
    return false;
  }

  const headerKey = request.headers.get("x-api-key");
  const authHeader = request.headers.get("authorization");
  const bearerKey =
    authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : null;

  const providedKey = headerKey ?? bearerKey;
  if (!providedKey) {
    return false;
  }

  const expectedBuf = Buffer.from(configuredKey, "utf8");
  const providedBuf = Buffer.from(providedKey, "utf8");

  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}
