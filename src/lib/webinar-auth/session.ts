import "server-only";

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";

export const WEBINAR_SESSION_COOKIE = "nw_webinar_session";

export const WEBINAR_SESSION_DURATION = 8 * 60 * 60;

type WebinarSession = {
  version: number;
  issuedAt: number;
  expiresAt: number;
  nonce: string;
};

function getSessionSecret(): Buffer {
  const secret = process.env.WEBINAR_SESSION_SECRET;

  if (!secret || !/^[a-f0-9]{64}$/.test(secret)) {
    throw new Error("Webinar session configuration is invalid.");
  }

  return Buffer.from(secret, "hex");
}

function signPayload(payload: string): Buffer {
  const email = process.env.WEBINAR_ADMIN_EMAIL;
  const passwordHash = process.env.WEBINAR_ADMIN_PASSWORD_HASH;

  if (!email || !passwordHash) {
    throw new Error("Webinar authentication configuration is missing.");
  }

  return createHmac("sha256", getSessionSecret())
    .update(email)
    .update("\0")
    .update(passwordHash)
    .update("\0")
    .update(payload)
    .digest();
}

export function createWebinarSessionToken(): string {
  const now = Math.floor(Date.now() / 1000);

  const session: WebinarSession = {
    version: 1,
    issuedAt: now,
    expiresAt: now + WEBINAR_SESSION_DURATION,
    nonce: randomBytes(16).toString("hex"),
  };

  const payload = Buffer.from(JSON.stringify(session), "utf8").toString(
    "base64url",
  );

  const signature = signPayload(payload).toString("base64url");

  return `${payload}.${signature}`;
}

export function verifyWebinarSessionToken(token: string): boolean {
  try {
    if (!token || token.length > 2048) {
      return false;
    }

    const parts = token.split(".");

    if (parts.length !== 2) {
      return false;
    }

    const [payload, signature] = parts;

    if (
      !/^[A-Za-z0-9_-]+$/.test(payload) ||
      !/^[A-Za-z0-9_-]+$/.test(signature)
    ) {
      return false;
    }

    const expectedSignature = signPayload(payload);

    const suppliedSignature = Buffer.from(signature, "base64url");

    if (expectedSignature.length !== suppliedSignature.length) {
      return false;
    }

    if (!timingSafeEqual(expectedSignature, suppliedSignature)) {
      return false;
    }

    const session = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as WebinarSession;

    const now = Math.floor(Date.now() / 1000);

    if (
      session.version !== 1 ||
      !Number.isSafeInteger(session.issuedAt) ||
      !Number.isSafeInteger(session.expiresAt) ||
      typeof session.nonce !== "string" ||
      !/^[a-f0-9]{32}$/.test(session.nonce) ||
      session.issuedAt > now ||
      session.expiresAt <= now ||
      session.expiresAt - session.issuedAt !== WEBINAR_SESSION_DURATION
    ) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

export function getWebinarSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    maxAge: WEBINAR_SESSION_DURATION,
  };
}

export async function isWebinarAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();

  const token = cookieStore.get(WEBINAR_SESSION_COOKIE)?.value;

  if (!token) {
    return false;
  }

  return verifyWebinarSessionToken(token);
}
