"use client";

import { useRef, useState } from "react";
import { LogOut, LoaderCircle } from "lucide-react";

import styles from "../admin.module.css";

export default function LogoutButton() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const submitting = useRef(false);

  async function handleLogout() {
    if (submitting.current) return;

    submitting.current = true;
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/webinar-admin/logout", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || data.success !== true) {
        setError("Unable to log out. Please try again.");
        return;
      }

      window.location.replace("/webinar-admin/login");
    } catch {
      setError("Unable to log out. Please try again.");
    } finally {
      submitting.current = false;
      setIsLoading(false);
    }
  }

  return (
    <div className={styles.dashboardLogoutWrapper}>
      <button
        type="button"
        onClick={handleLogout}
        disabled={isLoading}
        className={styles.dashboardLogoutButton}
      >
        {isLoading ? (
          <LoaderCircle size={17} className={styles.spinner} />
        ) : (
          <LogOut size={17} />
        )}

        {isLoading ? "Logging out..." : "Logout"}
      </button>

      {error && (
        <p role="alert" className={styles.dashboardLogoutError}>
          {error}
        </p>
      )}
    </div>
  );
}
