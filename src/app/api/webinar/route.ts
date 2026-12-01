import { NextResponse } from "next/server";

import {
  webinarLeadSchema,
  WEBINAR_CAMPAIGN_DATE,
  WEBINAR_CONSENT_VERSION,
} from "@/lib/webinar-validation";

import { createWebinarServerClient } from "@/lib/webinar-supabase/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    // ==========================================
    // 1. VERIFY REQUEST CONTENT TYPE
    // ==========================================

    const contentType = request.headers.get("content-type") ?? "";

    if (contentType.split(";")[0].trim().toLowerCase() !== "application/json") {
      return NextResponse.json(
        {
          success: false,
          message: "Unsupported request format.",
        },
        { status: 415 },
      );
    }

    // ==========================================
    // 2. PARSE REQUEST BODY
    // ==========================================

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request data.",
        },
        { status: 400 },
      );
    }

    // ==========================================
    // 3. SERVER-SIDE VALIDATION
    // ==========================================

    const validationResult = webinarLeadSchema.safeParse(body);

    if (!validationResult.success) {
      const fieldErrors: Record<string, string> = {};

      for (const issue of validationResult.error.issues) {
        const field = issue.path[0];

        if (typeof field === "string" && !fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      }

      return NextResponse.json(
        {
          success: false,
          message: "Please check your submitted details.",
          errors: fieldErrors,
        },
        { status: 400 },
      );
    }

    // ==========================================
    // 4. PREPARE VALIDATED LEAD
    // ==========================================

    const lead = validationResult.data;

    const supabase = createWebinarServerClient();

    // Generate consent timestamp on the server.
    const consentTimestamp = new Date().toISOString();

    // ==========================================
    // 5. SAVE LEAD AND CONSENT TO SUPABASE
    // ==========================================

    const { error } = await supabase.from("webinar_leads").insert({
      full_name: lead.full_name,
      profession: lead.profession,
      webinar_interest: lead.webinar_interest,
      email: lead.email,
      phone: lead.phone,
      campaign_date: WEBINAR_CAMPAIGN_DATE,

      // Validated customer consent.
      consent_given: lead.consent_given,
      consent_given_at: consentTimestamp,
      consent_version: WEBINAR_CONSENT_VERSION,
    });

    if (error) {
      // Do not log customer information.
      console.error("[Webinar API] Database insertion failed.", {
        code: error.code,
      });

      return NextResponse.json(
        {
          success: false,
          message: "We could not complete your registration. Please try again.",
        },
        { status: 500 },
      );
    }

    // ==========================================
    // 6. SUCCESSFUL REGISTRATION
    // ==========================================

    return NextResponse.json(
      {
        success: true,
        message:
          "Thank you for registering your interest. Our team will contact you with further webinar details.",
      },
      { status: 201 },
    );
  } catch {
    console.error("[Webinar API] Unexpected submission error.");

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again.",
      },
      { status: 500 },
    );
  }
}
