import { z } from "zod";
import { existsSync, readFileSync } from "node:fs";
const load = (f) => JSON.parse(readFileSync("content/" + f + ".json", "utf8"));
const text = z.string().trim().min(1),
  slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  pair = z.tuple([text, text]);
const studio = z
  .object({
    name: text,
    email: z.email(),
    city: text,
    phone: z.string().regex(/^(\+[1-9]\d{7,14})?$/),
    whatsapp: z.string().regex(/^(\d{8,15})?$/),
    address: z.string(),
    map: z.union([z.literal(""), z.url({ protocol: /^https$/ })]),
    profile: z.url({ protocol: /^https$/ }),
    nav: z.record(text, z.string().regex(/^\/(?!\/)/)),
    team: z.array(z.object({ name: text, role: text })),
    headline: pair,
    projects: z
      .array(
        z.object({
          name: text,
          slug,
          alt: text,
          idea: text,
          materials: text,
          detail: text,
          category: text,
          service: slug,
          rooms: z.array(text).length(4),
        }),
      )
      .min(4),
    services: z.array(
      z.tuple([
        slug,
        text,
        text,
        text,
        text,
        text,
        text,
        z.int().nonnegative(),
      ]),
    ),
    process: z.array(pair),
    faq: z.array(pair),
  })
  .parse(load("studio"));
const articles = z
  .array(
    z.object({
      slug,
      title: text,
      topic: text,
      project: z.int().nonnegative(),
      intro: text,
      date: z.iso.date(),
      sections: z.array(pair).min(1),
    }),
  )
  .parse(load("insights"));
z.record(slug, pair).parse(load("pages"));
for (const p of studio.projects) {
  if (
    !existsSync("public/" + p.slug + ".webp") ||
    !studio.services.some((s) => s[0] === p.service)
  )
    throw Error("Check image and service for " + p.slug);
}
for (const group of [
  studio.services.map((s) => s[0]),
  studio.projects.map((p) => p.slug),
  articles.map((a) => a.slug),
])
  if (new Set(group).size !== group.length) throw Error("Duplicate slug");
for (const id of [
  ...studio.services.map((s) => s[7]),
  ...articles.map((a) => a.project),
])
  if (!studio.projects[id]) throw Error("Check project index " + id);
console.log("Content validated");
