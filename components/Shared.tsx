import Link from "next/link";
import { serviceImage } from "../content/expertise";
import { collection } from "../content/collection";
import {
  articleCover,
  entries,
  base,
  data,
  services,
  pair,
  articles,
  img,
} from "../lib";
import { Arrow } from "./Ui";
export function meta(id: string) {
  const study = collection.find((p) => "projects/" + p.slug === id);
  const [name, description] = entries[id],
    title =
      name +
      (study ? " · " + study.style + " concept" : "") +
      (id.startsWith("services/") ? " in Ahmedabad" : "") +
      " | " +
      data.name;
  const i = data.projects.findIndex((p) => "projects/" + p.slug === id);
  const service = services.find((s) => "services/" + s[0] === id);
  const visual = service ? serviceImage(service) : undefined;
  const article = articles.find((a) => "insights/" + a.slug === id);
  const image = article
    ? articleCover(article)
    : (visual?.src ?? (i >= 0 ? img(i) : "/share.jpg"));
  return {
    title,
    description,
    alternates: { canonical: "/" + id },
    openGraph: {
      title,
      description,
      url: "/" + id,
      siteName: data.name,
      images: [
        {
          url: image,
          alt: article
            ? "Illustration for " + article.title
            : i >= 0
              ? data.projects[i].alt
              : (visual?.alt ?? "Sarg Architect · Canopy House concept"),
        },
      ],
    },
    twitter: {
      card: "summary_large_image" as const,
      title,
      description,
      images: [image],
    },
  };
}
export function ServiceList() {
  return (
    <div className="list">
      {services.map(([slug, n]) => (
        <Link key={slug} href={"/services/" + slug}>
          {n}
          <Arrow />
        </Link>
      ))}
    </div>
  );
}
export function crumbs(id: string) {
  return [
    "",
    ...(id.includes("/") ? [id.split("/")[0]] : []),
    ...(id ? [id] : []),
  ];
}
export function Schema({ id }: { id: string }) {
  const [name, description] = entries[id],
    url = base + "/" + id,
    org = { "@id": base + "/#studio" },
    site = { "@id": base + "/#site" },
    q = pair(id);
  const a = articles.find((a) => "insights/" + a.slug === id),
    p = data.projects.findIndex((p) => "projects/" + p.slug === id);
  const graph: unknown[] = [
    {
      ...org,
      "@type": data.address
        ? ["Organization", "LocalBusiness", "ProfessionalService"]
        : "Organization",
      name: data.name,
      alternateName: "Sarg Architects & Design",
      url: base,
      logo: base + "/logo.svg",
      sameAs: [data.profile],
      hasMap: data.map,
      image: base + "/share.jpg",
      areaServed: "Ahmedabad, Gujarat, India",
      email: data.email,
      telephone: data.phone || undefined,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "Enquiries",
        email: data.email,
      },
      address: {
        "@type": "PostalAddress",
        streetAddress: data.address.split(", Ahmedabad")[0],
        postalCode: "380015",
        addressLocality: data.city,
        addressRegion: "Gujarat",
        addressCountry: "IN",
      },
    },
    { ...site, "@type": "WebSite", url: base, name: data.name, publisher: org },
    {
      "@type": q.length
        ? "FAQPage"
        : id === "contact"
          ? "ContactPage"
          : id === "about"
            ? "AboutPage"
            : id === "gallery"
              ? "ImageGallery"
              : ["services", "projects", "insights"].includes(id)
                ? "CollectionPage"
                : "WebPage",
      name,
      description,
      url,
      isPartOf: site,
      mainEntity: q.length
        ? q.map(([name, text]) => ({
            "@type": "Question",
            name,
            acceptedAnswer: { "@type": "Answer", text },
          }))
        : undefined,
    },
  ];
  if (id)
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: crumbs(id).map((k, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: k ? entries[k][0] : "Home",
        item: base + "/" + k,
      })),
    });
  if (id === "insights")
    graph.push({
      "@type": "ItemList",
      name,
      itemListElement: articles.map((a, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: a.title,
        url: base + "/insights/" + a.slug,
      })),
    });
  if (id === "services")
    graph.push({
      "@type": "ItemList",
      name,
      itemListElement: services.map(([slug, n], i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: n,
        url: base + "/services/" + slug,
      })),
    });
  if (id === "projects")
    graph.push({
      "@type": "ItemList",
      itemListElement: [
        ...data.projects.slice(4),
        ...data.projects.slice(0, 4),
      ].map((project, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: project.name,
        url: base + "/projects/" + project.slug,
      })),
    });
  const concept = collection.find((item) => "projects/" + item.slug === id);
  if (p >= 0)
    graph.push({
      "@type": "CreativeWork",
      name,
      description,
      genre: concept?.style ?? "Illustrative concept",
      abstract: concept?.detail,
      about: concept?.amenities.map((name) => ({ "@type": "Thing", name })),
      isPartOf: { "@type": "CollectionPage", url: base + "/projects" },
      creator: org,
      keywords: data.projects[p].materials,
      url,
      image: {
        "@type": "ImageObject",
        contentUrl: base + img(p),
        caption: data.projects[p].alt,
      },
    });
  if (a)
    graph.push({
      "@type": "BlogPosting",
      headline: name,
      description,
      url,
      author: org,
      publisher: org,
      datePublished: a.date,
      dateModified: a.date,
      articleSection: a.topic,
      inLanguage: "en-IN",
      image: base + articleCover(a),
    });
  if (id.startsWith("services/"))
    graph.push({
      "@type": "Service",
      name,
      description,
      url,
      provider: org,
      areaServed: data.city,
    });
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": graph,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
