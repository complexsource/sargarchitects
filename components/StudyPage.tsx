import Link from "next/link";
import Image from "next/image";
import { collection } from "../content/collection";
import { RelatedServices } from "./ServiceGuide";
import { Arrow } from "./Ui";
import { Schema } from "./Shared";
import StudyTour from "./StudyTour";
import StudyPlans from "./StudyPlans";
import { scenes } from "./spaces";
export default function StudyPage({ index }: { index: number }) {
  const p = collection[index],
    next = collection[(index + 1) % collection.length],
    shots = scenes(p);
  return (
    <>
      <Schema id={"projects/" + p.slug} />
      <StudyTour project={p} key={p.slug} />
      <div className="wrap studyBody">
        <div className="between">
          <Link href="/projects" className="line">
            <Arrow angle={180} /> All projects
          </Link>
          <small>Concept 0{index + 1} / 06</small>
        </div>
        <div className="studyLead">
          <div>
            <small>
              {p.style} · {p.levels.length === 1 ? "One level" : "Two levels"}
            </small>
            <h2>{p.idea}</h2>
          </div>
          <div>
            <p>{p.detail}</p>
            <h3>Material palette</h3>
            <p>{p.materials}</p>
          </div>
        </div>
        <div className="studyPair">
          {p.views.map((n, i) => (
            <figure key={n}>
              <Image
                width={1120}
                height={760}
                src={"/studies/" + p.slug + "-" + n + ".webp"}
                sizes="(max-width:760px) 92vw, 44vw"
                alt={shots[n].name + " in " + p.name}
              />
              <figcaption>
                0{i + 1} / {shots[n].name}
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="studyLead">
          <div>
            <small>Landscape</small>
            <h2>{p.landscape}</h2>
          </div>
          <div>
            <small>Amenities</small>
            {p.amenities.map((n) => (
              <div className="amenity" key={n}>
                {n}
              </div>
            ))}
          </div>
        </div>
        <StudyPlans project={p} />
        <RelatedServices slug={p.slug} />
        <div className="studyAnswers">
          <h2>About {p.name}</h2>
          {questions(p).map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
          <Link
            href={"/contact?topic=" + encodeURIComponent(p.name)}
            className="pill dark"
          >
            Request a consultation <Arrow />
          </Link>
        </div>
      </div>
      <Link className="nextStudy" href={"/projects/" + next.slug}>
        <Image fill sizes="100vw" src={"/" + next.slug + ".webp"} alt="" />
        <small>Next project</small>
        <span>
          {next.name} <Arrow />
        </span>
      </Link>
    </>
  );
}
function questions(p: (typeof collection)[number]) {
  return [
    [
      "Where is " + p.name + " imagined?",
      p.name +
        " is a fictional " +
        p.style.toLowerCase() +
        " study for " +
        p.setting.split(" · ")[0] +
        ". It has no commissioned site.",
    ],
    [
      "What spaces does the design include?",
      p.levels
        .map(
          (l, i) =>
            (i ? "The upper level" : "The ground level") +
            " includes " +
            l.rooms.map((r) => r[0].toLowerCase()).join(", ") +
            ".",
        )
        .join(" "),
    ],
  ];
}
