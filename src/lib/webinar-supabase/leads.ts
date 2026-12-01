import "server-only";

import { createWebinarServerClient } from "@/lib/webinar-supabase/server";

import { isWebinarAuthenticated } from "@/lib/webinar-auth/session";

import {
  WEBINAR_INTERESTS,
  WEBINAR_CAMPAIGN_DATE,
} from "@/lib/webinar-validation";

export const WEBINAR_PAGE_SIZE = 25;

export type WebinarInterest = (typeof WEBINAR_INTERESTS)[number];

export type WebinarLeadRow = {
  id: string;
  full_name: string;
  profession: string;
  webinar_interest: WebinarInterest;
  email: string;
  phone: string;
  campaign_date: string;
  created_at: string;
};

export type WebinarStatistics = {
  total: number;
  ai: number;
  ecommerce: number;
  dropshipping: number;
};

export type WebinarLeadFilters = {
  search: string;
  interest: WebinarInterest | "all";
  page: number;
};

export type WebinarLeadsResult = {
  leads: WebinarLeadRow[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

// ==========================================
// 1. SERVER-SIDE ACCESS PROTECTION
// ==========================================

async function requireWebinarAuthentication() {
  const authenticated = await isWebinarAuthenticated();

  if (!authenticated) {
    throw new Error("Unauthorized webinar access.");
  }
}

// ==========================================
// 2. NORMALIZE DASHBOARD FILTERS
// ==========================================

export function normalizeWebinarFilters(params: {
  search?: string | string[];
  interest?: string | string[];
  page?: string | string[];
}): WebinarLeadFilters {
  const search =
    typeof params.search === "string"
      ? params.search
          .replace(/[\u0000-\u001f\u007f]/g, "")
          .trim()
          .slice(0, 100)
      : "";

  const rawInterest =
    typeof params.interest === "string" ? params.interest : "all";

  const interest = WEBINAR_INTERESTS.includes(rawInterest as WebinarInterest)
    ? (rawInterest as WebinarInterest)
    : "all";

  const requestedPage = Number(
    typeof params.page === "string" ? params.page : "1",
  );

  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? Math.min(requestedPage, 100000)
      : 1;

  return {
    search,
    interest,
    page,
  };
}

// ==========================================
// 3. ESCAPE SEARCH PATTERN
// ==========================================

function createSearchPattern(search: string): string {
  const escapedPattern = search
    .replace(/\\/g, "\\\\")
    .replace(/[%_*]/g, "\\$&");

  const pattern = `%${escapedPattern}%`;

  const escapedFilter = pattern.replace(/\\/g, "\\\\").replace(/"/g, '\\"');

  return `"${escapedFilter}"`;
}

// ==========================================
// 4. GET CAMPAIGN STATISTICS
// ==========================================

export async function getWebinarStatistics(): Promise<WebinarStatistics> {
  await requireWebinarAuthentication();

  const supabase = createWebinarServerClient();

  const [totalResult, aiResult, ecommerceResult, dropshippingResult] =
    await Promise.all([
      supabase
        .from("webinar_leads")
        .select("id", {
          count: "exact",
          head: true,
        })
        .eq("campaign_date", WEBINAR_CAMPAIGN_DATE),

      supabase
        .from("webinar_leads")
        .select("id", {
          count: "exact",
          head: true,
        })
        .eq("campaign_date", WEBINAR_CAMPAIGN_DATE)
        .eq("webinar_interest", "AI"),

      supabase
        .from("webinar_leads")
        .select("id", {
          count: "exact",
          head: true,
        })
        .eq("campaign_date", WEBINAR_CAMPAIGN_DATE)
        .eq("webinar_interest", "E-Commerce"),

      supabase
        .from("webinar_leads")
        .select("id", {
          count: "exact",
          head: true,
        })
        .eq("campaign_date", WEBINAR_CAMPAIGN_DATE)
        .eq("webinar_interest", "Dropshipping"),
    ]);

  const results = [totalResult, aiResult, ecommerceResult, dropshippingResult];

  const failedResult = results.find((result) => result.error);

  if (failedResult?.error) {
    console.error("[Webinar Dashboard] Statistics query failed.", {
      code: failedResult.error.code,
    });

    throw new Error("Unable to retrieve webinar statistics.");
  }

  return {
    total: totalResult.count ?? 0,
    ai: aiResult.count ?? 0,
    ecommerce: ecommerceResult.count ?? 0,
    dropshipping: dropshippingResult.count ?? 0,
  };
}

// ==========================================
// 5. GET PAGINATED WEBINAR LEADS
// ==========================================

export async function getWebinarLeads(
  filters: WebinarLeadFilters,
): Promise<WebinarLeadsResult> {
  await requireWebinarAuthentication();

  const supabase = createWebinarServerClient();

  const pageSize = WEBINAR_PAGE_SIZE;

  const from = (filters.page - 1) * pageSize;

  const to = from + pageSize - 1;

  let query = supabase
    .from("webinar_leads")
    .select(
      `
        id,
        full_name,
        profession,
        webinar_interest,
        email,
        phone,
        campaign_date,
        created_at
      `,
      {
        count: "exact",
      },
    )
    .eq("campaign_date", WEBINAR_CAMPAIGN_DATE);

  // Filter by webinar interest.

  if (filters.interest !== "all") {
    query = query.eq("webinar_interest", filters.interest);
  }

  // Search across the four approved fields.

  if (filters.search) {
    const pattern = createSearchPattern(filters.search);

    query = query.or(
      [
        `full_name.ilike.${pattern}`,
        `profession.ilike.${pattern}`,
        `email.ilike.${pattern}`,
        `phone.ilike.${pattern}`,
      ].join(","),
    );
  }

  // Newest registrations first.

  const { data, error, count } = await query
    .order("created_at", {
      ascending: false,
    })
    .order("id", {
      ascending: false,
    })
    .range(from, to);

  if (error) {
    console.error("[Webinar Dashboard] Leads query failed.", {
      code: error.code,
    });

    throw new Error("Unable to retrieve webinar leads.");
  }

  const total = count ?? 0;

  return {
    leads: (data ?? []) as WebinarLeadRow[],
    total,
    page: filters.page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

// ==========================================
// 6. FORMAT UAE REGISTRATION TIME
// ==========================================

export function formatWebinarDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dubai",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  function getPart(type: Intl.DateTimeFormatPartTypes) {
    return parts.find((part) => part.type === type)?.value ?? "";
  }

  return (
    `${getPart("day")} ` +
    `${getPart("month")} ` +
    `${getPart("year")} ` +
    `${getPart("hour")}:` +
    `${getPart("minute")}`
  );
}
