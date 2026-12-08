import fs from "node:fs";
import path from "node:path";
import nodemailer from "nodemailer";
import { getDb, getSiteSettings } from "./db";
import type { Booking } from "./types";

async function dispatchEmail(params: {
  bookingCode: string;
  recipient: string;
  subject: string;
  text: string;
  html: string;
}) {
  const db = getDb();
  const now = new Date().toISOString();
  const fromAddress =
    process.env.SMTP_FROM || "RanaWood PRODUCTION <ranawoood@gmail.com>";

  let provider = "local-outbox";
  let status = "queued-local";
  let errorMessage = "";

  // Option 1: Resend API
  if (process.env.RESEND_API_KEY) {
    provider = "resend";
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [params.recipient],
          subject: params.subject,
          text: params.text,
          html: params.html,
        }),
      });
      if (res.ok) {
        status = "sent";
      } else {
        const errText = await res.text();
        status = "failed";
        errorMessage = errText.slice(0, 300);
      }
    } catch (err) {
      status = "failed";
      errorMessage = err instanceof Error ? err.message : "Resend error";
    }
  } else if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    // Option 2: Nodemailer SMTP
    provider = "smtp";
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT || 587) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
      await transporter.sendMail({
        from: fromAddress,
        to: params.recipient,
        subject: params.subject,
        text: params.text,
        html: params.html,
      });
      status = "sent";
    } catch (err) {
      status = "failed";
      errorMessage = err instanceof Error ? err.message : "SMTP error";
    }
  } else {
    // Option 3: Local persistent .eml outbox so bookings always log & archive cleanly
    try {
      const outboxDir = path.join(process.cwd(), "data", "outbox");
      fs.mkdirSync(outboxDir, { recursive: true });
      const safeRecipient = params.recipient.replace(/[^a-z0-9@._-]/gi, "_");
      const emlPath = path.join(
        outboxDir,
        `${params.bookingCode}-${Date.now()}-${safeRecipient}.eml`
      );
      const emlContent = [
        `From: ${fromAddress}`,
        `To: ${params.recipient}`,
        `Subject: ${params.subject}`,
        `Date: ${new Date().toUTCString()}`,
        `Content-Type: text/plain; charset=utf-8`,
        "",
        params.text,
      ].join("\r\n");
      fs.writeFileSync(emlPath, emlContent, "utf8");
      status = "queued-local";
    } catch (err) {
      status = "failed";
      errorMessage = err instanceof Error ? err.message : "Outbox write failed";
    }
  }

  db.prepare(`
    INSERT INTO email_logs (booking_code, recipient, subject, body_text, provider, status, error_message, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    params.bookingCode,
    params.recipient,
    params.subject,
    params.text,
    provider,
    status,
    errorMessage,
    now
  );

  return { provider, status, errorMessage };
}

export async function sendBookingEmails(booking: Booking) {
  const settings = getSiteSettings();
  const studioEmail =
    settings.booking_recipient_email ||
    process.env.BOOKING_NOTIFICATION_EMAIL ||
    "ranawoood@gmail.com";

  const studioSubject = `[New Booking ${booking.booking_code}] ${booking.service_type} — ${booking.full_name}`;
  const studioText = [
    `New Booking Request received on ${settings.company_name}`,
    `================================================`,
    `Booking ID: ${booking.booking_code}`,
    `Client Name: ${booking.full_name}`,
    `Mobile Number: ${booking.mobile_number}`,
    `Email Address: ${booking.email}`,
    `Service Type: ${booking.service_type}`,
    `Event Date: ${booking.event_date}`,
    `Event Location: ${booking.event_location}`,
    `Estimated Budget: ${booking.estimated_budget || "Custom / Not specified"}`,
    ``,
    `Event Vision / Description:`,
    booking.event_description,
    ``,
    `Additional Requirements:`,
    booking.additional_requirements || "None specified",
    ``,
    `Manage in Admin Dashboard: ${(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000")}/admin`,
  ].join("\n");

  const studioHtml = `
    <div style="background:#0B0B0B;color:#F5F2EA;font-family:Arial,sans-serif;padding:32px;border:1px solid #C9A44C;border-radius:12px;">
      <h2 style="color:#C9A44C;margin:0 0 8px;">New Booking Request — ${booking.booking_code}</h2>
      <p style="color:#E8D6A3;margin:0 0 20px;">${settings.company_name} • ${settings.tagline}</p>
      <table style="width:100%;border-collapse:collapse;color:#F5F2EA;">
        <tr><td style="padding:8px 0;color:#C9A44C;">Client Name</td><td>${booking.full_name}</td></tr>
        <tr><td style="padding:8px 0;color:#C9A44C;">Mobile</td><td>${booking.mobile_number}</td></tr>
        <tr><td style="padding:8px 0;color:#C9A44C;">Email</td><td>${booking.email}</td></tr>
        <tr><td style="padding:8px 0;color:#C9A44C;">Service</td><td>${booking.service_type}</td></tr>
        <tr><td style="padding:8px 0;color:#C9A44C;">Event Date</td><td>${booking.event_date}</td></tr>
        <tr><td style="padding:8px 0;color:#C9A44C;">Location</td><td>${booking.event_location}</td></tr>
        <tr><td style="padding:8px 0;color:#C9A44C;">Budget</td><td>${booking.estimated_budget || "Custom Quote"}</td></tr>
      </table>
      <div style="margin-top:20px;padding:16px;background:#171717;border-radius:8px;">
        <strong style="color:#E8D6A3;">Event Description</strong>
        <p style="margin:8px 0 0;line-height:1.5;">${booking.event_description}</p>
      </div>
    </div>
  `;

  const clientSubject = `Booking Confirmation (${booking.booking_code}) — ${settings.company_name}`;
  const clientText = [
    `Dear ${booking.full_name},`,
    ``,
    `Thank you for reaching out to ${settings.company_name} ("${settings.tagline}").`,
    `We have received your booking request and assigned it reference ID: ${booking.booking_code}.`,
    ``,
    `Summary of Your Enquiry:`,
    `- Service: ${booking.service_type}`,
    `- Event Date: ${booking.event_date}`,
    `- Location: ${booking.event_location}`,
    ``,
    `Our creative direction team led by ${settings.founder_name} will review your vision and connect with you shortly with a tailored proposal.`,
    ``,
    `For immediate assistance, contact us on ${settings.phone} or WhatsApp.`,
    ``,
    `Warm regards,`,
    `${settings.company_name}`,
    `${settings.phone} | ${settings.email}`,
  ].join("\n");

  const clientHtml = `
    <div style="background:#0B0B0B;color:#F5F2EA;font-family:Arial,sans-serif;padding:32px;border:1px solid #C9A44C;border-radius:12px;">
      <h2 style="color:#C9A44C;margin:0 0 8px;">Thank You, ${booking.full_name}</h2>
      <p style="color:#E8D6A3;margin:0 0 18px;">Your booking enquiry with ${settings.company_name} has been received.</p>
      <p style="line-height:1.6;">Reference ID: <strong style="color:#C9A44C;">${booking.booking_code}</strong></p>
      <p style="line-height:1.6;">Service: <strong>${booking.service_type}</strong> | Date: <strong>${booking.event_date}</strong> | Location: <strong>${booking.event_location}</strong></p>
      <p style="line-height:1.6;color:#d6d0c4;">Our team will review your requirements and reach out shortly with a customized package.</p>
      <hr style="border:none;border-top:1px solid #333;margin:20px 0;" />
      <p style="font-size:12px;color:#aaa;">${settings.footer_tagline}<br/>Phone: ${settings.phone} | Email: ${settings.email}</p>
    </div>
  `;

  const [studioResult, clientResult] = await Promise.all([
    dispatchEmail({
      bookingCode: booking.booking_code,
      recipient: studioEmail,
      subject: studioSubject,
      text: studioText,
      html: studioHtml,
    }),
    dispatchEmail({
      bookingCode: booking.booking_code,
      recipient: booking.email,
      subject: clientSubject,
      text: clientText,
      html: clientHtml,
    }),
  ]);

  return { studioResult, clientResult };
}
