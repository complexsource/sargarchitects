import Link from "next/link";
import Image from "next/image";
import { places, toolsIndex } from "../content/places";
import { data, services, img, articles } from "../lib";
import { Arrow } from "./Ui";
import Planning from "./Planning";
export function ToolShelf({ slug }: { slug?: string }) {
  const tool = toolsIndex.find((v) => v[0] === slug);
  return tool ? (
    <>
      <Planning slug={tool[0]} />
      <div className="between toolFoot">
        <Link href="/planning" className="line">
          All planning tools <Arrow />
        </Link>
        <Link href="/contact" className="line">
          Discuss your project <Arrow />
        </Link>
      </div>
    </>
  ) : (
    <div className="shelf">
      {toolsIndex.map(([key, n, copy, i], j) => (
        <Link href={"/planning/" + key} key={key}>
          <div className="photo">
            <Image
              fill
              src={img(i)}
              alt={data.projects[i].alt}
              sizes="(max-width:760px) 91vw,30vw"
              preload={!j}
            />
          </div>
          <small>Tool 0{j + 1}</small>
          <h2>{n}</h2>
          <p>{copy}</p>
          <span className="line">
            Open tool <Arrow />
          </span>
        </Link>
      ))}
    </div>
  );
}
export function AreaIndex() {
  return (
    <div className="districts">
      <small>One studio · All of Ahmedabad</small>
      <h2>Neighbourhood field guides</h2>
      <p>
        We work across Ahmedabad from our Makarba studio. Choose a site visit
        exercise below or <Link href="/contact">send your brief</Link> from
        anywhere in the city. These are design scenarios for a first visit.
      </p>
      <div className="duet">
        {places.map((p) => (
          <Link key={p.slug} href={"/ahmedabad/" + p.slug}>
            <span>
              {p.name}
              <Arrow />
            </span>
            {p.title}
          </Link>
        ))}
      </div>
      <p>
        For site-specific permissions, first confirm which authority covers your
        plot. The{" "}
        <a href="https://ahmedabadcity.gov.in/Images/BuildingPlanApprovalFAQs.pdf">
          Ahmedabad Municipal Corporation building plan FAQs
        </a>{" "}
        are a starting point for sites under AMC.
      </p>
    </div>
  );
}
export function District({ slug }: { slug: string }) {
  const p = places.find((x) => x.slug === slug)!,
    project = data.projects[p.image],
    service = services.find((x) => x[0] === p.service)!,
    a = articles.find((x) => x.slug === p.article)!;
  return (
    <div className="duet district">
      <div>
        <div className="photo">
          <Image
            src={img(p.image)}
            fill
            sizes="(max-width:760px) 91vw,44vw"
            alt={project.alt}
            preload
          />
        </div>
        <small>Illustrative concept · {project.name}</small>
        <Link className="line" href={"/projects/" + project.slug}>
          Explore the concept <Arrow />
        </Link>
      </div>
      <div>
        <small>Ahmedabad / Site visit</small>
        <h2>{p.title}</h2>
        <p>{p.survey}</p>
        <h3>A layout to test</h3>
        <p>{p.test}</p>
        <h3>Bring to the meeting</h3>
        <p>{p.bring}</p>
        <details>
          <summary>{p.question}</summary>
          <p>{p.answer}</p>
        </details>
        <Link href={"/services/" + p.service} className="line">
          {service[1]} <Arrow />
        </Link>
        <Link href={"/insights/" + a.slug} className="line">
          {a.title} <Arrow />
        </Link>
        <Link
          href={"/contact?topic=" + encodeURIComponent(service[1])}
          className="pill dark"
        >
          Discuss a site in {p.name}
          <Arrow />
        </Link>
      </div>
    </div>
  );
}
