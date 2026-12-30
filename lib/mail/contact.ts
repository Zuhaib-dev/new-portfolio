import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";

const ownerAddress = "zuhaibrashid01@gmail.com";
const site = "https://zuhaib-dev.vercel.app";

const line = z
  .string()
  .trim()
  .regex(/^[^\r\n\u0000-\u001f\u007f]*$/);
export const contactSchema = z.object({
  name: line.min(1).max(80),
  email: line.email().max(254),
  subject: line.max(150).optional().default(""),
  message: z.string().trim().min(1).max(500),
});
type Contact = z.infer<typeof contactSchema>;

const assets = [
  { filename: "lake.jpg", cid: "lake@zuhaib", contentType: "image/jpeg" },
  { filename: "portrait.png", cid: "portrait@zuhaib", contentType: "image/png" },
  { filename: "monogram.png", cid: "mark@zuhaib", contentType: "image/png" },
];

// Read local files once per warm process. Buffers are reusable across both sends.
let images: Promise<Array<(typeof assets)[number] & { content: Buffer }>> | undefined;
export function inlineImages() {
  images ??= Promise.all(
    assets.map(async (asset) => ({
      ...asset,
      content: await readFile(join(process.cwd(), "public/mail", asset.filename)),
    })),
  ).catch((error) => {
    images = undefined;
    throw error;
  });
  return images;
}

function escape(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const colors = {
  paper: "#060607",
  ink: "#f5f5f6",
  soft: "#c7c7cf",
  muted: "#aaaab4",
  rule: "#2b2b31",
  accent: "#a9b7ff",
};
const sans = "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif";
const serif = "'Playfair Display', Georgia, 'Times New Roman', serif";
const table = 'role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"';
const hairline = "1px dashed " + colors.rule;
const textStyle = `font:normal 16px/26px ${sans};color:${colors.soft};margin:0;`;
const detail = `font:normal 13px/20px ${sans};color:${colors.muted};margin:0;`;
const link = `color:${colors.accent};text-decoration:underline;text-underline-offset:3px;`;
function frame(title: string, preview: string, content: string) {
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark">
<title>${escape(title)}</title>
<style>
@font-face{font-family:Inter;font-style:normal;font-weight:100 900;src:url('${site}/mail/inter.woff2') format('woff2')}
@font-face{font-family:'Playfair Display';font-style:italic;font-weight:400 900;src:url('${site}/mail/playfair-italic.woff2') format('woff2')}
@media only screen and (max-width:520px){
  .shell{padding:0!important}.pad{padding-left:20px!important;padding-right:20px!important}
  .identity{font-size:21px!important}.headline{font-size:30px!important;line-height:37px!important}
  .mark{width:33px!important}.brand{width:50px!important}.portrait{width:49px!important;height:49px!important}
}
</style></head>
<body style="margin:0;padding:0;background:#101012;-webkit-text-size-adjust:100%;font-family:${sans}">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${escape(preview)}</div>
<table ${table} bgcolor="#101012"><tr><td class="shell" style="padding:32px 12px" align="center">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table ${table} bgcolor="${colors.paper}" style="max-width:600px;table-layout:fixed;background:${colors.paper};color:${colors.ink};border:1px solid ${colors.rule};border-collapse:collapse">
  <tr><td><img src="cid:lake@zuhaib" width="600" alt="" style="display:block;width:100%;height:auto;border:0"></td></tr>
  <tr><td class="pad" style="padding:20px 32px;border-bottom:${hairline}">
    <table ${table}><tr>
      <td width="58" class="brand"><img class="portrait" width="56" height="56" src="cid:portrait@zuhaib" alt="" style="display:block;background:#fff;border-radius:9px"></td>
      <td style="padding-left:13px"><p class="identity" style="margin:0;color:${colors.ink};font:italic 550 25px/31px ${serif}">Zuhaib Rashid</p>
        <p style="margin:3px 0 0;color:${colors.accent};font:normal 13px/19px ${sans}">Full Stack Engineer</p></td>
      <td align="right" width="44"><img class="mark" width="44" src="cid:mark@zuhaib" alt="" style="display:block;border-radius:7px"></td>
    </tr></table>
  </td></tr>
  <tr><td class="pad" style="padding:30px 32px 32px;overflow-wrap:anywhere;word-break:break-word">
    ${content}
  </td></tr>
  <tr><td class="pad" style="padding:20px 32px;border-top:${hairline}">
    <p style="${detail}"><a style="${link}" href="${site}">Portfolio</a> &nbsp; · &nbsp; <a style="${link}" href="https://github.com/Zuhaib-dev">GitHub</a> &nbsp; · &nbsp; <a style="${link}" href="https://www.linkedin.com/in/zuhaib-rashid-661345318/">LinkedIn</a> &nbsp; · &nbsp; <a style="${link}" href="https://x.com/xuhaib_x9">X</a></p>
    <p style="${detail}margin-top:8px">Zuhaib Rashid &nbsp;·&nbsp; Srinagar, Kashmir</p>
  </td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
}

function heading(title: string) {
  return `<h1 class="headline" style="margin:0 0 17px;color:${colors.ink};font:italic 550 36px/44px ${serif};letter-spacing:-.7px">${escape(title)}</h1>`;
}
function action(url: string, label: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px"><tr>
    <td bgcolor="#f5f5f6" style="border-radius:28px;mso-padding-alt:13px 22px">
    <a href="${escape(url)}" style="display:inline-block;padding:13px 22px;color:#101012;text-decoration:none;font:600 14px/20px ${sans}">${label} &nbsp;↗</a></td>
  </tr></table>`;
}

export function contactEmails(data: Contact, from: string, now = new Date()) {
  const { name, email, subject, message } = data;
  const when =
    new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(now) + " IST";
  const ownerSubject = subject ? `${name} — ${subject}` : `Message from ${name}`;
  const replyUrl =
    "mailto:" +
    encodeURIComponent(email).replace("%40", "@") +
    "?subject=" +
    encodeURIComponent("Re: " + (subject || "Your message"));
  const owner = {
    from: { name: "Zuhaib Rashid · Portfolio", address: from },
    to: ownerAddress,
    replyTo: { name, address: email },
    subject: ownerSubject,
    text: [
      `From: ${name} <${email}>`,
      when,
      subject && "Subject: " + subject,
      "",
      message,
      "",
      "Reply to this email to reach " + name + ".",
    ].join("\n"),
    html: frame(
      ownerSubject,
      `New portfolio message from ${name} · ${when}`,
      `
      <p style="${detail}margin-bottom:9px">Portfolio message &nbsp;·&nbsp; ${when}</p>
      ${heading(subject || "New message")}
      <p style="${textStyle}"><strong style="color:${colors.ink}">${escape(name)}</strong><br>
        <a href="${escape(replyUrl)}" style="${link}">${escape(email)}</a></p>
      <div style="margin-top:24px;padding:2px 0 2px 18px;border-left:2px solid ${colors.accent}">
        <p style="${textStyle}">${escape(message).replace(/\r\n?|\n/g, "<br>")}</p>
      </div>
      ${action(replyUrl, "Reply to sender")}
    `,
    ),
  };

  // Keep the receipt independent of submitted text so it cannot relay arbitrary content.
  const receiptSubject = "I got your message — Zuhaib Rashid";
  const intro =
    "Thanks for getting in touch. Your note is in my inbox. I usually reply within 24 hours.";
  const followUp = "Forgot a detail? Reply to this email and it’ll come straight to me.";
  const receipt = {
    from: { name: "Zuhaib Rashid", address: from },
    to: email,
    replyTo: ownerAddress,
    subject: receiptSubject,
    headers: { "Auto-Submitted": "auto-replied", "X-Auto-Response-Suppress": "All" },
    text: [intro, followUp, "Zuhaib", "Received " + when, "My work: " + site + "/projects"].join(
      "\n\n",
    ),
    html: frame(
      receiptSubject,
      "Your note reached me. You can reply here to add details.",
      `
      ${heading("I got your message.")}
      <p style="${textStyle}">${intro}</p>
      <p style="${textStyle}margin-top:15px">${followUp}</p>
      <p style="font:italic 550 22px/30px ${serif};color:${colors.ink};margin:18px 0 0">Zuhaib</p>
      ${action(site + "/projects", "View my projects")}
      <p style="${detail}margin-top:23px">Received ${when}</p>
    `,
    ),
  };
  return { owner, receipt };
}

type Mail = ReturnType<typeof contactEmails>;
type Outgoing = (Mail["owner"] | Mail["receipt"]) & {
  attachments: Awaited<ReturnType<typeof inlineImages>>;
};

export async function deliverContact(
  data: Contact,
  from: string,
  send: (mail: Outgoing) => Promise<unknown>,
) {
  const { owner, receipt } = contactEmails(data, from);
  const attachments = await inlineImages();
  // The original message must be accepted before acknowledging it to the visitor.
  await send({ ...owner, attachments });
  try {
    await send({ ...receipt, attachments });
    return { confirmed: true };
  } catch {
    return { confirmed: false };
  }
}
