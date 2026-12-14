import { District, AreaIndex, ToolShelf, SiteReading } from "../../components/Local";
import {
  Compare,
  Materials,
  Journal,
  Journey,
  Questions,
  RoomGallery,
} from "../../components/Explore";
import { Article, Visit, ServiceCase } from "../../components/Editorial";
import Policies from "../../components/Policies";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  articleCover,
  entries,
  data,
  services,
  img,
  articles,
  pair,
} from "../../lib";
import { meta, Schema, crumbs } from "../../components/Shared";
import { ServiceDirectory } from "../../components/Expertise";
import {
  MeetingGuide,
  RelatedServices,
  StartGuide,
} from "../../components/ServiceGuide";
import { Arrow, Grid } from "../../components/Ui";
import Plans from "../../components/Plans";
import Model from "../../components/Model";
import Tour from "../../components/Tour";
import StudyTour from "../../components/StudyTour";
import StudyPlans from "../../components/StudyPlans";
import { earlier } from "../../content/earlier";
import StudyPage from "../../components/StudyPage";
import { collection } from "../../content/collection";
type Props = { params: Promise<{ path: string[] }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(entries)
    .filter(Boolean)
    .map((k) => ({ path: k.split("/") }));
}
export async function generateMetadata({ params }: Props) {
  return meta((await params).path.join("/"));
}
function Photo({ i }: { i: number }) {
  return (
    <div className="photo wide">
      <Image
        fill
        src={img(i)}
        sizes="90vw"
        alt={data.projects[i].alt}
        preload
      />
    </div>
  );
}
function Enquire({ topic }: { topic: string }) {
  return (
    <Link
      className="pill dark"
      href={"/contact?topic=" + encodeURIComponent(topic)}
    >
      Request a consultation <Arrow />
    </Link>
  );
}
function Content({ id }: { id: string }) {
  if (id === "planning" || id.startsWith("planning/"))
    return <ToolShelf slug={id.split("/")[1]} />;
  if (id.startsWith("ahmedabad/")) return <District slug={id.split("/")[1]} />;
  const s = services.find((s) => "services/" + s[0] === id),
    a = articles.find((a) => "insights/" + a.slug === id),
    i = data.projects.findIndex((p) => "projects/" + p.slug === id),
    p = data.projects[i];
  if (p)
    return (
      <>
        <Photo i={i} />
        <div className="split">
          <small>Illustrative concept · {p.category}</small>
          <div>
            <h2>Design intent</h2>
            <p>{p.detail}</p>
            <p>Material palette · {p.materials}</p>
            <RelatedServices slug={p.slug} />
          </div>
        </div>
        {p.slug === "canopy-house" ? (
          <Plans />
        ) : (
          <StudyPlans project={earlier.find((s) => s.slug === p.slug)!} />
        )}
        <Model index={i} />
        <Enquire topic={p.name} />
      </>
    );
  if (s)
    return (
      <>
        <MeetingGuide service={s} />
        <ServiceCase slug={s[0]} />
        <SiteReading service={s[0]} />
      </>
    );
  if (a) return <Article article={a} />;
  switch (id) {
    case "projects":
      return (
        <>
          <Grid />
          <Link href="/gallery" className="line">
            Full gallery <Arrow />
          </Link>
          <Compare />
          <StartGuide />
        </>
      );
    case "gallery":
      return (
        <>
          <Grid gallery />
          <RoomGallery />
        </>
      );
    case "about":
      return (
        <>
          <Materials />
          <div className="split">
            <small>Our philosophy</small>
            <div>
              <h2>A room begins outside.</h2>
              <p>{data.intro}</p>
              <p>
                Our aim is to make buildings that can change with their
                occupants. That starts with simple questions. Where can a family
                gather without disturbing a quiet room? What will shade a window
                when the trees mature?
              </p>
              <h3>At the drawing table</h3>
              <p>
                Our practice brings architectural planning, interior detailing
                and visualisation together. The design team works with clients,
                specialist consultants and craftspeople to turn a shared brief
                into drawings, material choices and site decisions.
              </p>
              {(data.team as { name: string; role: string }[]).map((t) => (
                <p key={t.name}>
                  {t.name} · {t.role}
                </p>
              ))}
              <Link className="line" href="/process">
                Our process <Arrow />
              </Link>
              <Link href="/ahmedabad" className="line">
                Visit our Ahmedabad studio <Arrow />
              </Link>
            </div>
          </div>
        </>
      );
    case "services":
      return (
        <>
          <ServiceDirectory />
          <StartGuide />
        </>
      );
    case "process":
      return (
        <>
          <Journey />
          <Enquire topic="Architecture" />
        </>
      );
    case "insights":
      return (
        <Journal
          articles={articles.map(
            ({ slug, title, intro, topic, sections }, i) => ({
              slug,
              title,
              intro,
              topic,
              notes: sections.length,
              cover: articleCover(articles[i]),
            }),
          )}
        />
      );
    case "faq":
      return <Questions />;
    case "ahmedabad":
      return (
        <>
          <Visit local />
          <AreaIndex />
        </>
      );
    case "contact":
      return <Visit />;
    case "privacy":
    case "cookies":
    case "terms":
      return <Policies id={id} />;
  }
}
export default async function Page({ params }: Props) {
  const id = (await params).path.join("/");
  if (!Object.hasOwn(entries, id)) notFound();
  const study = collection.findIndex((p) => "projects/" + p.slug === id);
  if (study >= 0) return <StudyPage index={study} />;
  const old = earlier.find((p) => "projects/" + p.slug === id);
  const canopy = id === "projects/canopy-house";
  const [name, desc] = entries[id];
  return (
    <>
      {old ? (
        <StudyTour key={id} project={old} />
      ) : canopy ? (
        <Tour detail />
      ) : null}
      <div
        className={
          "wrap inner" +
          (id === "projects"
            ? " projectIndex"
            : id === "services"
              ? " servicesPage"
              : "")
        }
      >
        <Schema id={id} />
        <nav aria-label="Breadcrumb">
          {crumbs(id).map((k) => (
            <Link key={k} href={"/" + k}>
              {k ? entries[k][0] : "Home"}
            </Link>
          ))}
        </nav>
        {old || canopy ? <h2>{name}</h2> : <h1>{name}</h1>}
        <p className="intro">{desc}</p>
        <Content id={id} />
        {id !== "faq" &&
          pair(id).map(([q, t]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{t}</p>
            </details>
          ))}
        {pair(id).length > 0 && (
          <Link className="line" href="/process">
            See the design process <Arrow />
          </Link>
        )}
      </div>
    </>
  );
}
