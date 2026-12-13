import nodemailer from "nodemailer";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { data } from "../../../lib";

export type Enquiry = {
  name: string;
  email: string;
  topic: string;
  kind: string;
  message: string;
};
type Message = {
  to: string;
  replyTo: string;
  subject: string;
  text: string;
  html: string;
};
export function configured() {
  return Boolean(
    (process.env.SMTP_USER && process.env.SMTP_PASS) ||
    (process.env.MAIL_FROM && process.env.RESEND_API_KEY),
  );
}
function escape(s: string) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
function format(reference: string, title: string, lines: string[]) {
  const content = lines
    .map(
      (s) =>
        '<p style="margin:0 0 20px;line-height:1.7;overflow-wrap:anywhere">' +
        escape(s).replaceAll("\n", "<br>") +
        "</p>",
    )
    .join("");
  return {
    text: [
      "SARG ARCHITECT",
      title,
      reference,
      ...lines,
      data.address,
      data.email,
    ].join("\n\n"),
    html: `<!doctype html><html lang="en"><body style="margin:0;background:#ebe9e1;font:16px Arial,sans-serif;color:#262921"><div style="max-width:580px;margin:24px auto;background:#fffdf8"><div style="padding:28px 30px"><img src="cid:studio@sargarchitects.design" width="148" alt="Sarg Architect" /></div><div style="padding:32px 30px;background:#242820;color:#faf7ef"><div style="font-size:12px;letter-spacing:2px;color:#e4cfab">${reference}</div><h1 style="margin:18px 0 0;font:normal 36px Georgia,serif">${escape(title)}</h1></div><div style="padding:32px 30px 10px">${content}</div><div style="padding:20px 30px 32px;border-top:1px solid #dad5c7;font-size:13px;line-height:1.8">Sarg Architect · Ahmedabad Studio<br>${escape(data.address)}<br><a style="color:#36432c" href="mailto:${data.email}">${data.email}</a></div></div></body></html>`,
  };
}
export function messages(e: Enquiry, ref: string): Message[] {
  return [
    {
      to: data.email,
      replyTo: e.email,
      subject: ref + " · " + e.kind + " · " + e.topic,
      ...format(ref, "New studio enquiry", [
        e.kind + " · " + e.topic,
        e.name + "\n" + e.email,
        e.message,
        "Reply to this email to contact the enquirer.",
      ]),
    },
    {
      to: e.email,
      replyTo: data.email,
      subject: "Sarg Architect · We received your enquiry · " + ref,
      ...format(ref, "Thank you for getting in touch.", [
        "We’ve received your " +
          e.kind.toLowerCase() +
          " about " +
          e.topic +
          ". Our Ahmedabad studio will review your request and reply by email.",
        "If you requested a meeting, please wait for a confirmed date and time before visiting.",
        "To add a detail, reply to this email and keep the reference in the subject. If you didn’t contact us, you can disregard this message.",
      ]),
    },
  ];
}
export async function deliver(e: Enquiry) {
  const reference = "SARG-" + randomUUID().slice(0, 8).toUpperCase();
  const [studio, visitor] = messages(e, reference);
  const logo = await readFile(path.join(process.cwd(), "public", "brand.png"));
  const user = process.env.SMTP_USER,
    pass = process.env.SMTP_PASS;
  const smtp =
    user && pass
      ? nodemailer.createTransport({
          host: "smtp.hostinger.com",
          secure: true,
          port: 465,
          auth: { user, pass },
          connectionTimeout: 10000,
          greetingTimeout: 10000,
          socketTimeout: 15000,
          disableFileAccess: true,
          disableUrlAccess: true,
        })
      : null;
  async function send(m: Message) {
    if (smtp && user) {
      const result = await smtp.sendMail({
        ...m,
        from: { name: "Sarg Architect", address: user },
        attachments: [
          {
            filename: "sarg.png",
            content: logo,
            cid: "studio@sargarchitects.design",
          },
        ],
      });
      if (!result.accepted.length) throw Error("Recipient rejected");
    } else {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        signal: AbortSignal.timeout(10000),
        headers: {
          Authorization: "Bearer " + process.env.RESEND_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.MAIL_FROM,
          to: [m.to],
          reply_to: m.replyTo,
          subject: m.subject,
          text: m.text,
          html: m.html,
          attachments: [
            {
              filename: "sarg.png",
              content: logo.toString("base64"),
              content_id: "studio@sargarchitects.design",
            },
          ],
        }),
      });
      if (!r.ok) throw Error("Delivery failed");
    }
  }
  await send(studio);
  let confirmation = true;
  try {
    await send(visitor);
  } catch {
    confirmation = false;
    console.warn("Confirmation email failed", reference);
  }
  return { ok: true, reference, confirmation };
}
