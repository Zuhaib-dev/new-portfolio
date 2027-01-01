import { after, NextResponse } from "next/server";
import { analyticsProject, enquiryEvent } from "@/lib/analytics-config";
import nodemailer from "nodemailer";
import { contactSchema, deliverContact } from "@/lib/mail/contact";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(request) {
  const { limited, retryAfterMs } = rateLimit(getClientIp(request), "contact", 5, 60_000);
  if (limited) {
    return NextResponse.json(
      { message: "Please wait a minute before trying again." },
      { status: 429, headers: { "Retry-After": String(Math.ceil(retryAfterMs / 1000)) } },
    );
  }

  const invalid = () =>
    NextResponse.json({ message: "Check your name, email address and message." }, { status: 400 });
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json")
    return invalid();
  if (Number(request.headers.get("content-length")) > 16384) return invalid();
  const input = await request.json().catch(() => null);
  const received = () => NextResponse.json({ message: "Message received." });
  if (input?.website) return received();
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return invalid();

  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASSWORD;
  if (!user || !pass) {
    console.error("Contact mail is not configured.");
    return NextResponse.json(
      { message: "Contact form unavailable. Please use the email link." },
      { status: 503 },
    );
  }
  const transport = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 15000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  try {
    const { confirmed } = await deliverContact(parsed.data, user, (mail) =>
      transport.sendMail(mail),
    );
    if (!confirmed) console.warn("Contact message accepted, but the confirmation email failed.");
    const event = enquiryEvent(request.headers);
    if (analyticsProject && event) {
      after(async () => {
        try {
          const response = await fetch(analyticsProject.host + "/i/v0/e/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ api_key: analyticsProject.token, ...event }),
            signal: AbortSignal.timeout(3000),
            redirect: "error",
          });
          if (!response.ok) console.warn("Analytics delivery failed", response.status);
        } catch {
          console.warn("Analytics delivery unavailable");
        }
      });
    }
    return received();
  } catch (error) {
    // Transport errors may contain addresses and message text. Only log a diagnostic code.
    console.error("Contact delivery failed", error?.code ?? "UNKNOWN");
    return NextResponse.json(
      { message: "I couldn’t receive your message. Please retry or use the email link." },
      { status: 502 },
    );
  }
}
