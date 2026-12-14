"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { data, img } from "../catalog";
import { Arrow } from "./Ui";
const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
function download(text: string, name: string) {
  const url = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "Sarg-" + name + ".txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const prompts = [
  "Neighbourhood and plot dimensions",
  "Who will use the space?",
  "What happens on a typical busy morning?",
  "Three priorities to protect",
  "Working budget and preferred move-in date",
  "Questions for the architect",
];
const rooms = [
  "Living room",
  "Dining room",
  "Kitchen",
  "Pantry",
  "Bedroom",
  "Bathroom",
  "Study",
  "Guest suite",
  "Courtyard",
  "Utility",
  "Balcony",
  "Roof garden",
];
function Brief() {
  const [notes, set] = useState(prompts.map(() => "")),
    [areas, pick] = useState<string[]>([]);
  const lines = [
    data.name + " · Project brief",
    ...prompts.map((p, i) => p + "\n" + (notes[i] || "To discuss")),
    "Rooms and outdoor spaces\n" + (areas.join(", ") || "To discuss"),
    "First meeting checklist",
    "□ Measured site plan and north direction",
    "□ Photos of the approach and neighbouring windows",
    "□ Existing furniture dimensions",
    "□ Budget inclusions and decision dates",
    "□ Questions about fees, consultants and revisions",
    "https://www.sargarchitects.design/contact",
  ];
  return (
    <>
      <div className="fieldGrid">
        {prompts.map((p, i) => (
          <label key={p}>
            {p}
            <textarea
              value={notes[i]}
              rows={2}
              maxLength={650}
              onChange={(e) =>
                set(notes.map((n, j) => (i === j ? e.target.value : n)))
              }
            />
          </label>
        ))}
      </div>
      <h2>Rooms to include</h2>
      <div className="filters">
        {rooms.map((r) => (
          <button
            key={r}
            aria-pressed={areas.includes(r)}
            onClick={() =>
              pick(
                areas.includes(r)
                  ? areas.filter((x) => x !== r)
                  : [...areas, r],
              )
            }
          >
            {r}
          </button>
        ))}
      </div>
      <p>
        Your notes stay on this page until you leave. The download includes a
        first-meeting checklist, even if you leave the fields blank.
      </p>
      <button
        className="pill dark"
        onClick={() => download(lines.join("\n\n"), "brief")}
      >
        Download brief & checklist ↓
      </button>
    </>
  );
}
const costFields = [
  "Built area (sq ft)",
  "Quoted rate (₹ per sq ft)",
  "Additional interiors (₹)",
  "Site and garden work (₹)",
  "Fees, taxes and other costs (₹)",
  "Reserve on works (%)",
];
function Budget() {
  const [values, set] = useState(costFields.map(() => ""));
  const [area, rate, interior, garden, fees, buffer] = values.map(Number);
  const works = area * rate + interior + garden,
    reserve = (works * buffer) / 100;
  const valid =
    area > 0 &&
    rate > 0 &&
    values.every(
      (v, i) =>
        Number(v) >= 0 && Number(v) <= (i === 5 ? 100 : i < 2 ? 1000000 : 1e11),
    );
  return (
    <div className="duet">
      <div>
        <div className="fieldGrid">
          {costFields.map((label, i) => (
            <label key={label}>
              {label}
              <input
                type="number"
                min={0}
                step="any"
                inputMode="decimal"
                value={values[i]}
                onChange={(e) =>
                  set(values.map((v, j) => (i === j ? e.target.value : v)))
                }
              />
            </label>
          ))}
        </div>
        <p>
          Use the same area definition as the contractor. Only add interiors or
          site work excluded from the rate. Blank allowances count as zero.
          Enter a reserve between 0 and 100%.
        </p>
      </div>
      <div className="result" aria-live="polite">
        <small>Working total · INR</small>
        <h2>
          {valid ? money.format(works + reserve + fees) : "Enter area and rate"}
        </h2>
        {valid && (
          <p>
            Base construction {money.format(area * rate)}
            <br />
            Works including extras {money.format(works)}
            <br />
            Reserve {money.format(reserve)}
            <br />
            Fees and other costs {money.format(fees)}
          </p>
        )}
        <p>
          We multiply area by your rate, add the two extra work allowances and
          apply the reserve to that subtotal. Fees and taxes are added last.
          Land and financing are excluded unless entered under other costs.
        </p>
        <Link href="/insights/budget-review" className="line">
          Review your estimate <Arrow />
        </Link>
      </div>
    </div>
  );
}
const phases = [
  "Brief and survey",
  "Concept review",
  "Detailed design",
  "Permissions and reviews",
  "Procurement",
  "Site work",
  "Handover",
];
function Timeline() {
  const [start, setStart] = useState(""),
    [weeks, set] = useState(phases.map(() => ""));
  let elapsed = 0;
  const date = (w: number) =>
    new Date(
      Date.parse(start + "T00:00:00Z") + w * 604800000,
    ).toLocaleDateString("en-IN", {
      timeZone: "UTC",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  const valid =
    !!start &&
    start >= "1900-01-01" &&
    start <= "2200-01-01" &&
    weeks.every(
      (v) => v !== "" && Number.isInteger(+v) && +v >= 0 && +v <= 520,
    ) &&
    weeks.some((v) => +v > 0);
  return (
    <>
      <label>
        Proposed start
        <input
          type="date"
          min="1900-01-01"
          max="2200-01-01"
          value={start}
          onChange={(e) => setStart(e.target.value)}
        />
      </label>
      <p>
        Enter whole weeks for each stage, up to 520. Use zero for a stage
        outside your scope. This simple sequence assumes no overlap. Confirm
        dependencies and approval times with the project team.
      </p>
      {phases.map((phase, i) => {
        elapsed += Number(weeks[i]);
        return (
          <div className="phase" key={phase}>
            <label>
              {phase} · weeks
              <input
                type="number"
                min="0"
                max="520"
                value={weeks[i]}
                onChange={(e) =>
                  set(weeks.map((w, j) => (i === j ? e.target.value : w)))
                }
              />
            </label>
            <span>{valid && +weeks[i] > 0 ? "By " + date(elapsed) : ""}</span>
          </div>
        );
      })}
      <p role="status">
        {valid
          ? elapsed + " weeks · Indicative finish " + date(elapsed)
          : "Choose a date and complete the weeks to see milestones."}
      </p>
    </>
  );
}
const options = [
  ["Open to the garden", "A sheltered courtyard", "A quiet retreat"],
  ["Cool stone", "Clay and brick", "Warm timber"],
  ["Broad shade", "Patterned light", "Framed views"],
];
function Style() {
  const [choices, set] = useState([-1, -1, -1]);
  const scores = [0, 1, 2].map((i) => choices.filter((n) => n === i).length);
  const best = Math.max(...scores);
  const index = [0, 4, 5][
      best === 1 && !choices.includes(-1) ? choices[0] : scores.indexOf(best)
    ],
    result = data.projects[index];
  return (
    <div className="duet">
      <div>
        {options.map((row, i) => (
          <fieldset key={i}>
            <legend>{["Room arrangement", "Material", "Daylight"][i]}</legend>
            <div className="filters">
              {row.map((v, j) => (
                <button
                  key={v}
                  aria-pressed={choices[i] === j}
                  onClick={() => set(choices.map((x, k) => (i === k ? j : x)))}
                >
                  {v}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <div aria-live="polite">
        {choices.includes(-1) ? (
          <p>
            Choose one item in each group. We’ll match the strongest preference
            to a concept. If all three differ, the room arrangement leads.
          </p>
        ) : (
          <>
            <div className="photo">
              <Image
                src={img(index)}
                alt={result.alt}
                sizes="(max-width:760px) 82vw,40vw"
                fill
              />
            </div>
            <h2>{result.name}</h2>
            <p>{result.idea}</p>
            <Link className="line" href={"/projects/" + result.slug}>
              Walk through the concept <Arrow />
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
const finishes = [
  [
    "Limestone",
    "Quiet variation and a soft edge in raking light.",
    "Ask how to handle acidic spills and whether the selected stone needs sealing.",
    "View a full tile beside the grout and request slip data for wet areas.",
  ],
  [
    "Terrazzo",
    "Aggregate size changes the apparent scale of a floor.",
    "Confirm cleaning products for the actual binder and the method for small repairs.",
    "Look across a large panel with the proposed dividing strip.",
  ],
  [
    "Timber veneer",
    "A continuous grain can make several shutters read as one surface.",
    "Keep edges dry and ask how a damaged panel will be matched.",
    "Compare consecutive sheets upright with the intended finish.",
  ],
  [
    "Lime plaster",
    "Subtle trowel marks become more pronounced in side light.",
    "Ask the applicator about patching, cleaning and compatible substrates.",
    "Inspect a full corner around a window at two times of day.",
  ],
  [
    "Terracotta",
    "Fired colour varies across a batch and can give a screen depth.",
    "Keep access for dust removal and ask how damaged units are replaced.",
    "View a small assembled screen from both sides after dark.",
  ],
  [
    "Porcelain tile",
    "A consistent module can tie several rooms together.",
    "Plan joint cleaning and keep spare pieces from the same batch.",
    "Lay out several tiles to check pattern repeats and reflections.",
  ],
];
function Finish() {
  const [items, set] = useState([0, 1]);
  return (
    <div className="duet">
      {items.map((id, i) => (
        <div key={i}>
          <label>
            Finish 0{i + 1}
            <select
              value={id}
              onChange={(e) =>
                set(items.map((x, j) => (i === j ? +e.target.value : x)))
              }
            >
              {finishes.map(([n], j) => (
                <option key={n} value={j} disabled={items[1 - i] === j}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          {["Appearance", "Care", "Sample check"].map((n, j) => (
            <div className="materialText" key={n}>
              <small>{n}</small>
              <p>{finishes[id][j + 1]}</p>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
const words = [
  [
    "Brief",
    "A written record of who the project serves, the rooms required, constraints and priorities.",
  ],
  [
    "Building envelope",
    "The walls, windows, roof and other surfaces separating inside from outside. On a site study, an allowable envelope describes the volume within which a design may fit.",
  ],
  [
    "Circulation",
    "The routes between spaces, including passages, stairs and the space used to move around furniture.",
  ],
  [
    "Clerestory",
    "A high band of windows that admits light above a lower roof or wall.",
  ],
  [
    "Elevation",
    "A straight-on drawing of a face of a building or an internal wall.",
  ],
  [
    "FF&E",
    "Furniture, fixtures and equipment. Agree the exact list and purchasing responsibilities with the team.",
  ],
  [
    "Floor plan",
    "A horizontal cut through a building showing rooms, openings and their relationships.",
  ],
  [
    "Joinery",
    "Fitted woodwork such as cupboards, shelving, doors and built-in seating.",
  ],
  [
    "Jali",
    "A perforated screen that filters light and views. Its effect depends on depth, spacing and direction.",
  ],
  ["Parapet", "A low wall at the edge of a roof, terrace or balcony."],
  [
    "Provisional sum",
    "A budget allowance for work that has yet to be fully defined or priced.",
  ],
  ["Reveal", "The surface between a wall face and a window or door frame."],
  [
    "Schedule",
    "A structured list of items such as doors, finishes or fixtures, often keyed to drawings.",
  ],
  [
    "Section",
    "A vertical cut showing floor levels, ceiling heights, stairs and roof relationships.",
  ],
  [
    "Setback",
    "A distance between a boundary or reference line and the building. Confirm the applicable requirement for the individual site.",
  ],
  [
    "Snag list",
    "A record of incomplete or defective items for review and close-out at handover.",
  ],
  [
    "Test fit",
    "A preliminary layout that checks whether the rooms and furniture a client needs will fit a particular space.",
  ],
  [
    "Threshold",
    "The transition across a doorway, including the relationship between the floor finishes on each side.",
  ],
];
function Glossary() {
  const [q, set] = useState("");
  const matches = words.filter((x) =>
    x.join(" ").toLowerCase().includes(q.trim().toLowerCase()),
  );
  return (
    <>
      <label>
        Find a term
        <input type="search" value={q} onChange={(e) => set(e.target.value)} />
      </label>
      <p role="status">{matches.length} terms</p>
      {matches.map(([word, text]) => (
        <details key={word}>
          <summary>{word}</summary>
          <p>{text}</p>
        </details>
      ))}
    </>
  );
}
export default function Planning({ slug }: { slug: string }) {
  return (
    <div className="toolPanel">
      {slug === "brief" ? (
        <Brief />
      ) : slug === "timeline" ? (
        <Timeline />
      ) : slug === "style" ? (
        <Style />
      ) : slug === "materials" ? (
        <Finish />
      ) : slug === "budget" ? (
        <Budget />
      ) : (
        <Glossary />
      )}
    </div>
  );
}
