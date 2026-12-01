import { NextResponse } from "next/server";

import {
  WEBINAR_SESSION_COOKIE,
  getWebinarSessionCookieOptions,
} from "@/lib/webinar-auth/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");

  const expectedOrigin = new URL(request.url).origin;

  if (!origin || origin !== expectedOrigin) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid request origin.",
      },
      {
        status: 403,
        headers: {
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow",
        },
      },
    );
  }

  const response = NextResponse.json(
    {
      success: true,
      message: "Logged out successfully.",
    },
    {
      headers: {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    },
  );

  response.cookies.set(WEBINAR_SESSION_COOKIE, "", {
    ...getWebinarSessionCookieOptions(),
    maxAge: 0,
  });

  return response;
}
