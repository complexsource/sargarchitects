import { configured, deliver } from "./mail";
export function GET() {
  return Response.json(
    { enabled: configured() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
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
    req.headers.get("origin") !== (process.env.ENQUIRY_ORIGIN || base) ||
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
  if (!configured()) return error(503);
  const duplicateKey =
    "request-" +
    createHash("sha256").update(JSON.stringify(parsed.data)).digest("hex");
  const addressKey =
    "email-" +
    createHash("sha256").update(parsed.data.email.toLowerCase()).digest("hex");
  if (limits.has(duplicateKey)) return error(409);
  const address = limits.get(addressKey) || { until: now + 600000, count: 0 };
  if (++address.count > 3) return error(429);
  limits.set(addressKey, address);
  limits.set(duplicateKey, { until: now + 90000, count: 1 });
  try {
    return Response.json(await deliver(parsed.data));
  } catch {
    limits.delete(duplicateKey);
    return error(502);
  }
}
