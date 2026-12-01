import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import {
  Users,
  Brain,
  ShoppingCart,
  Package,
  Download,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Inbox,
  AlertCircle,
} from "lucide-react";

import { isWebinarAuthenticated } from "@/lib/webinar-auth/session";

import {
  getWebinarStatistics,
  getWebinarLeads,
  normalizeWebinarFilters,
  formatWebinarDate,
} from "@/lib/webinar-supabase/leads";

import type {
  WebinarLeadFilters,
  WebinarStatistics,
  WebinarLeadsResult,
} from "@/lib/webinar-supabase/leads";

import LogoutButton from "./LogoutButton";
import LeadFilters from "./LeadFilters";

import styles from "../admin.module.css";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Props = {
  searchParams: Promise<{
    search?: string | string[];
    interest?: string | string[];
    page?: string | string[];
  }>;
};

function createPageUrl(filters: WebinarLeadFilters, page: number) {
  const params = new URLSearchParams();

  if (filters.search) {
    params.set("search", filters.search);
  }

  if (filters.interest !== "all") {
    params.set("interest", filters.interest);
  }

  if (page > 1) {
    params.set("page", String(page));
  }

  const query = params.toString();

  return query ? `/webinar-admin/leads?${query}` : "/webinar-admin/leads";
}

export default async function WebinarLeadsPage({ searchParams }: Props) {
  // ==========================================
  // 1. VERIFY ADMIN SESSION
  // ==========================================

  const authenticated = await isWebinarAuthenticated();

  if (!authenticated) {
    redirect("/webinar-admin/login");
  }

  // ==========================================
  // 2. NORMALIZE SEARCH PARAMETERS
  // ==========================================

  const params = await searchParams;

  const filters = normalizeWebinarFilters(params);

  // ==========================================
  // 3. RETRIEVE DASHBOARD DATA
  // ==========================================

  let statistics: WebinarStatistics | null = null;
  let result: WebinarLeadsResult | null = null;
  let loadError = false;

  try {
    const [stats, leads] = await Promise.all([
      getWebinarStatistics(),
      getWebinarLeads(filters),
    ]);

    statistics = stats;
    result = leads;
  } catch {
    loadError = true;
  }

  if (result && filters.page > result.totalPages) {
    redirect(createPageUrl(filters, result.totalPages));
  }

  // ==========================================
  // 4. PREPARE STATISTICS
  // ==========================================

  const cards = [
    {
      label: "Total Leads",
      value: statistics?.total,
      icon: Users,
    },
    {
      label: "AI Registrations",
      value: statistics?.ai,
      icon: Brain,
    },
    {
      label: "E-Commerce",
      value: statistics?.ecommerce,
      icon: ShoppingCart,
    },
    {
      label: "Dropshipping",
      value: statistics?.dropshipping,
      icon: Package,
    },
  ];

  const firstRecord =
    result && result.leads.length > 0
      ? (result.page - 1) * result.pageSize + 1
      : 0;

  const lastRecord =
    result && result.leads.length > 0
      ? firstRecord + result.leads.length - 1
      : 0;

  // ==========================================
  // 5. DASHBOARD INTERFACE
  // ==========================================

  return (
    <main className={styles.dashboardPage}>
      <header className={styles.dashboardHeader}>
        <div className={styles.dashboardHeaderInner}>
          <Image
            src="/NextWaveBuild_Horizontal_OnDark_1200px.png"
            alt="NextWave Build"
            width={1200}
            height={300}
            className={styles.dashboardLogo}
            priority
          />

          <LogoutButton />
        </div>
      </header>

      <div className={styles.dashboardContainer}>
        {/* Page heading */}

        <section className={styles.dashboardTitleRow}>
          <div>
            <span className={styles.dashboardEyebrow}>WEBINAR MANAGEMENT</span>

            <h1 className={styles.dashboardHeading}>Webinar Leads</h1>

            <div className={styles.dashboardCampaign}>
              <CalendarDays size={16} />

              <span>Campaign: 07 December 2026</span>
            </div>
          </div>

          <a
            href="/api/webinar/export"
            className={styles.dashboardPrimaryButton}
            download
            title="Export all webinar registrations"
          >
            <Download size={18} />
            Export CSV
          </a>
        </section>

        {/* Statistics cards */}

        <section
          className={styles.dashboardStats}
          aria-label="Webinar registration statistics"
        >
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <article key={card.label} className={styles.dashboardStatCard}>
                <div className={styles.dashboardStatIcon}>
                  <Icon size={23} />
                </div>

                <p className={styles.dashboardStatLabel}>{card.label}</p>

                <strong className={styles.dashboardStatValue}>
                  {card.value === undefined
                    ? "—"
                    : card.value.toLocaleString("en-GB")}
                </strong>
              </article>
            );
          })}
        </section>

        {/* Lead management panel */}

        <section className={styles.dashboardPanel}>
          <div className={styles.dashboardPanelHeading}>
            <div>
              <h2>All Registrations</h2>

              <p>View, search and filter webinar leads.</p>
            </div>

            <span className={styles.dashboardRecordCount}>
              {result ? `${result.total} matching leads` : "Leads unavailable"}
            </span>
          </div>

          <LeadFilters
            key={`${filters.search}:${filters.interest}`}
            initialSearch={filters.search}
            initialInterest={filters.interest}
          />

          {loadError ? (
            <div className={styles.dashboardEmpty} role="alert">
              <AlertCircle size={36} />

              <h3>Unable to load registrations</h3>

              <p>Please refresh the dashboard and try again.</p>
            </div>
          ) : result && result.leads.length > 0 ? (
            <>
              <div className={styles.dashboardTableWrapper}>
                <table className={styles.dashboardTable}>
                  <thead>
                    <tr>
                      <th scope="col">Full Name</th>
                      <th scope="col">Profession</th>
                      <th scope="col">Interest</th>
                      <th scope="col">Email Address</th>
                      <th scope="col">Phone Number</th>
                      <th scope="col">Registered At (UAE)</th>
                    </tr>
                  </thead>

                  <tbody>
                    {result.leads.map((lead) => (
                      <tr key={lead.id}>
                        <td className={styles.dashboardLeadName}>
                          {lead.full_name}
                        </td>

                        <td>{lead.profession}</td>

                        <td>
                          <span
                            className={styles.dashboardInterest}
                            data-interest={lead.webinar_interest}
                          >
                            {lead.webinar_interest}
                          </span>
                        </td>

                        <td>
                          <a
                            href={`mailto:${lead.email}`}
                            className={styles.dashboardContactLink}
                          >
                            {lead.email}
                          </a>
                        </td>

                        <td>
                          <a
                            href={`tel:${lead.phone}`}
                            className={styles.dashboardContactLink}
                          >
                            {lead.phone}
                          </a>
                        </td>

                        <td className={styles.dashboardDate}>
                          {formatWebinarDate(lead.created_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}

              <div className={styles.dashboardPagination}>
                <p>
                  Showing {firstRecord}–{lastRecord} of {result.total} leads
                </p>

                <div className={styles.dashboardPageControls}>
                  {result.page > 1 ? (
                    <Link
                      href={createPageUrl(filters, result.page - 1)}
                      className={styles.dashboardPaginationButton}
                      prefetch={false}
                      aria-label="Previous page"
                    >
                      <ChevronLeft size={19} />
                    </Link>
                  ) : (
                    <span
                      className={styles.dashboardPaginationDisabled}
                      aria-disabled="true"
                    >
                      <ChevronLeft size={19} />
                    </span>
                  )}

                  <span className={styles.dashboardPageNumber}>
                    Page {result.page} of {result.totalPages}
                  </span>

                  {result.page < result.totalPages ? (
                    <Link
                      href={createPageUrl(filters, result.page + 1)}
                      className={styles.dashboardPaginationButton}
                      prefetch={false}
                      aria-label="Next page"
                    >
                      <ChevronRight size={19} />
                    </Link>
                  ) : (
                    <span
                      className={styles.dashboardPaginationDisabled}
                      aria-disabled="true"
                    >
                      <ChevronRight size={19} />
                    </span>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className={styles.dashboardEmpty}>
              <Inbox size={42} />

              <h3>
                {filters.search || filters.interest !== "all"
                  ? "No matching leads found"
                  : "No registrations yet"}
              </h3>

              <p>
                {filters.search || filters.interest !== "all"
                  ? "Try another search or reset your filters."
                  : "New webinar registrations will appear here automatically when the dashboard is loaded or refreshed."}
              </p>
            </div>
          )}
        </section>

        <footer className={styles.dashboardFooter}>
          NextWave Build · Webinar Management System
        </footer>
      </div>
    </main>
  );
}
