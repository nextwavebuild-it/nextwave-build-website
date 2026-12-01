"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import Image from "next/image";

import {
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  ShieldCheck,
  LoaderCircle,
  ArrowRight,
  AlertCircle,
} from "lucide-react";

import styles from "../admin.module.css";

export default function WebinarAdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const submitting = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting.current) return;

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    submitting.current = true;
    setIsLoading(true);

    try {
      const response = await fetch("/api/webinar-admin/login", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || data.success !== true) {
        setError(
          response.status === 401
            ? "Invalid email or password."
            : data.message || "Unable to sign in.",
        );

        return;
      }

      window.location.replace("/webinar-admin/leads");
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      submitting.current = false;
      setIsLoading(false);
    }
  }

  return (
    <main className={styles.loginPage}>
      <div className={styles.backgroundGlow} aria-hidden="true" />

      <div className={styles.loginContainer}>
        <Image
          src="/NextWaveBuild_Horizontal_OnDark_1200px.png"
          alt="NextWave Build"
          width={1200}
          height={300}
          className={styles.logo}
          priority
        />

        <section className={styles.loginCard}>
          <div className={styles.loginHeader}>
            <div className={styles.securityIcon}>
              <ShieldCheck size={30} />
            </div>

            <span className={styles.eyebrow}>MANAGEMENT PORTAL</span>

            <h1 className={styles.heading}>Webinar Management</h1>

            <p className={styles.description}>
              Sign in to access webinar registrations and manage customer leads.
            </p>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.field}>
              <label htmlFor="email">Email address</label>

              <div className={styles.inputWrapper}>
                <Mail size={18} />

                <input
                  id="email"
                  type="email"
                  name="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email"
                  autoComplete="username"
                  maxLength={254}
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="password">Password</label>

              <div className={styles.inputWrapper}>
                <LockKeyhole size={18} />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  maxLength={256}
                  required
                  disabled={isLoading}
                />

                <button
                  type="button"
                  className={styles.passwordToggle}
                  onClick={() => setShowPassword((previous) => !previous)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  disabled={isLoading}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className={styles.errorMessage} role="alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className={styles.submitButton}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <LoaderCircle size={20} className={styles.spinner} />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={19} />
                </>
              )}
            </button>
          </form>

          <div className={styles.securityNotice}>
            <LockKeyhole size={14} />
            Authorized personnel only
          </div>
        </section>

        <p className={styles.footerText}>
          © 2026 NextWave Build. All rights reserved.
        </p>
      </div>
    </main>
  );
}
