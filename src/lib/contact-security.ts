import "server-only";

import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { createClient } from "@supabase/supabase-js";

// ==========================================
// CONTACT FORM SECURITY CONFIGURATION
// ==========================================

const MAX_REQUEST_SIZE = 32 * 1024;

type RateLimitResult = {
  allowed: boolean;
  reason: "allowed" | "ip_limit" | "email_limit";
  retry_after: number;
};

// ==========================================
// CUSTOM SECURITY ERROR
// ==========================================

export class ContactSecurityError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly retryAfter?: number,
  ) {
    super(message);
    this.name = "ContactSecurityError";
  }
}

// ==========================================
// SUPABASE SERVER CLIENT
// ==========================================

function getSecurityClient() {
  const url = process.env.NEXT_PUBLIC_BLOG_SUPABASE_URL;
  const key = process.env.CONTACT_SUPABASE_SECRET_KEY;

  if (!url || !key) {
    throw new ContactSecurityError(
      503,
      "Contact service is temporarily unavailable.",
    );
  }

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
}

// ==========================================
// ALLOWED ORIGIN VALIDATION
// ==========================================

export function validateContactOrigin(request: Request): void {
  const allowedOrigins = (process.env.CONTACT_ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
    .filter(
      (origin) =>
        process.env.NODE_ENV === "development" || origin.startsWith("https://"),
    );

  if (allowedOrigins.length === 0) {
    throw new ContactSecurityError(
      503,
      "Contact service is temporarily unavailable.",
    );
  }

  const origin = request.headers.get("origin");

  if (!origin || !allowedOrigins.includes(origin)) {
    throw new ContactSecurityError(403, "Request origin is not allowed.");
  }
}

// ==========================================
// CONTENT TYPE VALIDATION
// ==========================================

export function validateContactContentType(request: Request): void {
  const contentType = request.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();

  if (contentType !== "application/json") {
    throw new ContactSecurityError(415, "Unsupported request format.");
  }
}

// ==========================================
// REQUEST SIZE AND JSON VALIDATION
// ==========================================

export async function readContactBody(request: Request): Promise<unknown> {
  const contentLength = request.headers.get("content-length");

  if (contentLength !== null) {
    const length = Number(contentLength);

    if (!Number.isSafeInteger(length) || length < 0) {
      throw new ContactSecurityError(400, "Invalid request size.");
    }

    if (length > MAX_REQUEST_SIZE) {
      throw new ContactSecurityError(413, "Request is too large.");
    }
  }

  if (!request.body) {
    throw new ContactSecurityError(400, "Request body is missing.");
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];

  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      totalBytes += value.byteLength;

      if (totalBytes > MAX_REQUEST_SIZE) {
        await reader.cancel().catch(() => undefined);

        throw new ContactSecurityError(413, "Request is too large.");
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  try {
    const body = Buffer.concat(chunks);

    const decoded = new TextDecoder("utf-8", {
      fatal: true,
    }).decode(body);

    return JSON.parse(decoded);
  } catch {
    throw new ContactSecurityError(400, "Invalid request data.");
  }
}

// ==========================================
// CLIENT IP ADDRESS
// ==========================================

function getClientIp(request: Request): string {
  // Use a fixed identifier for local testing.
  if (process.env.NODE_ENV === "development") {
    return "127.0.0.1";
  }

  // Only trust the production hosting environment.
  if (process.env.VERCEL !== "1") {
    throw new ContactSecurityError(
      503,
      "Contact service is temporarily unavailable.",
    );
  }

  const ip = request.headers.get("x-vercel-forwarded-for")?.trim();

  if (!ip || isIP(ip) === 0) {
    throw new ContactSecurityError(
      503,
      "Contact service is temporarily unavailable.",
    );
  }

  return ip.toLowerCase();
}

// ==========================================
// HASH SENSITIVE IDENTIFIERS
// ==========================================

function hashIdentifier(scope: "ip" | "email", identifier: string): string {
  const secret = process.env.CONTACT_RATE_LIMIT_SECRET;

  if (!secret || !/^[a-f0-9]{64}$/i.test(secret)) {
    throw new ContactSecurityError(
      503,
      "Contact service is temporarily unavailable.",
    );
  }

  return createHmac("sha256", Buffer.from(secret, "hex"))
    .update(`${scope}:${identifier}`)
    .digest("hex");
}

// ==========================================
// RATE-LIMIT RESPONSE VALIDATION
// ==========================================

function isRateLimitResult(value: unknown): value is RateLimitResult {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const result = value as Record<string, unknown>;

  const validReason = ["allowed", "ip_limit", "email_limit"].includes(
    String(result.reason),
  );

  return (
    typeof result.allowed === "boolean" &&
    validReason &&
    typeof result.retry_after === "number" &&
    Number.isSafeInteger(result.retry_after) &&
    result.retry_after >= 0 &&
    result.retry_after <= 3600 &&
    (result.allowed
      ? result.reason === "allowed" && result.retry_after === 0
      : result.reason !== "allowed" && result.retry_after > 0)
  );
}

// ==========================================
// PERSISTENT DATABASE RATE LIMITING
// ==========================================

export async function enforceContactRateLimit(
  request: Request,
  email: string,
): Promise<void> {
  const ip = getClientIp(request);

  const ipHash = hashIdentifier("ip", ip);

  const emailHash = hashIdentifier("email", email.trim().toLowerCase());

  const supabase = getSecurityClient();

  const { data, error } = await supabase.rpc("check_contact_rate_limit", {
    p_ip_hash: ipHash,
    p_email_hash: emailHash,
  });

  // Fail closed if database verification fails.
  if (error || !isRateLimitResult(data)) {
    console.error(
      "[contact-security] Rate-limit verification failed.",
      error?.code ?? "INVALID_RESPONSE",
    );

    throw new ContactSecurityError(
      503,
      "Contact service is temporarily unavailable. Please try again later.",
    );
  }

  if (!data.allowed) {
    throw new ContactSecurityError(
      429,
      "Too many enquiries. Please try again later.",
      data.retry_after,
    );
  }
}
