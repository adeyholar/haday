/**
 * Outbound mail for HaDay. Never writes .env files — Azure injects keys.
 *
 * Supported (first match wins):
 *   RESEND_API_KEY + optional MAIL_FROM / RESEND_FROM
 *   SENDGRID_API_KEY + optional MAIL_FROM
 *   SMTP_USER + SMTP_PASS (+ optional SMTP_HOST / SMTP_PORT / MAIL_FROM)
 *
 * If nothing is configured, password-reset still stores a token and the course
 * owner can copy the link from /admin. Never log or return the token to the
 * requester.
 */

import { appendFileSync } from "node:fs";
import { CLASS_SITE } from "@/lib/class-site";

export type MailerVia = "resend" | "sendgrid" | "smtp" | "none";

const env = (key: string): string | undefined => {
  const value = process.env[key]?.trim();
  return value ? value : undefined;
};

/** A test host sets this so no message is handed to a mail provider. */
export function mailSendingDisabled(): boolean {
  const flag = env("HADAY_MAIL_DISABLED")?.toLowerCase();
  return flag === "1" || flag === "true" || flag === "yes";
}

const AZURE_SHORT = "https://haday.azurewebsites.net";
const AZURE_LONG = "https://haday-bud9cwczfeakh8ce.westus3-01.azurewebsites.net";

function smtpUser(): string | undefined {
  return env("SMTP_USER") || env("SMTP_USERNAME");
}

function smtpPass(): string | undefined {
  return env("SMTP_PASS") || env("SMTP_PASSWORD") || env("SMTP_APP_PASSWORD");
}

function smtpHostFor(user: string | undefined): string | undefined {
  const explicit = env("SMTP_HOST");
  if (explicit) return explicit;
  const domain = (user ?? "").split("@")[1]?.toLowerCase() ?? "";
  if (domain === "gmail.com" || domain === "googlemail.com") return "smtp.gmail.com";
  if (domain === "yahoo.com" || domain === "ymail.com") return "smtp.mail.yahoo.com";
  if (domain === "outlook.com" || domain === "hotmail.com" || domain === "live.com") {
    return "smtp.office365.com";
  }
  return undefined;
}

export function mailerVia(): MailerVia {
  if (env("RESEND_API_KEY")) return "resend";
  if (env("SENDGRID_API_KEY")) return "sendgrid";
  if (smtpUser() && smtpPass() && smtpHostFor(smtpUser())) return "smtp";
  return "none";
}

export function mailerConfigured(): boolean {
  return mailerVia() !== "none";
}

function canonicalizeOrigin(raw: string): string {
  let value = raw.trim().replace(/\/+$/, "");
  try {
    value = new URL(value.includes("://") ? value : `https://${value}`).origin;
  } catch {
    return value;
  }
  if (value === AZURE_SHORT) return AZURE_LONG;
  return value;
}

function isUsablePublicOrigin(origin: string): boolean {
  try {
    const u = new URL(origin);
    if (u.protocol !== "https:") return false;
    const host = u.hostname;
    if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return false;
    if (host.endsWith(".grok-sandbox.com") || host.endsWith(".grok.com")) return false;
    if (host === "haday.vercel.app" || host.endsWith(".vercel.app")) return false;
    return true;
  } catch {
    return false;
  }
}

const CLASS_ORIGIN = CLASS_SITE;

/** The class site only. Never the request's Host or X-Forwarded-Host. */
export function publicOrigin(): string {
  for (const raw of [env("PUBLIC_APP_URL"), env("BETTER_AUTH_URL")]) {
    if (!raw) continue;
    const origin = canonicalizeOrigin(raw);
    if (isUsablePublicOrigin(origin)) return origin;
  }
  return CLASS_ORIGIN;
}

/** Reset links always open on the class site. A request header cannot change that. */
export function passwordResetPageUrl(token: string): string {
  return `${publicOrigin()}/reset-password?token=${encodeURIComponent(token)}`;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => {
    if (ch === "&") return "&" + "amp;";
    if (ch === "<") return "&" + "lt;";
    if (ch === ">") return "&" + "gt;";
    if (ch === '"') return "&" + "quot;";
    return "&" + "#39;";
  });
}

function fromAddress(): string {
  const smtp = smtpUser();
  return env("MAIL_FROM") || env("RESEND_FROM") || (smtp ? `HaDay <${smtp}>` : "HaDay <onboarding@resend.dev>");
}

export async function sendPasswordResetMail(opts: {
  email: string;
  name: string;
  url: string;
  token: string;
}): Promise<{ sent: boolean; via: MailerVia }> {
  if (mailSendingDisabled()) {
    console.info("[mail] password reset not sent (mail disabled).");
    return { sent: false, via: "none" };
  }
  const pageUrl = passwordResetPageUrl(opts.token);
  const greeting = opts.name.trim() ? opts.name.trim() : "there";
  const subject = "Reset your HaDay password";
  const text = [
    `Hi ${greeting},`,
    "",
    "Someone asked to reset the password on this HaDay account.",
    "Open this link in the next hour to choose a new password:",
    pageUrl,
    "",
    "If you did not ask for this, you can ignore the message. Your password stays the same.",
    "",
    "— HaDay · BIBL 630",
  ].join("\n");
  const html = `<p>Hi ${escapeHtml(greeting)},</p>
<p>Someone asked to reset the password on this HaDay account. This link expires in one hour:</p>
<p><a href="${escapeHtml(pageUrl)}">Choose a new password</a></p>
<p>If you did not ask for this, ignore the message. Your password stays the same.</p>
<p>— HaDay · BIBL 630</p>`;

  try {
    const resendKey = env("RESEND_API_KEY");
    if (resendKey) {
      await sendResend({
        apiKey: resendKey,
        from: fromAddress(),
        to: opts.email,
        subject,
        text,
        html,
      });
      return { sent: true, via: "resend" };
    }
    const sendgridKey = env("SENDGRID_API_KEY");
    if (sendgridKey) {
      await sendSendgrid({
        apiKey: sendgridKey,
        from: fromAddress(),
        to: opts.email,
        subject,
        text,
        html,
      });
      return { sent: true, via: "sendgrid" };
    }
    const user = smtpUser();
    const pass = smtpPass();
    const host = smtpHostFor(user);
    if (user && pass && host) {
      await sendSmtp({
        host,
        port: Number(env("SMTP_PORT") || (host === "smtp.gmail.com" ? "465" : "587")),
        user,
        pass,
        from: fromAddress(),
        to: opts.email,
        subject,
        text,
        html,
      });
      return { sent: true, via: "smtp" };
    }
  } catch (err) {
    console.error("[mail] password reset send failed", err);
  }

  console.info(
    `[mail] password reset for ${opts.email} stored. No mailer (or send failed); course owner can copy the link from /admin.`,
  );
  return { sent: false, via: "none" };
}

export async function sendVerificationMail(opts: {
  email: string;
  name: string;
  url: string;
}): Promise<{ sent: boolean; via: MailerVia }> {
  const pageUrl = toPublicAppUrl(opts.url);
  const greeting = opts.name.trim() ? opts.name.trim() : "there";
  const subject = "Confirm your HaDay email";
  const text = [
    `Hi ${greeting},`,
    "",
    "Confirm this email to finish your HaDay account.",
    "Open this link in the next 24 hours:",
    pageUrl,
    "",
    "If you did not create a HaDay account, ignore this message.",
    "",
    "— HaDay · BIBL 630",
  ].join("\n");
  const html = `<p>Hi ${escapeHtml(greeting)},</p>
<p>Confirm this email to finish your HaDay account. This link expires in 24 hours:</p>
<p><a href="${escapeHtml(pageUrl)}">Confirm my email</a></p>
<p>If you did not create a HaDay account, ignore this message.</p>
<p>— HaDay · BIBL 630</p>`;
  const result = await sendAnyMail({ to: opts.email, subject, text, html });
  if (!result.sent && !mailSendingDisabled()) {
    console.info(
      `[mail] verification for ${opts.email} not sent (no mailer or send failed).`,
    );
  }
  return result;
}

/** Rewrite any other host onto the class site. A foreign origin is not kept. */
export function toPublicAppUrl(url: string): string {
  const origin = publicOrigin();
  try {
    const parsed = new URL(url);
    if (parsed.origin === origin) return url;
    return `${origin}${parsed.pathname}${parsed.search}`;
  } catch {
    return url;
  }
}

/** Read NODE_ENV at runtime so a production bundle cannot bake the test mailbox on. */
function runtimeNodeEnv(): string {
  const key = ["NODE", "ENV"].join("_");
  return String(process.env[key] ?? "");
}

/** Security tests set this to a temp file so they can finish email verification. */
function captureTestMailbox(opts: { to: string; subject: string; text: string }): void {
  if (runtimeNodeEnv() === "production") return;
  const path = env("HADAY_TEST_MAILBOX");
  if (!path) return;
  try {
    appendFileSync(path, `${JSON.stringify({ to: opts.to, subject: opts.subject, text: opts.text })}\n`, {
      mode: 0o600,
    });
  } catch {
    // The mailbox is a test-only harness. A write failure must not change mail delivery.
  }
}

async function sendAnyMail(opts: { to: string; subject: string; text: string; html: string }): Promise<{ sent: boolean; via: MailerVia }> {
  captureTestMailbox(opts);
  if (mailSendingDisabled()) {
    console.info("[mail] message not sent (mail disabled).");
    return { sent: false, via: "none" };
  }
  try {
    const resendKey = env("RESEND_API_KEY");
    if (resendKey) {
      await sendResend({ apiKey: resendKey, from: fromAddress(), to: opts.to, subject: opts.subject, text: opts.text, html: opts.html });
      return { sent: true, via: "resend" };
    }
    const sendgridKey = env("SENDGRID_API_KEY");
    if (sendgridKey) {
      await sendSendgrid({ apiKey: sendgridKey, from: fromAddress(), to: opts.to, subject: opts.subject, text: opts.text, html: opts.html });
      return { sent: true, via: "sendgrid" };
    }
    const user = smtpUser();
    const pass = smtpPass();
    const host = smtpHostFor(user);
    if (user && pass && host) {
      await sendSmtp({
        host,
        port: Number(env("SMTP_PORT") || (host === "smtp.gmail.com" ? "465" : "587")),
        user,
        pass,
        from: fromAddress(),
        to: opts.to,
        subject: opts.subject,
        text: opts.text,
        html: opts.html,
      });
      return { sent: true, via: "smtp" };
    }
  } catch (err) {
    console.error("[mail] send failed", err);
  }
  return { sent: false, via: "none" };
}

/** Every blog comment is copied here. The address is not taken from the request. */
export const BLOG_COMMENT_INBOX = "HaDay.assistant@mail.grokbot.com";

export async function sendBlogCommentMail(opts: {
  postTitle: string;
  postUrl: string;
  author: string;
  accountEmail: string | null;
  body: string;
}): Promise<{ sent: boolean; via: MailerVia }> {
  const title = opts.postTitle.replace(/\s+/g, " ").trim().slice(0, 140) || "a blog post";
  const who = opts.accountEmail ? `${opts.author} (${opts.accountEmail})` : opts.author;
  const subject = `Blog comment: ${title}`.slice(0, 180);
  const text = [
    `A comment was posted on “${title}”.`,
    opts.postUrl,
    "",
    `From ${who}`,
    "",
    opts.body,
  ].join("\n");
  const html = `<p>A comment was posted on “${escapeHtml(title)}”.</p>
<p><a href="${escapeHtml(opts.postUrl)}">${escapeHtml(opts.postUrl)}</a></p>
<p>From ${escapeHtml(who)}</p>
<p style="white-space:pre-wrap">${escapeHtml(opts.body)}</p>`;
  const result = await sendAnyMail({ to: BLOG_COMMENT_INBOX, subject, text, html });
  if (!result.sent) console.info("[mail] blog comment was saved on the post, but the assistant inbox was not mailed.");
  return result;
}

async function sendResend(opts: {
  apiKey: string;
  from: string;
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<void> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${opts.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: opts.from,
      to: [opts.to],
      subject: opts.subject,
      text: opts.text,
      html: opts.html,
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Resend ${res.status}: ${body.slice(0, 300)}`);
  }
}

async function sendSendgrid(opts: {
  apiKey: string;
  from: string;
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<void> {
  const fromMatch = opts.from.match(/^(.*)<([^>]+)>$/);
  const from = fromMatch
    ? { name: fromMatch[1].trim().replace(/^"|"$/g, ""), email: fromMatch[2].trim() }
    : { email: opts.from };
  const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${opts.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: opts.to }] }],
      from,
      subject: opts.subject,
      content: [
        { type: "text/plain", value: opts.text },
        { type: "text/html", value: opts.html },
      ],
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`SendGrid ${res.status}: ${body.slice(0, 300)}`);
  }
}

async function sendSmtp(opts: {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<void> {
  const mod = (await import("nodemailer")) as unknown as {
    createTransport?: (opts: Record<string, unknown>) => { sendMail: (opts: Record<string, unknown>) => Promise<unknown> };
    default?: {
      createTransport: (opts: Record<string, unknown>) => { sendMail: (opts: Record<string, unknown>) => Promise<unknown> };
    };
  };
  const createTransport = mod.createTransport ?? mod.default?.createTransport;
  if (!createTransport) throw new Error("nodemailer createTransport missing");
  const transporter = createTransport({
    host: opts.host,
    port: opts.port,
    secure: opts.port === 465,
    auth: { user: opts.user, pass: opts.pass },
  });
  await transporter.sendMail({
    from: opts.from,
    to: opts.to,
    subject: opts.subject,
    text: opts.text,
    html: opts.html,
  });
}
