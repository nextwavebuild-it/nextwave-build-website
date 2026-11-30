"use client";

import { useRef, useState, type FormEvent } from "react";

import styles from "@/app/contact/contact.module.css";

type ContactFormData = {
  fullName: string;
  email: string;
  phone: string;
  programme: string;
  subject: string;
  message: string;
  website: string;
};

type ContactApiResponse = {
  success: boolean;
  message?: string;
};

const initialFormData: ContactFormData = {
  fullName: "",
  email: "",
  phone: "",
  programme: "",
  subject: "",
  message: "",
  website: "",
};

export default function ContactForm() {
  const [formData, setFormData] = useState<ContactFormData>(initialFormData);

  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const submittingRef = useRef(false);

  // Update form fields
  function updateField(field: keyof ContactFormData, value: string) {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setStatus("");
    setIsSuccess(false);
  }

  // Handle form submission
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Prevent duplicate submissions
    if (submittingRef.current) {
      return;
    }

    setStatus("");
    setIsSuccess(false);

    // Validate required fields
    if (
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.subject.trim() ||
      !formData.message.trim()
    ) {
      setStatus("Please complete all required fields.");
      return;
    }

    // Validate full name
    if (formData.fullName.trim().length < 2) {
      setStatus("Please enter your full name.");
      return;
    }

    // Validate message length
    if (formData.message.trim().length < 10) {
      setStatus("Please enter a message containing at least 10 characters.");
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          programme: formData.programme,
          subject: formData.subject,
          message: formData.message.trim(),
          website: formData.website,
        }),
      });

      const result: ContactApiResponse | null = await response
        .json()
        .catch(() => null);

      if (response.status === 429) {
        const retryAfter = Number(response.headers.get("Retry-After"));
        const waitMinutes = Math.ceil(retryAfter / 60);

        setStatus(
          Number.isFinite(retryAfter) && retryAfter > 0
            ? `Too many enquiries. Please try again in ${waitMinutes} ${waitMinutes === 1 ? "minute" : "minutes"}.`
            : "Too many enquiries. Please try again later.",
        );
        return;
      }

      // Handle unsuccessful submission
      if (!response.ok || result?.success !== true) {
        setIsSuccess(false);

        setStatus(
          result?.message || "Unable to send your message. Please try again.",
        );

        return;
      }

      // Successful submission
      setIsSuccess(true);

      setStatus(
        result.message || "Thank you! Our team will get back to you shortly.",
      );

      // Reset form after successful submission
      setFormData(initialFormData);
    } catch {
      setIsSuccess(false);

      setStatus(
        "Unable to connect to the server. Please try again later or contact support@nextwavebuild.com.",
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <form
      className={styles.contactForm}
      onSubmit={handleSubmit}
      aria-busy={isSubmitting}
    >
      {/* Honeypot: must remain empty. */}
      <div hidden aria-hidden="true" style={{ display: "none" }}>
        <label htmlFor="contact-website">Leave this field empty</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          autoComplete="off"
          tabIndex={-1}
          value={formData.website}
          onChange={(event) => updateField("website", event.target.value)}
          disabled={isSubmitting}
        />
      </div>

      {/* Full Name */}
      <div className={styles.formGroup}>
        <label htmlFor="contact-name">
          Full Name <span>*</span>
        </label>

        <input
          id="contact-name"
          name="fullName"
          type="text"
          autoComplete="name"
          placeholder="Enter your full name"
          value={formData.fullName}
          onChange={(event) => updateField("fullName", event.target.value)}
          minLength={2}
          maxLength={100}
          disabled={isSubmitting}
          required
        />
      </div>

      {/* Email and Phone */}
      <div className={styles.formRow}>
        <div className={styles.formGroup}>
          <label htmlFor="contact-email">
            Email Address <span>*</span>
          </label>

          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="Your email address"
            value={formData.email}
            onChange={(event) => updateField("email", event.target.value)}
            maxLength={254}
            disabled={isSubmitting}
            required
          />
        </div>

        {/* Phone Number */}
        <div className={styles.formGroup}>
          <label htmlFor="contact-phone">Phone Number</label>

          <input
            id="contact-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+971 XX XXX XXXX"
            value={formData.phone}
            onChange={(event) => updateField("phone", event.target.value)}
            maxLength={30}
            disabled={isSubmitting}
          />
        </div>
      </div>

      {/* Interested Programme */}
      <div className={styles.formGroup}>
        <label htmlFor="contact-programme">Interested Programme</label>

        <select
          id="contact-programme"
          name="programme"
          value={formData.programme}
          onChange={(event) => updateField("programme", event.target.value)}
          disabled={isSubmitting}
        >
          <option value="">Select a programme</option>

          <option value="Technology & AI">Technology &amp; AI</option>

          <option value="E-Commerce & Dropshipping">
            E-Commerce &amp; Dropshipping
          </option>

          <option value="Freelancing & Online Work">
            Freelancing &amp; Online Work
          </option>

          <option value="General Enquiry">General Enquiry</option>
        </select>
      </div>

      {/* Subject */}
      <div className={styles.formGroup}>
        <label htmlFor="contact-subject">
          Subject <span>*</span>
        </label>

        <select
          id="contact-subject"
          name="subject"
          value={formData.subject}
          onChange={(event) => updateField("subject", event.target.value)}
          disabled={isSubmitting}
          required
        >
          <option value="">Select a subject</option>

          <option value="Course Information">Course Information</option>

          <option value="Registration Assistance">
            Registration Assistance
          </option>

          <option value="Payment Assistance">Payment Assistance</option>

          <option value="Technical Support">Technical Support</option>

          <option value="Partnership Enquiry">Partnership Enquiry</option>

          <option value="Other Enquiry">Other Enquiry</option>
        </select>
      </div>

      {/* Message */}
      <div className={styles.formGroup}>
        <label htmlFor="contact-message">
          Your Message <span>*</span>
        </label>

        <textarea
          id="contact-message"
          name="message"
          placeholder="Tell us how we can help you..."
          rows={5}
          minLength={10}
          maxLength={3000}
          value={formData.message}
          onChange={(event) => updateField("message", event.target.value)}
          aria-describedby="contact-message-count"
          disabled={isSubmitting}
          required
        />

        <span id="contact-message-count" className={styles.characterCount}>
          {formData.message.length}/3000
        </span>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        className={styles.submitButton}
        disabled={isSubmitting}
        aria-busy={isSubmitting}
      >
        {isSubmitting ? "Sending Message..." : "Send Message"}

        {isSubmitting ? (
          <span className={styles.loadingSpinner} aria-hidden="true" />
        ) : (
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        )}
      </button>

      {/* Success and Error Messages */}
      {status && (
        <div
          className={`${styles.formNotice} ${
            isSuccess ? styles.successNotice : styles.errorNotice
          }`}
          role={isSuccess ? "status" : "alert"}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />

            {isSuccess ? (
              <path d="m8 12 3 3 5-6" />
            ) : (
              <>
                <path d="M12 8v5" />
                <path d="M12 16h.01" />
              </>
            )}
          </svg>

          <div>
            <strong>
              {isSuccess
                ? "Message submitted successfully!"
                : "Unable to submit message"}
            </strong>

            <p>{status}</p>
          </div>
        </div>
      )}

      {/* Required Fields Note */}
      <p className={styles.requiredNote}>Fields marked with * are required.</p>
    </form>
  );
}
