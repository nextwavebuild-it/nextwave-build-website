import { z } from "zod";
import { parsePhoneNumberFromString } from "libphonenumber-js";

// ==========================================
// WEBINAR CONFIGURATION
// ==========================================

export const WEBINAR_INTERESTS = ["AI", "E-Commerce", "Dropshipping"] as const;

export const WEBINAR_CAMPAIGN_DATE = "2026-12-07";

// ==========================================
// CONSENT CONFIGURATION
// ==========================================

export const WEBINAR_CONSENT_VERSION = "webinar-contact-v1";

export const WEBINAR_CONSENT_TEXT =
  "I have read the Privacy Policy and consent to being contacted by NextWave Build regarding this webinar.";

export const WEBINAR_PRIVACY_POLICY_URL =
  "https://nextwavebuild.com/documents/privacy-policy.pdf";

export const WEBINAR_TERMS_URL =
  "https://nextwavebuild.com/documents/terms-and-conditions.pdf";

// ==========================================
// REGISTRATION VALIDATION SCHEMA
// ==========================================

export const webinarLeadSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(120, "Full name is too long."),

  profession: z
    .string()
    .trim()
    .min(1, "Please enter your profession.")
    .max(120, "Profession is too long."),

  webinar_interest: z.enum(WEBINAR_INTERESTS, {
    error: "Please select your webinar interest.",
  }),

  email: z
    .string()
    .trim()
    .min(1, "Please enter your email address.")
    .max(254, "Email address is too long.")
    .email("Please enter a valid email address.")
    .transform((value) => value.toLowerCase()),

  phone: z
    .string()
    .trim()
    .min(1, "Please enter your phone number.")
    .max(32, "Phone number is too long.")
    .transform((value, ctx) => {
      const phone = parsePhoneNumberFromString(value, {
        defaultCountry: "AE",
        extract: false,
      });

      if (!phone || !phone.isValid() || phone.ext) {
        ctx.addIssue({
          code: "custom",
          message: "Please enter a valid phone number.",
        });

        return z.NEVER;
      }

      return phone.number;
    }),

  // Mandatory webinar registration consent.
  consent_given: z.literal(true, {
    error: "Please provide your consent before registering.",
  }),
});

// ==========================================
// TYPES
// ==========================================

export type WebinarLeadInput = z.input<typeof webinarLeadSchema>;

export type WebinarLead = z.output<typeof webinarLeadSchema>;

export type WebinarFormValues = {
  full_name: string;
  profession: string;
  webinar_interest: string;
  email: string;
  phone: string;
  consent_given: boolean;
};

export type WebinarFormErrors = Partial<
  Record<keyof WebinarFormValues, string>
>;
