"use client";
import { useState } from "react";
import plans from "../content/plans.json";
import Link from "next/link";

export default function Plans() {
  const [selected, set] = useState(1);
  return (
    <section id="plans" className="plans">
      <small>Canopy House · Residential study</small>
      <h2>Inside the house</h2>
      <p>
        Explore the proposed three-bedroom home. Each number on a drawing
        matches a room or zone in the schedule. The entry side is at the bottom.
      </p>
      <div className="filters" aria-label="Select a drawing">
        {plans.map(({ title }, i) => (
          <button
            key={title}
            aria-pressed={selected === i}
            onClick={() => set(i)}
          >
            {title}
          </button>
        ))}
      </div>
      {plans.map((sheet, i) => (
        <article key={sheet.title} hidden={selected !== i}>
          <div className="drawing">
            <a
              href={"/plan-" + (i + 1) + ".webp"}
              target="_blank"
              rel="noopener"
              aria-label={"Open full-size drawing of " + sheet.title}
            >
              <img
                src={"/plan-" + (i + 1) + ".webp"}
                loading="lazy"
                width={1456}
                height={1221}
                alt={sheet.intro}
              />
            </a>
            <div className="between">
              <small>Concept A0{i + 1}</small>
              <a
                href={"/plan-" + (i + 1) + ".webp"}
                target="_blank"
                rel="noopener"
              >
                Enlarge plan ↗
              </a>
            </div>
          </div>
          <div>
            <h3>{sheet.title}</h3>
            <p>{sheet.intro}</p>
            <table>
              <thead>
                <tr>
                  <th colSpan={2}>Room or zone</th>
                  <th>Nominal size (m)</th>
                </tr>
              </thead>
              <tbody>
                {sheet.schedule.map(([room, size], j) => (
                  <tr key={room}>
                    <td>{String(j + 1).padStart(2, "0")}</td>
                    <th scope="row">{room}</th>
                    <td>{size}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <h3>Design intent</h3>
            <p>{sheet.note}</p>
          </div>
          <div>
            <h3>Before construction</h3>
            <p>{sheet.review}</p>
          </div>
        </article>
      ))}
      <p>
        Concept only. The virtual site has no surveyed boundary or north
        reference. Structural feasibility, daylight, ventilation and compliance
        with local regulations remain unverified.
      </p>
      <div className="between">
        <a className="pill dark" href="/canopy-house-plans.pdf" download>
          Download all plans ↓
        </a>
        <Link href="/" className="line">
          Take the house tour ↗
        </Link>
      </div>
    </section>
  );
}
