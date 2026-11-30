import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import ContactForm from "@/components/contact/ContactForm";
import styles from "./contact.module.css";

export const metadata: Metadata = {
  title: "Contact Us | NextWave Build",
  description:
    "Contact NextWave Build for information about our online courses in AI, e-commerce and freelancing. Get assistance with registration, payments and programme enquiries.",
  alternates: {
    canonical: "https://nextwavebuild.com/contact",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function ContactPage() {
  return (
    <main className={styles.contactPage}>
      {/* LEFT PANEL */}
      <section className={styles.brandPanel} aria-label="NextWave Build">
        {/* Decorative Circles */}
        <div className={styles.circleOuter} aria-hidden="true" />

        <div className={styles.circleInner} aria-hidden="true" />

        {/* Decorative NextWave Logo */}
        <Image
          src="/assets/404bg.webp"
          alt=""
          width={1248}
          height={1248}
          className={styles.decorativeLogo}
          aria-hidden="true"
          priority
        />

        {/* Top Badge */}
        <div className={styles.brandBadge}>Let&apos;s connect</div>

        {/* Main Heading */}
        <div className={styles.brandHeading}>
          <p>
            Let&apos;s
            <br />
            <span>build your</span>
            <br />
            next step.
          </p>
        </div>

        {/* Bottom Description */}
        <div className={styles.brandDescription}>
          Your questions. Your ambitions.
          <br />
          Your next step starts with a conversation.
        </div>
      </section>

      {/* RIGHT PANEL */}
      <section className={styles.formPanel} aria-labelledby="contact-heading">
        <div className={styles.formContainer}>
          {/* Top Navigation */}
          <div className={styles.topBar}>
            <Link
              href="/"
              className={styles.brand}
              aria-label="NextWave Build homepage"
            >
              <Image
                src="/logo.png"
                alt="NextWave Build"
                width={2048}
                height={426}
                className={styles.brandLogo}
                priority
              />
            </Link>

            <Link href="/" className={styles.backLink}>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M19 12H5" />
                <path d="m12 19-7-7 7-7" />
              </svg>
              Back to home
            </Link>
          </div>

          {/* Form Heading */}
          <div className={styles.formHeading}>
            <span className={styles.eyebrow}>Get in touch</span>

            <h1 id="contact-heading">Contact Us.</h1>

            <p>
              Have a question about our programmes or need assistance? Our team
              is here to help.
            </p>
          </div>

          {/* Contact Form */}
          <ContactForm />

          {/* Bottom Support Section */}
          <div className={styles.supportFooter}>
            Prefer email?{" "}
            <a href="mailto:support@nextwavebuild.com">
              support@nextwavebuild.com
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
