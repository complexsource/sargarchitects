import { z } from "zod";
import { base, data, services } from "../../../lib";
import { createHash } from "node:crypto";
const schema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2)
      .max(90)
      .regex(/^[^\r\n]+$/),
    email: z.email().max(200),
    message: z.string().trim().min(10).max(1800),
    website: z.literal(""),
    topic: z.enum([
      "General enquiry",
      ...services.map((s) => s[1]),
      ...data.projects.map((p) => p.name),
    ]),
    kind: z.enum(["Consultation", "Project enquiry"]),
  })
  .strict();
const limits = new Map<string, { until: number; count: number }>();
const error = (status: number) => Response.json({ ok: false }, { status });
export async function POST(req: Request) {
  if (
    req.headers.get("origin") !== base ||
    req.headers.get("content-type") !== "application/json"
  )
    return error(403);
  const size = Number(req.headers.get("content-length"));
  if (!size || size > 12000) return error(413);
  const now = Date.now();
  for (const [key, val] of limits) if (val.until < now) limits.delete(key);
  const ip = createHash("sha256")
    .update(
      req.headers
        .get(process.env.TRUSTED_IP_HEADER || "x-forwarded-for")
        ?.split(",")[0] || "shared",
    )
    .digest("hex");
  const limit = limits.get(ip) || { until: now + 600000, count: 0 };
  if (limits.size >= 10000 || ++limit.count > 5) return error(429);
  limits.set(ip, limit);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return error(400);
  const { name, email, topic, kind, message } = parsed.data;
  if (!process.env.RESEND_API_KEY || !process.env.MAIL_FROM) return error(503);
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(10000),
      headers: {
        Authorization: "Bearer " + process.env.RESEND_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.MAIL_FROM,
        to: [data.email],
        reply_to: email,
        subject: "Sarg Architect | " + kind + " · " + topic,
        text: [
          "SARG ARCHITECT",
          kind + " · " + topic,
          "From " + name + " <" + email + ">",
          message,
          "Reply to this message to contact the enquirer.",
        ].join("\n\n"),
      }),
    });
    return r.ok ? Response.json({ ok: true }) : error(502);
  } catch {
    return error(502);
  }
}
