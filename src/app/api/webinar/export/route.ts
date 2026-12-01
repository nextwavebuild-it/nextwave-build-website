import { NextResponse } from "next/server";

import { isWebinarAuthenticated } from "@/lib/webinar-auth/session";

import { createWebinarServerClient } from "@/lib/webinar-supabase/server";

import { formatWebinarDate } from "@/lib/webinar-supabase/leads";

import { WEBINAR_CAMPAIGN_DATE } from "@/lib/webinar-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BATCH_SIZE = 500;

const SECURITY_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
};

// ==========================================
// 1. SAFE CSV CELL FORMATTING
// ==========================================

function escapeCsvCell(value: string | number | null | undefined): string {
  let cell = String(value ?? "");

  // Prevent spreadsheet formula injection.

  if (/^[\s\uFEFF]*[=+\-@＝＋－＠]/u.test(cell) || /^[\t\r\n]/.test(cell)) {
    cell = "'" + cell;
  }

  // Escape double quotes according to CSV format.

  cell = cell.replace(/"/g, '""');

  return `"${cell}"`;
}

function createCsvRow(values: (string | number | null | undefined)[]): string {
  return values.map(escapeCsvCell).join(",");
}

// ==========================================
// 2. EXPORT WEBINAR LEADS
// ==========================================

export async function GET() {
  try {
    // Verify authorization before database access.

    const authenticated = await isWebinarAuthenticated();

    if (!authenticated) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized access.",
        },
        {
          status: 401,
          headers: SECURITY_HEADERS,
        },
      );
    }

    const supabase = createWebinarServerClient();

    // Exclude new submissions arriving after
    // the export has started.

    const exportStartedAt = new Date().toISOString();

    // CSV column headings.

    const rows: string[] = [
      createCsvRow([
        "Full Name",
        "Profession",
        "Webinar Interest",
        "Email Address",
        "Phone Number",
        "Campaign Date",
        "Registered At (UAE)",
      ]),
    ];

    let offset = 0;

    // ==========================================
    // 3. RETRIEVE ALL RECORDS IN BATCHES
    // ==========================================

    while (true) {
      const { data, error } = await supabase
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
        )
        .eq("campaign_date", WEBINAR_CAMPAIGN_DATE)
        .lte("created_at", exportStartedAt)
        .order("created_at", {
          ascending: false,
        })
        .order("id", {
          ascending: false,
        })
        .range(offset, offset + BATCH_SIZE - 1);

      if (error) {
        console.error("[Webinar Export] Database query failed.", {
          code: error.code,
        });

        throw new Error("Unable to export webinar registrations.");
      }

      if (!data || data.length === 0) {
        break;
      }

      for (const lead of data) {
        rows.push(
          createCsvRow([
            lead.full_name,
            lead.profession,
            lead.webinar_interest,
            lead.email,
            lead.phone,
            lead.campaign_date,
            formatWebinarDate(lead.created_at),
          ]),
        );
      }

      offset += data.length;
    }

    // ==========================================
    // 4. GENERATE EXCEL-COMPATIBLE CSV
    // ==========================================

    const csv = "\uFEFF" + rows.join("\r\n");

    const filename = `webinar-leads-${WEBINAR_CAMPAIGN_DATE}.csv`;

    return new Response(csv, {
      status: 200,
      headers: {
        ...SECURITY_HEADERS,
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch {
    console.error("[Webinar Export] Export request failed.");

    return NextResponse.json(
      {
        success: false,
        message: "Unable to export registrations. Please try again.",
      },
      {
        status: 500,
        headers: SECURITY_HEADERS,
      },
    );
  }
}
