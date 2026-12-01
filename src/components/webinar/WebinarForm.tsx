"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";

import {
  UserRound,
  BriefcaseBusiness,
  BookOpen,
  Mail,
  Phone,
  ChevronDown,
  ArrowRight,
  ShieldCheck,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  webinarLeadSchema,
  WEBINAR_INTERESTS,
  WEBINAR_CONSENT_TEXT,
  WEBINAR_PRIVACY_POLICY_URL,
  WEBINAR_TERMS_URL,
} from "@/lib/webinar-validation";

import type {
  WebinarFormValues,
  WebinarFormErrors,
} from "@/lib/webinar-validation";

import styles from "@/app/webinar/webinar.module.css";

import {
  trackWebinarFormStart,
  trackWebinarRegistration,
  trackWebinarFormError,
} from "@/lib/webinar-analytics";

// Enable live webinar registration submissions.
const SUBMISSION_API_READY = true;

const INITIAL_VALUES: WebinarFormValues = {
  full_name: "",
  profession: "",
  webinar_interest: "",
  email: "",
  phone: "",
  consent_given: false,
};

export default function WebinarForm() {
  const [values, setValues] = useState<WebinarFormValues>(INITIAL_VALUES);

  const [errors, setErrors] = useState<WebinarFormErrors>({});

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isSuccessful, setIsSuccessful] = useState(false);

  const [submitError, setSubmitError] = useState("");

  const submittingRef = useRef(false);

  const formStartedRef = useRef(false);

  function updateField<K extends keyof WebinarFormValues>(
    field: K,
    value: WebinarFormValues[K],
  ) {
    if (!formStartedRef.current && typeof value === "string" && value.trim()) {
      formStartedRef.current = true;
      trackWebinarFormStart();
    }

    setValues((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));

    setSubmitError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submittingRef.current || isSuccessful) {
      return;
    }

    setSubmitError("");
    setErrors({});

    // Validate all customer-facing fields.
    const result = webinarLeadSchema.safeParse(values);

    if (!result.success) {
      const fieldErrors: WebinarFormErrors = {};

      for (const issue of result.error.issues) {
        const field = issue.path[0] as keyof WebinarFormValues;

        if (field in INITIAL_VALUES && !fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      }

      setErrors(fieldErrors);

      // Focus the first invalid field.
      const firstInvalidField = Object.keys(fieldErrors)[0];

      if (firstInvalidField) {
        const field = event.currentTarget.elements.namedItem(firstInvalidField);

        if (field instanceof HTMLElement) {
          field.focus();
        }
      }

      return;
    }

    // Temporary development safeguard.
    // No customer data is submitted before Phase 5.
    if (!SUBMISSION_API_READY) {
      setSubmitError(
        "Validation successful. Registration submission is not connected yet.",
      );

      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/webinar", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(result.data),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || data?.success !== true) {
        throw new Error("Submission failed.");
      }

      // Registration successfully stored in Supabase.
      trackWebinarRegistration(result.data.webinar_interest);

      setIsSuccessful(true);
      setValues(INITIAL_VALUES);
      setErrors({});
    } catch {
      trackWebinarFormError();

      setSubmitError(
        "We could not complete your registration. Please try again.",
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  function renderError(field: keyof WebinarFormValues) {
    if (!errors[field]) {
      return null;
    }

    return (
      <p id={`${field}-error`} className={styles.fieldError} role="alert">
        <AlertCircle size={13} aria-hidden="true" />

        {errors[field]}
      </p>
    );
  }

  return (
    <section
      className={styles.formSection}
      aria-labelledby="registration-heading"
    >
      <div className={styles.formCard}>
        {/* Registration success interface */}

        {isSuccessful ? (
          <div className={styles.successState} role="status" aria-live="polite">
            <div className={styles.successIcon}>
              <CheckCircle2 size={48} strokeWidth={1.6} aria-hidden="true" />
            </div>

            <span className={styles.successEyebrow}>
              REGISTRATION SUCCESSFUL
            </span>

            <h2 id="registration-heading">You&apos;re on the list!</h2>

            <p>
              Thank you for registering your interest in the NextWave Build
              webinar. Our team will contact you with further details.
            </p>

            {/* <div className={styles.successEvent}>
              <CalendarDays size={27} aria-hidden="true" />

              <div>
                <span>WEBINAR DATE</span>
                <strong>07 December 2026</strong>
              </div>
            </div> */}

            <Link href="/" className={styles.submitButton}>
              BACK TO HOMEPAGE
              <ArrowRight size={21} aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <>
            {/* Form heading */}

            <div className={styles.formHeader}>
              <div className={styles.formEyebrow}>
                <span className={styles.statusDot} />
                YOUR NEXT MOVE STARTS HERE
              </div>

              <h2 id="registration-heading">Register your interest</h2>

              <p>
                Fill in your details and our team will contact you with further
                webinar information.
              </p>
            </div>

            {/* Registration form */}

            <form
              className={styles.formFields}
              onSubmit={handleSubmit}
              noValidate
              aria-busy={isSubmitting}
            >
              {/* Full Name */}

              <div className={styles.field}>
                <label htmlFor="full-name">
                  Full Name <span>*</span>
                </label>

                <div
                  className={`${styles.inputWrapper} ${
                    errors.full_name ? styles.inputError : ""
                  }`}
                >
                  <UserRound size={19} aria-hidden="true" />

                  <input
                    id="full-name"
                    name="full_name"
                    type="text"
                    placeholder="Enter your full name"
                    autoComplete="name"
                    maxLength={120}
                    value={values.full_name}
                    onChange={(event) =>
                      updateField("full_name", event.target.value)
                    }
                    aria-invalid={!!errors.full_name}
                    aria-describedby={
                      errors.full_name ? "full_name-error" : undefined
                    }
                    disabled={isSubmitting}
                    required
                  />
                </div>

                {renderError("full_name")}
              </div>

              {/* Profession */}

              <div className={styles.field}>
                <label htmlFor="profession">
                  Profession <span>*</span>
                </label>

                <div
                  className={`${styles.inputWrapper} ${
                    errors.profession ? styles.inputError : ""
                  }`}
                >
                  <BriefcaseBusiness size={19} aria-hidden="true" />

                  <input
                    id="profession"
                    name="profession"
                    type="text"
                    placeholder="Enter your profession"
                    autoComplete="organization-title"
                    maxLength={120}
                    value={values.profession}
                    onChange={(event) =>
                      updateField("profession", event.target.value)
                    }
                    aria-invalid={!!errors.profession}
                    aria-describedby={
                      errors.profession ? "profession-error" : undefined
                    }
                    disabled={isSubmitting}
                    required
                  />
                </div>

                {renderError("profession")}
              </div>

              {/* Webinar Interest */}

              <div className={styles.field}>
                <label htmlFor="webinar-interest">
                  Webinar Interest <span>*</span>
                </label>

                <div
                  className={`${styles.inputWrapper} ${
                    errors.webinar_interest ? styles.inputError : ""
                  }`}
                >
                  <BookOpen size={19} aria-hidden="true" />

                  <select
                    id="webinar-interest"
                    name="webinar_interest"
                    value={values.webinar_interest}
                    onChange={(event) =>
                      updateField("webinar_interest", event.target.value)
                    }
                    aria-invalid={!!errors.webinar_interest}
                    aria-describedby={
                      errors.webinar_interest
                        ? "webinar_interest-error"
                        : undefined
                    }
                    disabled={isSubmitting}
                    required
                  >
                    <option value="" disabled>
                      Select your interest
                    </option>

                    {WEBINAR_INTERESTS.map((interest) => (
                      <option key={interest} value={interest}>
                        {interest}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={18}
                    className={styles.selectChevron}
                    aria-hidden="true"
                  />
                </div>

                {renderError("webinar_interest")}
              </div>

              {/* Email Address */}

              <div className={styles.field}>
                <label htmlFor="email">
                  Email Address <span>*</span>
                </label>

                <div
                  className={`${styles.inputWrapper} ${
                    errors.email ? styles.inputError : ""
                  }`}
                >
                  <Mail size={19} aria-hidden="true" />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="Enter your email address"
                    autoComplete="email"
                    maxLength={254}
                    value={values.email}
                    onChange={(event) =>
                      updateField("email", event.target.value)
                    }
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    disabled={isSubmitting}
                    required
                  />
                </div>

                {renderError("email")}
              </div>

              {/* Phone Number */}

              <div className={styles.field}>
                <label htmlFor="phone">
                  Phone Number <span>*</span>
                </label>

                <div
                  className={`${styles.inputWrapper} ${
                    errors.phone ? styles.inputError : ""
                  }`}
                >
                  <Phone size={19} aria-hidden="true" />

                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    placeholder="+971 XX XXX XXXX"
                    autoComplete="tel"
                    maxLength={32}
                    value={values.phone}
                    onChange={(event) =>
                      updateField("phone", event.target.value)
                    }
                    aria-invalid={!!errors.phone}
                    aria-describedby={errors.phone ? "phone-error" : undefined}
                    disabled={isSubmitting}
                    required
                  />
                </div>

                {renderError("phone")}
              </div>

              {/* Mandatory webinar registration consent */}

              <div className={styles.consentSection}>
                <div className={styles.consentRow}>
                  <input
                    id="consent-given"
                    name="consent_given"
                    type="checkbox"
                    className={styles.consentCheckbox}
                    checked={values.consent_given}
                    onChange={(event) =>
                      updateField("consent_given", event.target.checked)
                    }
                    aria-invalid={!!errors.consent_given}
                    aria-describedby={
                      errors.consent_given ? "consent_given-error" : undefined
                    }
                    disabled={isSubmitting}
                    required
                  />

                  <label
                    htmlFor="consent-given"
                    className={styles.consentLabel}
                  >
                    {WEBINAR_CONSENT_TEXT.split("Privacy Policy")[0]}

                    <a
                      href={WEBINAR_PRIVACY_POLICY_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.consentLink}
                    >
                      Privacy Policy
                    </a>

                    {WEBINAR_CONSENT_TEXT.split("Privacy Policy")[1]}

                    <span className={styles.consentRequired}> *</span>
                  </label>
                </div>

                {renderError("consent_given")}
              </div>

              {/* Submission error */}

              {submitError && (
                <div className={styles.submitError} role="alert">
                  <AlertCircle size={19} aria-hidden="true" />

                  <p>{submitError}</p>
                </div>
              )}

              {/* Submit button */}

              <button
                type="submit"
                className={styles.submitButton}
                disabled={isSubmitting || !values.consent_given}
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle
                      size={21}
                      className={styles.spinner}
                      aria-hidden="true"
                    />
                    SUBMITTING...
                  </>
                ) : (
                  <>
                    REGISTER YOUR INTEREST
                    <ArrowRight size={22} aria-hidden="true" />
                  </>
                )}
              </button>

              {/* Privacy message */}

              {/* Privacy message */}

              <div className={styles.privacyNote}>
                <ShieldCheck size={16} aria-hidden="true" />

                <p>
                  Your details will be used to contact you about the webinar.
                </p>
              </div>

              {/* Policy document links */}

              <div className={styles.policyLinks}>
                <a
                  href={WEBINAR_PRIVACY_POLICY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Privacy Policy
                </a>

                <span aria-hidden="true">·</span>

                <a
                  href={WEBINAR_TERMS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Terms &amp; Conditions
                </a>
              </div>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
