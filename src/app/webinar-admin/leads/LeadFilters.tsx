"use client";

import { useState, useTransition } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";

import { Search, RefreshCw, X } from "lucide-react";

import styles from "../admin.module.css";

type Props = {
  initialSearch: string;
  initialInterest: string;
};

export default function LeadFilters({ initialSearch, initialInterest }: Props) {
  const router = useRouter();

  const [search, setSearch] = useState(initialSearch);
  const [interest, setInterest] = useState(initialInterest);

  const [isPending, startTransition] = useTransition();

  function navigate(nextSearch: string, nextInterest: string) {
    const params = new URLSearchParams();

    if (nextSearch.trim()) {
      params.set("search", nextSearch.trim());
    }

    if (nextInterest !== "all") {
      params.set("interest", nextInterest);
    }

    const query = params.toString();

    startTransition(() => {
      router.push(
        query ? `/webinar-admin/leads?${query}` : "/webinar-admin/leads",
      );
    });
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    navigate(search, interest);
  }

  function handleInterestChange(value: string) {
    setInterest(value);

    navigate(search, value);
  }

  function handleReset() {
    setSearch("");
    setInterest("all");

    navigate("", "all");
  }

  function handleRefresh() {
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={handleSearch}
      className={styles.dashboardFilters}
      aria-busy={isPending}
    >
      <div className={styles.dashboardSearch}>
        <Search size={18} aria-hidden="true" />

        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, email, phone or profession..."
          aria-label="Search webinar leads"
          maxLength={100}
        />
      </div>

      <select
        className={styles.dashboardSelect}
        value={interest}
        onChange={(event) => handleInterestChange(event.target.value)}
        aria-label="Filter by webinar interest"
        disabled={isPending}
      >
        <option value="all">All Interests</option>
        <option value="AI">AI</option>
        <option value="E-Commerce">E-Commerce</option>
        <option value="Dropshipping">Dropshipping</option>
      </select>

      <button
        type="submit"
        className={styles.dashboardPrimaryButton}
        disabled={isPending}
      >
        <Search size={16} />
        Search
      </button>

      {(search || interest !== "all") && (
        <button
          type="button"
          className={styles.dashboardSecondaryButton}
          onClick={handleReset}
          disabled={isPending}
        >
          <X size={16} />
          Reset
        </button>
      )}

      <button
        type="button"
        className={styles.dashboardSecondaryButton}
        onClick={handleRefresh}
        disabled={isPending}
        aria-label="Refresh webinar leads"
        title="Refresh leads"
      >
        <RefreshCw
          size={17}
          className={isPending ? styles.spinner : undefined}
        />
      </button>
    </form>
  );
}
