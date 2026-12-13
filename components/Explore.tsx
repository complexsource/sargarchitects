"use client";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { data, img } from "../catalog";
import { Arrow } from "./Ui";
import { rooms } from "../content/expertise";
function Filters({
  names,
  value,
  pick,
}: {
  names: string[];
  value: string;
  pick: (name: string) => void;
}) {
  return (
    <div className="filters">
      {names.map((n) => (
        <button key={n} aria-pressed={value === n} onClick={() => pick(n)}>
          {n}
        </button>
      ))}
    </div>
  );
}
function Frame({ index }: { index: number }) {
  return (
    <div className="photo">
      <Image
        fill
        key={index}
        sizes="(max-width:760px) 90vw, 44vw"
        src={img(index)}
        alt={data.projects[index].alt}
      />
    </div>
  );
}
export function Compare() {
  const [pair, pick] = useState([4, 8]);
  return (
    <div className="compare">
      <small>Design studies / Compare</small>
      <h2>Two ways to live</h2>
      <p>
        Choose two concepts. Compare how each uses a wall, an opening or a
        change in level to shape the way you move.
      </p>
      <div className="duet">
        {pair.map((n, i) => {
          const p = data.projects[n];
          return (
            <div key={i}>
              <label>
                Study 0{i + 1}
                <select
                  value={n}
                  onChange={(e) =>
                    pick(
                      pair.map((v, j) =>
                        i === j ? Number(e.target.value) : v,
                      ),
                    )
                  }
                >
                  {data.projects.map((x, j) => (
                    <option key={x.slug} value={j} disabled={pair[1 - i] === j}>
                      {x.name}
                    </option>
                  ))}
                </select>
              </label>
              <Frame index={n} />
              <small>{p.category}</small>
              <p>{p.idea}</p>
              <p>
                <b>Materials</b> · {p.materials}
              </p>
              <Link className="line" href={"/projects/" + p.slug}>
                Explore {p.name}
                <Arrow />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
const palettes: [number, string, string, string[]][] = [
  [
    2,
    "Earth & steel",
    "Set a brick against its mortar sample. A close match turns the wall into a quiet field around the circular opening. A darker joint brings every course forward.",
    ["#9d5136", "#c6aa88", "#393736"],
  ],
  [
    8,
    "Timber & cane",
    "Hold a woven screen against daylight, then stand behind it after dark. The same weave can feel private in the afternoon and become almost transparent with the lights on.",
    ["#835034", "#d0a979", "#364940"],
  ],
  [
    6,
    "Lime & olive wood",
    "Carry a lime plaster sample from the arcade into a shaded room. A warm white can pick up blue reflected from the pool, changing the choice of stone at the threshold.",
    ["#e6d7bf", "#447283", "#ac7e49"],
  ],
];
export function Materials() {
  const [n, set] = useState(0),
    [i, , copy, tones] = palettes[n],
    p = data.projects[i];
  return (
    <div className="materialLab duet">
      <Frame index={i} />
      <div>
        <small>From the sample table</small>
        <h2>Colour in context</h2>
        <Filters
          names={palettes.map((p) => p[1])}
          value={palettes[n][1]}
          pick={(v) => set(palettes.findIndex((p) => p[1] === v))}
        />
        <div className="swatches" aria-hidden="true">
          {tones.map((t) => (
            <i key={t} style={{ backgroundColor: t }} />
          ))}
        </div>
        <div aria-live="polite">
          <h3>{p.name}</h3>
          <p>{copy}</p>
          <Link href={"/projects/" + p.slug} className="line">
            View the concept <Arrow />
          </Link>
        </div>
      </div>
    </div>
  );
}
const milestones: [number, string, string][] = [
  [
    1,
    "Brief and priorities",
    "What would you keep if the area had to shrink? Name three daily routines the plan must protect.",
  ],
  [
    3,
    "Site constraints plan",
    "Which views should stay open and which boundaries need screening? Check them from a seated position.",
  ],
  [
    4,
    "Preferred plan and section",
    "Trace the route from the entrance to a private room. Decide where a visitor should stop.",
  ],
  [
    8,
    "Coordinated drawing set",
    "Check switches, window openings and furniture on the same drawing. Confirm the samples that need sign-off.",
  ],
  [
    2,
    "Sample and query record",
    "Compare a trial panel outside in morning and evening light. Record the agreed finish before the full run.",
  ],
  [
    0,
    "Outstanding work list",
    "Walk each room with the contractor. Record what needs attention, who owns each item and the review date.",
  ],
];
export function Journey() {
  const [stage, set] = useState(0),
    container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const steps = Array.from(container.current!.querySelectorAll("section"));
    let frame = 0;
    function update() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        let current = 0;
        for (const [i, section] of steps.entries())
          if (section.getBoundingClientRect().top <= innerHeight * 0.44)
            current = i;
        set(current);
      });
    }
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div ref={container} className="journey split">
      <div className="sequence">
        <Frame index={milestones[stage][0]} />
        <div>
          {milestones.map((m, i) => (
            <a
              key={i}
              href={"#step-" + i}
              aria-current={i === stage ? "step" : undefined}
              aria-label={"0" + (i + 1) + " " + data.process[i][0]}
            >
              0{i + 1}
            </a>
          ))}
        </div>
      </div>
      <div>
        {data.process.map(([h, t], i) => (
          <section data-step={i} id={"step-" + i} key={h}>
            <small>Stage 0{i + 1} / 06</small>
            <h2>{h}</h2>
            <p>{t}</p>
            <details>
              <summary>{milestones[i][1]}</summary>
              <p>{milestones[i][2]}</p>
            </details>
          </section>
        ))}
      </div>
    </div>
  );
}
export function Questions() {
  const [q, set] = useState(""),
    [group, pick] = useState("All");
  const groups: Record<string, number[]> = {
    "Homes & sites": [18, 19, 20, 21, 22, 23, 24, 25],
    "Interiors & materials": [26, 27, 28, 29, 30, 31, 32, 33],
    "Budget & scheduling": [34, 35, 36, 37, 38, 39, 40, 41],
    "Climate & workspaces": [42, 43, 44, 45, 46, 47, 48, 49],
    "Getting started": [0, 5, 8, 9, 10],
    "Scope & fees": [1, 3, 7, 11, 16],
    "Design & delivery": [2, 4, 6, 12, 13, 14],
    "Tours & plans": [15, 17],
  };
  const rows = data.faq.filter(
    (r, i) =>
      (group === "All" || groups[group].includes(i)) &&
      r.join(" ").toLowerCase().includes(q.toLowerCase().trim()),
  );
  return (
    <div className="questions">
      <div>
        <label>
          Search the answers
          <input
            type="search"
            value={q}
            onChange={(e) => set(e.target.value)}
            placeholder="Try “fees” or “plot”"
          />
        </label>
        <Filters
          names={["All", ...Object.keys(groups)]}
          value={group}
          pick={pick}
        />
        <p role="status">
          {rows.length} {rows.length === 1 ? "answer" : "answers"}
        </p>
        <Link className="line" href="/contact">
          Ask the studio <Arrow />
        </Link>
      </div>
      <div>
        {rows.map(([h, t]) => (
          <details key={h}>
            <summary>{h}</summary>
            <p>{t}</p>
          </details>
        ))}
        {!rows.length && (
          <>
            <p>Try another phrase or browse every topic.</p>
            <button
              className="pill dark"
              onClick={() => {
                set("");
                pick("All");
              }}
            >
              Clear search and filters
            </button>
          </>
        )}
      </div>
    </div>
  );
}
export function Journal({
  articles,
}: {
  articles: {
    title: string;
    slug: string;
    topic: string;
    intro: string;
    cover: string;
    notes: number;
  }[];
}) {
  const [query, search] = useState("");
  const [topic, set] = useState("All");
  const rows = articles.filter(
    (a) =>
      topicMatch(a.topic) &&
      (a.title + " " + a.intro)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  function topicMatch(name: string) {
    return topic === "All" || topic === name;
  }

  return (
    <>
      <Filters
        names={["All", ...new Set(articles.map((a) => a.topic))]}
        value={topic}
        pick={set}
      />
      <div className="searchNotes">
        <label>
          Search the journal
          <input
            type="search"
            value={query}
            placeholder="Try bungalow, light or fees"
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <span role="status">{rows.length} articles</span>
        {!rows.length && (
          <button
            className="pill dark"
            onClick={() => {
              search("");
              set("All");
            }}
          >
            Clear filters
          </button>
        )}
      </div>
      <div className="journal">
        {rows.map((a) => (
          <Link key={a.slug} href={"/insights/" + a.slug}>
            <div className="photo">
              <Image
                fill
                src={a.cover}
                sizes="(max-width:760px) 90vw,45vw"
                alt=""
              />
            </div>
            <div>
              <small>
                {a.topic} · {a.notes} design notes
              </small>
              <h2>{a.title}</h2>
              <p>{a.intro}</p>
              <span className="line">
                Read article <Arrow />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}

export function RoomGallery() {
  const [i, set] = useState(0),
    [visible, show] = useState(false),
    modal = useRef<HTMLDialogElement>(null);
  const r = rooms[i];
  function move(delta: number) {
    set((i) => (i + delta + rooms.length) % rooms.length);
  }
  return (
    <div className="roomGallery">
      <small>Interior studies · Canopy House</small>
      <h2>Closer to the detail</h2>
      <div className="duet">
        {rooms.map((r, j) => (
          <button
            key={r.id}
            onClick={() => {
              set(j);
              show(true);
              modal.current?.showModal();
            }}
          >
            <div className="photo">
              <Image
                src={"/services/" + r.id + ".webp"}
                alt={r.alt}
                fill
                sizes="(max-width:760px) 90vw,44vw"
              />
            </div>
            <span className="between">
              {r.title}
              <Arrow />
            </span>
          </button>
        ))}
      </div>
      <dialog
        onClose={() => show(false)}
        className="lightbox"
        ref={modal}
        aria-label="Room studies"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
      >
        <button
          onClick={() => modal.current?.close()}
          className="close"
          aria-label="Close"
        >
          ×
        </button>
        {visible && <img alt={r.alt} src={"/services/" + r.id + ".webp"} />}
        <div className="between">
          <button aria-label="Previous room" onClick={() => move(-1)}>
            <Arrow angle={180} />
          </button>
          <Link href={"/services/" + r.service}>
            {r.name} · Design service ↗
          </Link>
          <button aria-label="Next room" onClick={() => move(1)}>
            <Arrow angle={0} />
          </button>
        </div>
      </dialog>
    </div>
  );
}
