import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const ADMIN_COOKIE_NAME = "rythu_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

function getAdminSecret(): string | null {
  const key = process.env.ADMIN_ACCESS_KEY?.trim();
  return key && key.length > 0 ? key : null;
}

function signPayload(payloadB64: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(payloadB64)
    .digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a, "utf8");
  const bBuf = Buffer.from(b, "utf8");
  if (aBuf.length !== bBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(aBuf, bBuf);
}

export function verifyAdminAccessKey(providedKey: string): boolean {
  const secret = getAdminSecret();
  if (!secret || !providedKey) {
    return false;
  }
  return safeEqual(providedKey.trim(), secret);
}

export function createSignedAdminToken(): string | null {
  const secret = getAdminSecret();
  if (!secret) {
    return null;
  }
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = JSON.stringify({ role: "admin", exp });
  const payloadB64 = Buffer.from(payload, "utf8").toString("base64url");
  const sig = signPayload(payloadB64, secret);
  return `${payloadB64}.${sig}`;
}

export function verifySignedAdminToken(token: string | undefined): boolean {
  const secret = getAdminSecret();
  if (!secret || !token) {
    return false;
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return false;
  }

  const [payloadB64, providedSig] = parts;
  if (!payloadB64 || !providedSig) {
    return false;
  }

  const expectedSig = signPayload(payloadB64, secret);
  if (!safeEqual(providedSig, expectedSig)) {
    return false;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as { role?: string; exp?: number };

    if (decoded.role !== "admin" || typeof decoded.exp !== "number") {
      return false;
    }

    const now = Math.floor(Date.now() / 1000);
    return decoded.exp > now;
  } catch {
    return false;
  }
}

export async function isServerAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySignedAdminToken(token);
}

export async function requireAdminApiAuth(): Promise<NextResponse | null> {
  const authenticated = await isServerAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { success: false, message: "Admin authentication required." },
      { status: 401 }
    );
  }
  return null;
}

export function getAdminCookieOptions(maxAge = SESSION_TTL_SECONDS) {
  return {
    name: ADMIN_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
