import type { Metadata } from "next";
import Image from "next/image";

import WebinarHero from "@/components/webinar/WebinarHero";
import WebinarForm from "@/components/webinar/WebinarForm";

import styles from "./webinar.module.css";

export const metadata: Metadata = {
  title: "AI, E-Commerce & Dropshipping Webinar | NextWave Build",
  description:
    "Discover your digital future with NextWave Build. Register your interest in our online webinar on AI, E-Commerce and Dropshipping on 7 December 2026.",
  alternates: {
    canonical: "https://nextwavebuild.com/webinar",
  },
};

export default function WebinarPage() {
  return (
    <main className={styles.page}>
      <div className={styles.backgroundGlow} aria-hidden="true" />

      <div className={styles.backgroundWaves} aria-hidden="true" />

      <div className={styles.container}>
        {/* Mobile-only logo */}
        <div className={styles.mobileLogo}>
          <Image
            src="/NextWaveBuild_Horizontal_OnDark_1200px.png"
            alt="NextWave Build"
            width={1200}
            height={300}
            sizes="220px"
            priority
            className={styles.mobileLogoImage}
          />
        </div>

        <WebinarHero />
        <WebinarForm />
      </div>
    </main>
  );
}
