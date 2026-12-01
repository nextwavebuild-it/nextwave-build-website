import { NextResponse } from "next/server";

import { z } from "zod";

import { verifyWebinarCredentials } from "@/lib/webinar-auth/credentials";

import {
  createWebinarSessionToken,
  getWebinarSessionCookieOptions,
  WEBINAR_SESSION_COOKIE,
} from "@/lib/webinar-auth/session";

export const runtime = "nodejs";

const loginSchema = z.object({
  email: z.string().trim().max(254).email(),

  password: z.string().min(1).max(256),
});

function jsonResponse(
  body: {
    success: boolean;
    message: string;
  },
  status: number,
) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

export async function POST(request: Request) {
  try {
    // Reject cross-origin login requests.

    const origin = request.headers.get("origin");

    const expectedOrigin = new URL(request.url).origin;

    if (!origin || origin !== expectedOrigin) {
      return jsonResponse(
        {
          success: false,
          message: "Invalid request origin.",
        },
        403,
      );
    }

    // Validate request content type.

    const contentType = request.headers.get("content-type") ?? "";

    if (contentType.split(";")[0].trim().toLowerCase() !== "application/json") {
      return jsonResponse(
        {
          success: false,
          message: "Unsupported request format.",
        },
        415,
      );
    }

    // Parse submitted credentials.

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return jsonResponse(
        {
          success: false,
          message: "Invalid request data.",
        },
        400,
      );
    }

    const result = loginSchema.safeParse(body);

    if (!result.success) {
      return jsonResponse(
        {
          success: false,
          message: "Invalid email or password.",
        },
        400,
      );
    }

    // Verify credentials.

    const authenticated = await verifyWebinarCredentials(
      result.data.email,
      result.data.password,
    );

    if (!authenticated) {
      return jsonResponse(
        {
          success: false,
          message: "Invalid email or password.",
        },
        401,
      );
    }

    // Create a new signed session.

    const token = createWebinarSessionToken();

    const response = jsonResponse(
      {
        success: true,
        message: "Login successful.",
      },
      200,
    );

    response.cookies.set(
      WEBINAR_SESSION_COOKIE,
      token,
      getWebinarSessionCookieOptions(),
    );

    return response;
  } catch {
    console.error("[Webinar Auth] Login request failed.");

    return jsonResponse(
      {
        success: false,
        message: "Unable to sign in. Please try again.",
      },
      500,
    );
  }
}
