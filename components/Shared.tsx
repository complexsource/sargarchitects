import { places, toolsIndex } from "../content/places";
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
  studioPreview,
} from "../lib";
import { Arrow } from "./Ui";
export function meta(id: string) {
  const study = collection.find((p) => "projects/" + p.slug === id);
  const area = places.find((p) => "ahmedabad/" + p.slug === id);
  const [name, description] = entries[id],
    title =
      ((
        {
          about: "Architecture & Interior Design Studio in Ahmedabad",
          contact: "Contact Our Ahmedabad Architecture Studio",
          services: "Architecture & Interior Design Services in Ahmedabad",
          gallery: "Architectural Renders & Interior Gallery",
          projects: "Architectural Projects & 3D Walkthroughs",
          insights: "Architecture & Interior Design Guides",
          process: "Architectural Design Process",
          faq: "Architect Fees, Planning & Design FAQs",
          ahmedabad: "Architects in Ahmedabad · Prahlad Nagar Studio",
        } as Record<string, string>
      )[id] || (area ? area.name + ", Ahmedabad · " + area.title : name)) +
      (study ? " · " + study.style + " concept" : "") +
      (id.startsWith("services/") ? " in Ahmedabad" : "") +
      " | " +
      data.name;
  const i = data.projects.findIndex((p) => "projects/" + p.slug === id);
  const service = services.find((s) => "services/" + s[0] === id);
  const visual = service ? serviceImage(service) : undefined;
  const article = articles.find((a) => "insights/" + a.slug === id);
  const tool = toolsIndex.find((t) => "planning/" + t[0] === id);
  const photo = area?.image ?? tool?.[3];
  const image =
    photo !== undefined
      ? img(photo)
      : article
        ? articleCover(article)
        : (visual?.src ?? (i >= 0 ? img(i) : studioPreview));
  const preview = {
    url: base + image,
    type: image.endsWith(".webp") ? "image/webp" : "image/jpeg",
    ...(image === studioPreview ? { width: 1200, height: 630 } : {}),
    alt:
      photo !== undefined
        ? data.projects[photo].alt
        : article
          ? "Illustration for " + article.title
          : i >= 0
            ? data.projects[i].alt
            : (visual?.alt ??
              "Canopy House concept at sunset with a shaded terrace and garden pool"),
  };
  return {
    title,
    description,
    robots: {
      index: true,
      follow: true,
      "max-image-preview": "large" as const,
    },
    alternates: { canonical: "/" + id },
    openGraph: {
      title,
      description,
      url: "/" + id,
      siteName: data.name,
      locale: "en_IN",
      ...(article
        ? {
            type: "article" as const,
            publishedTime: article.date,
            section: article.topic,
          }
        : { type: "website" as const }),
      images: [preview],
    },
    twitter: {
      card: "summary_large_image" as const,
      title,
      description,
      images: [preview],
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
  const preview = meta(id).openGraph.images[0];
  const [name, description] = entries[id],
    url = base + "/" + id,
    org = { "@id": base + "/#studio" },
    site = { "@id": base + "/#site" },
    q = pair(id);
  const a = articles.find((a) => "insights/" + a.slug === id),
    p = data.projects.findIndex((p) => "projects/" + p.slug === id);
  const area = places.find((p) => "ahmedabad/" + p.slug === id);
  const graph: unknown[] = [
    {
      ...org,
      "@type": data.address
        ? ["Organization", "LocalBusiness", "ProfessionalService"]
        : "Organization",
      name: data.name,
      alternateName: "Sarg",
      description: data.intro,
      knowsAbout: services.map((s) => s[1]),
      hasOfferCatalog: { "@id": base + "/services#catalog" },
      url: base,
      logo: base + "/brand.png",
      sameAs: [data.profile],
      hasMap: data.map,
      geo: { "@type": "GeoCoordinates", ...data.buildingPin },
      image: base + studioPreview,
      areaServed: {
        "@type": "City",
        name: "Ahmedabad",
        containedInPlace: { "@type": "State", name: "Gujarat" },
      },
      email: data.email,
      telephone: data.phone || undefined,
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ],
        opens: "09:00",
        closes: "21:00",
      },
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "Enquiries",
        telephone: data.phone,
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
    {
      ...site,
      "@type": "WebSite",
      url: base,
      name: data.name,
      alternateName: "Sarg",
      inLanguage: "en-IN",
      publisher: org,
    },
    {
      "@type": q.length
        ? "FAQPage"
        : id === "contact"
          ? "ContactPage"
          : id === "about"
            ? "AboutPage"
            : id === "gallery"
              ? "ImageGallery"
              : ["services", "projects", "insights", "planning"].includes(id)
                ? "CollectionPage"
                : "WebPage",
      name,
      description,
      url,
      isPartOf: site,
      "@id": url + "#page",
      primaryImageOfPage: {
        "@type": "ImageObject",
        "@id": url + "#primary-image",
        url: preview.url,
        contentUrl: preview.url,
        caption: preview.alt,
        width: preview.width,
        height: preview.height,
      },
      inLanguage: "en-IN",
      publisher: org,
      ...(area
        ? {
            about: {
              "@type": "Place",
              name: area.name + ", Ahmedabad, Gujarat, India",
            },
          }
        : {}),
      mainEntity: q.length
        ? q.map(([name, text]) => ({
            "@type": "Question",
            name,
            acceptedAnswer: { "@type": "Answer", text },
          }))
        : a || p >= 0
          ? { "@id": url + "#work" }
          : id === "ahmedabad" || id === "about" || id === "contact"
            ? org
            : undefined,
    },
  ];
  if (area)
    graph.push({
      "@type": "Question",
      name: area.question,
      acceptedAnswer: { "@type": "Answer", text: area.answer },
      isPartOf: { "@id": url + "#page" },
    });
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
  if (id === "planning" || id === "ahmedabad")
    graph.push({
      "@type": "ItemList",
      name,
      itemListElement: Object.keys(entries)
        .filter((x) => x.startsWith(id + "/"))
        .map((k, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: entries[k][0],
          url: base + "/" + k,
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
      "@id": base + "/services#catalog",
      "@type": ["ItemList", "OfferCatalog"],
      name,
      itemListElement: services.map(([slug, n], i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: n,
        url: base + "/services/" + slug,
        item: {
          "@type": "Service",
          "@id": base + "/services/" + slug + "#service",
          name: n,
          provider: org,
          url: base + "/services/" + slug,
        },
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
      "@id": url + "#work",
      mainEntityOfPage: { "@id": url + "#page" },
      creativeWorkStatus: "Concept design",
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
      "@id": url + "#work",
      articleBody: a.sections
        .map(([heading, text]) => heading + "\n" + text)
        .join("\n\n"),
      headline: name,
      mainEntityOfPage: { "@id": url + "#page" },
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
      "@id": url + "#service",
      mainEntityOfPage: { "@id": url + "#page" },
      image:
        base +
        serviceImage(services.find((s) => "services/" + s[0] === id)!).src,
      name,
      description,
      url,
      provider: org,
      serviceType: name,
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
