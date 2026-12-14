import Link from "next/link";
import Image from "next/image";
import { data, articles, articleCover } from "../lib";
import { StudioMap } from "./Consent";
import { ArticleLinks } from "./Local";
import { Arrow, Form } from "./Ui";
export function Visit({ local = false }: { local?: boolean }) {
  return (
    <>
      <div className="visit duet">
        <StudioMap />
        <div>
          <small>Sarg Architect – Ahmedabad Studio</small>
          <h2>Meet in Prahlad Nagar</h2>
          <address>
            {data.address
              .split(/(?<=,) (?=near |Corporate Road|Ahmedabad,)/)
              .map((line, i) => (
                <span key={line}>
                  {i === 0 ? <strong>{line}</strong> : line}{" "}
                </span>
              ))}
          </address>
          <p>
            Visits by appointment · Monday to Saturday, 9 AM to 9 PM IST
            <br />
            <a className="line" href={"tel:" + data.phone}>
              Call {data.displayPhone}
            </a>
          </p>
          <div className="filters">
            <a
              className="pill dark"
              href={
                "https://www.google.com/maps/dir/?api=1&destination=" +
                encodeURIComponent(data.building)
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              Get directions <Arrow />
            </a>
            <a
              className="line"
              target="_blank"
              rel="noopener noreferrer"
              href={data.map}
            >
              Open Google Maps <Arrow />
            </a>
          </div>
          <p>
            The map takes you to Titanium Heights. At reception, ask for
            Sarg Architect in office A-1103.
          </p>
          <a className="line" href="#enquiry">
            Request a meeting <Arrow angle={90} />
          </a>
        </div>
      </div>
      {local && (
        <div className="localStudy duet">
          <div>
            <small>Designing in Ahmedabad</small>
            <h2>Read the street before the plot.</h2>
            <p>
              Bring two street photographs, one looking each way. They tell us
              which neighbouring windows face the plot, where shade reaches the
              entrance and how someone on foot approaches the door.
            </p>
            <details>
              <summary>Afternoon sun</summary>
              <p>
                Photograph the room at the time you use it most. Compare a
                shaded balcony with a vertical screen placed beside the seat
                where glare is strongest.
              </p>
            </details>
            <details>
              <summary>Monsoon thresholds</summary>
              <p>
                Follow rain from the street to the gate and from the roof to its
                outlets. Mark where water collects and where people pause to put
                away wet shoes.
              </p>
            </details>
            <details>
              <summary>Privacy on a narrow frontage</summary>
              <p>
                Draw a sightline from the opposite balcony. Test a staggered
                window, a planted edge and a porous screen before closing the
                room to daylight.
              </p>
            </details>
          </div>
          <div>
            <div className="photo">
              <Image
                src="/saffron-fold.webp"
                fill
                alt={data.projects[4].alt}
                sizes="(max-width:760px) 90vw,44vw"
              />
            </div>
            <Link href="/projects/saffron-fold" className="line">
              Explore Saffron Fold · Concept <Arrow />
            </Link>
          </div>
        </div>
      )}
      <div id="enquiry" className="split contact">
        <div>
          <small>Enquiries / By appointment</small>
          <h2>Tell us about the site.</h2>
          <p>
            Share the neighbourhood, approximate area and the change you want to
            make. For a studio visit or video call, suggest two times and
            include your time zone.
          </p>
          <p>
            <a href={"mailto:" + data.email}>{data.email}</a>
          </p>
          <Link className="line" href="/insights/brief-an-architect">
            Prepare a brief <Arrow />
          </Link>
          <a href={data.profile} className="line">
            LinkedIn <Arrow />
          </a>
          {data.whatsapp && (
            <a className="line" href={"https://wa.me/" + data.whatsapp}>
              WhatsApp <Arrow />
            </a>
          )}
        </div>
        <Form />
      </div>
    </>
  );
}
export function Article({
  article: a,
}: {
  article: (typeof articles)[number];
}) {
  const same = articles.filter((x) => x.topic === a.topic),
    next =
      same.length > 1
        ? same[(same.indexOf(a) + 1) % same.length]
        : articles[(articles.indexOf(a) + 1) % articles.length],
    p = data.projects[a.project];
  return (
    <article>
      <div className="byline">
        <small>{a.topic} · Sarg Architect</small>
        <time dateTime={a.date}>{a.date}</time>
      </div>
      <div className="photo wide">
        <Image
          fill
          src={articleCover(a)}
          sizes="90vw"
          alt={"Illustrative study · " + p.name}
          preload
        />
      </div>
      <div className="policies">
        <aside>
          <small>In this article</small>
          {a.sections.map(([h], i) => (
            <a key={h} href={"#note-" + i}>
              {h}
            </a>
          ))}
          <Link href={"/projects/" + p.slug}>Explore {p.name} ↗</Link>
          <ArticleLinks slug={a.slug} />
        </aside>
        <div>
          {a.sections.map(([h, t], i) => (
            <section key={h} id={"note-" + i}>
              <h2>{h}</h2>
              <p>{t}</p>
            </section>
          ))}
          {a.slug === "shading-a-home" && (
            <p>
              Further reading ·{" "}
              <a href="https://www.energy.gov/energysaver/passive-solar-home-design">
                Passive solar home design, U.S. Department of Energy
              </a>
            </p>
          )}
          {a.topic === "Climate" && (
            <p>
              Further reading ·{" "}
              <a href="https://www.energy.gov/articles/energy-101-daylighting">
                Daylighting, U.S. Department of Energy
              </a>
            </p>
          )}
          <Link
            href={
              a.topic === "Costs"
                ? "/planning/budget"
                : a.topic === "Materials"
                  ? "/planning/materials"
                  : "/planning/brief"
            }
            className="line"
          >
            {a.topic === "Costs"
              ? "Plan your budget"
              : a.topic === "Materials"
                ? "Compare finishes"
                : "Build your project brief"}
            <Arrow />
          </Link>
          <br />
          <br />
          <small>Read next</small>
          <Link className="line" href={"/insights/" + next.slug}>
            {next.title}
            <Arrow />
          </Link>
        </div>
      </div>
    </article>
  );
}
export function ReadingList() {
  return (
    <div className="readingList">
      <div className="between">
        <h2>Studio notes</h2>
        <Link className="line" href="/insights">
          All insights <Arrow />
        </Link>
      </div>
      <div>
        {articles.slice(0, 3).map((a) => (
          <Link key={a.slug} href={"/insights/" + a.slug}>
            <div className="photo">
              <Image
                fill
                src={articleCover(a)}
                sizes="(max-width:760px) 90vw,29vw"
                alt=""
              />
            </div>
            <small>{a.topic}</small>
            <h3>{a.title}</h3>
          </Link>
        ))}
      </div>
    </div>
  );
}
const cases: Record<string, string[]> = {
  "villa-design": [
    "Garden first",
    "Draw the largest outdoor gathering you expect to host. A long table, a shaded seat and a route from the kitchen can determine where the house should end.",
    "bungalow-area",
  ],
  "space-planning": [
    "A corridor with a purpose",
    "A wall of storage can replace several freestanding cabinets. Draw the path past the doors when someone is using the cupboard.",
    "narrow-plan",
  ],
  "kitchen-design": [
    "The breakfast test",
    "Mark a tea station outside the main preparation route. Give it a plug point, a shelf for cups and a landing surface close to the table.",
    "kitchen-island",
  ],
  "workplace-design": [
    "One private call",
    "Walk from the busiest desk to a quiet room carrying a laptop. Check what happens if the first room is occupied and reception is full.",
    "office-brief",
  ],
  "courtyard-design": [
    "A borrowed view",
    "Offset two windows across the court. Test whether a person seated inside can see the tree without looking directly into a bedroom.",
    "courtyard-design",
  ],
  architecture: [
    "The first five metres",
    "Trace the route from street to seat before fixing the entrance. A turn in the path can protect the living room while a framed view of planting makes the door easy to find.",
    "brief-an-architect",
  ],
  "residential-design": [
    "Quiet beside company",
    "Overlay the evening routines of a child studying and a family hosting dinner. A short lobby with an offset door can separate sound and sightlines without isolating the study.",
    "shading-a-home",
  ],
  "interior-design": [
    "Room for a second cook",
    "Draw the island with stools occupied, the dishwasher open and groceries on the counter. Test whether someone can still reach the fridge from the dining room.",
    "lighting-after-dark",
  ],
  "commercial-architecture": [
    "The opening hour",
    "Draw deliveries and the first customer queue on one plan. Check where a trolley can wait while staff unlock the counter and visitors find the entrance.",
    "two-routes",
  ],
  "landscape-design": [
    "The view in five years",
    "Map mature canopies over the paving plan. Keep a winter seat in the sun and an afternoon seat in shade, with a clear route for pruning and watering.",
    "courtyard-design",
  ],
  visualisation: [
    "One camera, two options",
    "Hold the viewpoint, exposure and hour constant while changing just the window reveal. It becomes much easier to judge whether the deeper opening is worth the loss of sky.",
    "shading-a-home",
  ],
  "renovation-design": [
    "Find the least disruptive move",
    "Compare a new partition with a change of door position. Price the impact on flooring, electrical runs and temporary access alongside the visible work.",
    "renovation-survey",
  ],
  "lighting-design": [
    "A table with two jobs",
    "Draw the light needed for homework and a late dinner separately. Test a dimmed pendant against the background light on the wall before settling on the controls.",
    "lighting-after-dark",
  ],
  "bespoke-joinery": [
    "A cabinet that opens fully",
    "Draw the handle, adjoining wall and door swing at full size. Confirm that an internal drawer clears the hinge and can be lifted out for cleaning.",
    "library-joinery",
  ],
  "terrace-design": [
    "Shade without losing the sky",
    "Compare the pergola shadow at lunch and late afternoon. Move a dining chair to its occupied position and trace the route to the stair before fixing the posts.",
    "terrace-in-monsoon",
  ],
};
export function ServiceCase({ slug }: { slug: string }) {
  const [title, copy, link] = cases[slug],
    a = articles.find((a) => a.slug === link)!;
  return (
    <div className="caseNote duet">
      <div>
        <small>Design decision</small>
        <h2>{title}</h2>
      </div>
      <div>
        <p>{copy}</p>
        <Link className="line" href={"/insights/" + link}>
          {a.title}
          <Arrow />
        </Link>
      </div>
    </div>
  );
}
