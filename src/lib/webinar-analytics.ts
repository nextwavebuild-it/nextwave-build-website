"use client";

import { sendGAEvent } from "@next/third-parties/google";

import { WEBINAR_INTERESTS } from "@/lib/webinar-validation";

type WebinarInterest = (typeof WEBINAR_INTERESTS)[number];

const WEBINAR_CAMPAIGN = "webinar_dec_2026";

type WebinarEvent =
  | "webinar_form_start"
  | "generate_lead"
  | "webinar_form_error";

function trackWebinarEvent(
  eventName: WebinarEvent,
  parameters: Record<string, string> = {},
) {
  try {
    sendGAEvent("event", eventName, {
      lead_source: "webinar",
      webinar_campaign: WEBINAR_CAMPAIGN,
      ...parameters,
    });
  } catch {
    // Analytics must never interrupt registration.
  }
}

export function trackWebinarFormStart() {
  trackWebinarEvent("webinar_form_start");
}

export function trackWebinarRegistration(interest: WebinarInterest) {
  if (!WEBINAR_INTERESTS.includes(interest)) {
    return;
  }

  trackWebinarEvent("generate_lead", {
    webinar_interest: interest,
  });
}

export function trackWebinarFormError() {
  trackWebinarEvent("webinar_form_error");
}
