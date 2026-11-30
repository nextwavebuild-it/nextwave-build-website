import { NextResponse } from "next/server";
import { Resend } from "resend";

import { contactSchema } from "@/lib/contact-validation";
import {
  ContactSecurityError,
  validateContactOrigin,
  validateContactContentType,
  readContactBody,
  enforceContactRateLimit,
} from "@/lib/contact-security";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    // Reject unauthorized origins and unsupported request formats.
    validateContactOrigin(request);
    validateContactContentType(request);

    // Enforce the actual streamed request size before JSON parsing.
    const body = await readContactBody(request);

    // Validate all fields, including the empty honeypot.
    const validation = contactSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            validation.error.issues[0]?.message ||
            "Please check your form details.",
        },
        { status: 400 },
      );
    }

    // Check server-side configuration.
    const apiKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.CONTACT_FROM_EMAIL;
    const toEmail = process.env.CONTACT_TO_EMAIL;

    if (!apiKey || !fromEmail || !toEmail) {
      console.error("Contact form email configuration is missing.");

      return NextResponse.json(
        {
          success: false,
          message: "Email service is currently unavailable.",
        },
        { status: 503 },
      );
    }

    const { fullName, email, phone, programme, subject, message } =
      validation.data;

    // Reserve submission quota before attempting email delivery.
    await enforceContactRateLimit(request, email);

    const resend = new Resend(apiKey);

    // Escape user-provided content before inserting into HTML.
    function escapeHtml(value: string): string {
      return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
    }

    const safeName = escapeHtml(fullName);
    const safeEmail = escapeHtml(email);
    const safePhone = escapeHtml(phone || "Not provided");
    const safeProgramme = escapeHtml(programme || "Not selected");
    const safeSubject = escapeHtml(subject);
    const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");

    const submittedAt = new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Dubai",
    }).format(new Date());

    // Send the enquiry to the support team.
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [toEmail],
      replyTo: email,

      subject: `New Website Enquiry - ${subject}`,

      text: `
NEW WEBSITE ENQUIRY

Full Name: ${fullName}
Email: ${email}
Phone: ${phone || "Not provided"}
Programme: ${programme || "Not selected"}
Subject: ${subject}

Message:
${message}

Submitted: ${submittedAt} UAE Time
Source: https://nextwavebuild.com/contact
      `.trim(),

      html: `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
</head>

<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;color:#101214;">

  <div style="max-width:640px;margin:30px auto;background:#ffffff;border:1px solid #e0e0e0;">

    <div style="background:#101214;padding:28px 30px;">
      <h2 style="margin:0;color:#ffffff;font-size:25px;">
        NextWave <span style="color:#D5FF66;">Build</span>
      </h2>

      <p style="margin:8px 0 0;color:#D5FF66;font-size:11px;letter-spacing:2px;">
        WEBSITE CONTACT FORM
      </p>
    </div>

    <div style="height:5px;background:#D5FF66;"></div>

    <div style="padding:30px;">

      <h1 style="font-size:23px;margin:0 0 12px;">
        New Website Enquiry
      </h1>

      <p style="font-size:14px;line-height:1.7;color:#555555;">
        A visitor has submitted an enquiry through the
        NextWave Build website.
      </p>

      <table style="width:100%;border-collapse:collapse;margin-top:24px;font-size:14px;">

        <tr>
          <td style="padding:12px;background:#f5f5f5;border-bottom:1px solid #dddddd;font-weight:bold;width:35%;">
            Full Name
          </td>
          <td style="padding:12px;border-bottom:1px solid #dddddd;overflow-wrap:anywhere;">
            ${safeName}
          </td>
        </tr>

        <tr>
          <td style="padding:12px;background:#f5f5f5;border-bottom:1px solid #dddddd;font-weight:bold;">
            Email Address
          </td>
          <td style="padding:12px;border-bottom:1px solid #dddddd;overflow-wrap:anywhere;">
            ${safeEmail}
          </td>
        </tr>

        <tr>
          <td style="padding:12px;background:#f5f5f5;border-bottom:1px solid #dddddd;font-weight:bold;">
            Phone Number
          </td>
          <td style="padding:12px;border-bottom:1px solid #dddddd;">
            ${safePhone}
          </td>
        </tr>

        <tr>
          <td style="padding:12px;background:#f5f5f5;border-bottom:1px solid #dddddd;font-weight:bold;">
            Programme
          </td>
          <td style="padding:12px;border-bottom:1px solid #dddddd;">
            ${safeProgramme}
          </td>
        </tr>

        <tr>
          <td style="padding:12px;background:#f5f5f5;border-bottom:1px solid #dddddd;font-weight:bold;">
            Subject
          </td>
          <td style="padding:12px;border-bottom:1px solid #dddddd;">
            ${safeSubject}
          </td>
        </tr>

      </table>

      <h3 style="font-size:16px;margin:28px 0 12px;">
        Customer Message
      </h3>

      <div style="background:#f5f5f5;border-left:4px solid #D5FF66;padding:20px;font-size:14px;line-height:1.8;overflow-wrap:anywhere;">
        ${safeMessage}
      </div>

      <p style="margin-top:24px;font-size:13px;color:#555555;">
        To respond to this enquiry, simply reply to this email.
      </p>

      <p style="font-size:12px;color:#777777;">
        Submitted: ${submittedAt} UAE Time
      </p>

    </div>

    <div style="background:#101214;padding:20px;text-align:center;">

      <p style="margin:0;color:#aaaaaa;font-size:12px;">
        Submitted through the NextWave Build website
      </p>

      <p style="margin:8px 0 0;font-size:12px;">
        <a href="https://nextwavebuild.com/contact"
           style="color:#D5FF66;text-decoration:none;">
          nextwavebuild.com/contact
        </a>
      </p>

    </div>

  </div>

</body>
</html>
      `,
    });

    if (error || !data?.id) {
      console.error(
        "Resend contact email failed:",
        error?.name || "Unknown error",
      );

      return NextResponse.json(
        {
          success: false,
          message: "Unable to send your message. Please try again later.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message:
          "Thank you! Your message has been submitted successfully. Our team will get back to you.",
      },
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof ContactSecurityError) {
      const headers = new Headers({ "Cache-Control": "no-store" });

      if (error.retryAfter !== undefined) {
        headers.set("Retry-After", String(error.retryAfter));
      }

      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status, headers },
      );
    }

    console.error("Unexpected contact form API error.");

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again later.",
      },
      { status: 500 },
    );
  }
}
