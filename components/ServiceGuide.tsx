import Link from "next/link";
import Image from "next/image";
import { briefs, projectServices, serviceImage } from "../content/expertise";
import { articles, data, services } from "../lib";
import { Arrow } from "./Ui";

export function RelatedServices({ slug }: { slug: string }) {
  const reads: Record<string, string> = {
    "canopy-house": "bungalow-area",
    "arc-residence": "narrow-plan",
    "earth-gallery": "two-routes",
    "still-garden": "courtyard-rain",
    "saffron-fold": "multigenerational-home",
    "fir-and-frost": "timber-finishes",
    "salt-arcade": "balcony-depth",
    "northlight-works": "retail-threshold",
    "rain-loom": "home-office",
    "dune-vessels": "stone-samples",
  };
  const guide = articles.find((a) => a.slug === reads[slug]);
  return (
    <div className="relatedWork">
      <small>Related services</small>
      <div>
        {projectServices(slug).map(([id, name]) => (
          <Link key={id} href={"/services/" + id} className="line">
            {name}
            <Arrow />
          </Link>
        ))}
      </div>
      {guide && (
        <p>
          Studio reading ·{" "}
          <Link href={"/insights/" + guide.slug}>{guide.title}</Link>
        </p>
      )}
    </div>
  );
}
export function MeetingGuide({
  service: s,
}: {
  service: (typeof services)[number];
}) {
  const image = serviceImage(s);
  const project = image.src.startsWith("/services/")
    ? data.projects[0]
    : data.projects[s[7]];
  return (
    <>
      <figure className="scopePhoto">
        <Image
          src={image.src}
          width={1440}
          height={960}
          sizes="90vw"
          alt={image.alt}
          preload
        />
        <figcaption className="between">
          <small>{image.caption} · Concept</small>
          <Link href={"/projects/" + project.slug} className="line">
            Take the walkthrough <Arrow />
          </Link>
        </figcaption>
      </figure>
      <div className="scopeGrid">
        <div>
          <small>01 / Design approach</small>
          <h2>{s[1]}</h2>
          <p>{s[3]}</p>
          <h3>Typical deliverables</h3>
          <p>{s[4]}</p>
        </div>
        <aside>
          <small>02 / Your first meeting</small>
          <h3>What to bring</h3>
          <ul>
            {briefs[s[0]].map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p>
            Bring what you have. We’ll agree on the drawings, specialist input,
            fees and timing in a written proposal.
          </p>
          <Link
            href={"/contact?topic=" + encodeURIComponent(s[1])}
            className="pill dark"
          >
            Request a consultation <Arrow />
          </Link>
        </aside>
      </div>
    </>
  );
}
export function StartGuide() {
  return (
    <div className="startGuide">
      <div>
        <small>Planning a project</small>
        <h2>Start with an ordinary day.</h2>
      </div>
      <div>
        <p>
          Where does everyone pause when they arrive home? Which room empties
          out on a hot afternoon? Write down three moments that work well and
          three you would change. That’s enough to start a design brief.
        </p>
        <Link className="line" href="/insights/brief-an-architect">
          How to write your brief <Arrow />
        </Link>
        <Link className="line" href="/planning">
          Open planning tools <Arrow />
        </Link>
      </div>
    </div>
  );
}
