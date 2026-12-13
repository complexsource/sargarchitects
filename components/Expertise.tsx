"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { services } from "../catalog";
import { groups, rooms, serviceImage } from "../content/expertise";
import { Arrow } from "./Ui";

export function InsideCanopy() {
  const [i, set] = useState(0);
  const room = rooms[i],
    service = services.find((s) => s[0] === room.service)!;
  return (
    <section className="roomJournal" aria-label="Inside Canopy House">
      <div className="between">
        <h2>Inside Canopy House</h2>
        <Link href="/projects/canopy-house#plans" className="line">
          Furnished plans <Arrow />
        </Link>
      </div>
      <div className="roomSpread">
        <div className="roomImage">
          <Image
            key={room.id}
            src={"/services/" + room.id + ".webp"}
            alt={room.alt}
            fill
            sizes="(max-width:760px) 90vw, 54vw"
          />
          <div className="frameButtons">
            {[-1, 1].map((dir) => (
              <button
                type="button"
                key={dir}
                aria-label={dir === 1 ? "Next room" : "Previous room"}
                onClick={() => set((i + dir + rooms.length) % rooms.length)}
              >
                <Arrow angle={dir === 1 ? 0 : 180} />
              </button>
            ))}
          </div>
        </div>
        <div className="roomStory">
          <div aria-live="polite" aria-atomic="true">
            <small>
              0{i + 1} / 04 · {room.name}
            </small>
            <h3>{room.title}</h3>
            <p>{room.copy}</p>
            <Link className="line" href={"/services/" + room.service}>
              {service[1]} <Arrow />
            </Link>
          </div>
          <div className="roomSteps" role="group" aria-label="Choose a room">
            {rooms.map((r, j) => (
              <button key={r.id} aria-pressed={i === j} onClick={() => set(j)}>
                {r.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ServiceDirectory() {
  const [group, set] = useState(0);
  const [preview, show] = useState(services[0][0]);
  const current = groups[group],
    photo = serviceImage(services.find((s) => s[0] === preview)!);
  return (
    <div className="serviceIndex">
      <div
        className="filters"
        role="group"
        aria-label="Filter services by project"
      >
        {groups.map(({ name, items }, i) => (
          <button
            type="button"
            key={name}
            aria-pressed={i === group}
            onClick={() => {
              set(i);
              show(items[0]);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="serviceColumns">
        <aside>
          <div className="servicePreview">
            <Image
              fill
              sizes="(max-width:760px) 90vw, 37vw"
              key={photo.src}
              src={photo.src}
              alt={photo.alt}
            />
            <small>{photo.caption} · Concept</small>
          </div>
          <p aria-live="polite">{current.note}</p>
          <Link className="line" href="/process">
            How we work <Arrow />
          </Link>
        </aside>
        <div className="serviceLinks">
          {current.items.map((slug, i) => {
            const s = services.find((s) => s[0] === slug)!;
            return (
              <Link
                key={slug}
                href={"/services/" + slug}
                onMouseEnter={() => show(slug)}
                onFocus={() => show(slug)}
              >
                <small>{String(i + 1).padStart(2, "0")}</small>
                <div>
                  <h2>{s[1]}</h2>
                  <p>{s[2]}</p>
                </div>
                <Arrow />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
