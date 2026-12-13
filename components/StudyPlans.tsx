"use client";
import { useState } from "react";
import type { Study, Level } from "../content/collection";
import { bounds, edges, fixtures, outside } from "./spaces";

function Plan({ level: l, f }: { level: Level; f: number }) {
  const { w, d } = bounds(l.rooms);
  const [chosen, choose] = useState(-1);
  const toggle = (i: number) => {
    choose(i === chosen ? -1 : i);
    if (i !== chosen && window.matchMedia("(max-width:760px)").matches)
      document.querySelector(".studyPlans")?.scrollIntoView();
  };
  const title = f ? "Upper floor" : "Ground floor";
  const entry = l.rooms[l.entrance ?? 0];
  return (
    <div className="studyPlate">
      <div className="draft">
        <svg
          viewBox={[-1.55, -1.6, w + 3.1, d + 3.7].join(" ")}
          aria-label={title + " furnished plan, dimensions in metres"}
          role="img"
        >
          <g fill="none" stroke="#817f72" strokeWidth={0.035}>
            <path
              d={`M0 -.4v-.65M0 -.75H${w}m0 -.3v.65M-.4 0h-.65M-.75 0V${d}m-.3 0h.65`}
            />
          </g>
          <g fill="#384236" fontSize=".45" textAnchor="middle">
            <text x={w / 2} y="-1">
              {w.toFixed(2)} m
            </text>
            <text transform={`translate(-1 ${d / 2}) rotate(-90)`}>
              {d.toFixed(2)} m
            </text>
          </g>
          {l.rooms.map((r, i) => {
            const [name, use, x, z, a, b] = r;
            return (
              <g
                key={name}
                onClick={() => toggle(i)}
                style={{ cursor: "pointer" }}
              >
                <title>{name + " · " + a + " × " + b + " m"}</title>
                <rect
                  x={x}
                  y={z}
                  width={a}
                  height={b}
                  fill={
                    chosen === i
                      ? "#eccfa7"
                      : outside(r)
                        ? "#e2e7d9"
                        : use === "bath" || use === "wc"
                          ? "#dfe8e7"
                          : i % 2
                            ? "#f8f5ef"
                            : "#efe7dc"
                  }
                />
                {fixtures(r).map(({ type, x: X, z: Z, w: U, d: V }, j) => {
                  const A = X - U / 2,
                    B = Z - V / 2;
                  const round = [
                    "side",
                    "tea",
                    "plant",
                    "bowl",
                    "wc",
                    "sculpture",
                  ].includes(type);
                  return (
                    <g
                      key={j}
                      transform={`translate(${A} ${B})`}
                      stroke="#80796e"
                      strokeWidth={0.034}
                      fill="#fffdf6"
                    >
                      <title>{type}</title>
                      {round ? (
                        <ellipse
                          cx={U / 2}
                          cy={V / 2}
                          rx={U / 2}
                          ry={V / 2}
                          fill={
                            type === "plant"
                              ? "#87997a"
                              : type === "sculpture"
                                ? "#b89671"
                                : "#fffdf6"
                          }
                        />
                      ) : (
                        <rect
                          width={U}
                          height={V}
                          rx={0.05}
                          fill={
                            type === "water"
                              ? "#b4d6d7"
                              : [
                                    "counter",
                                    "dining",
                                    "shelf",
                                    "work",
                                    "console",
                                    "bench",
                                    "island",
                                  ].includes(type)
                                ? "#cbb599"
                                : "#fffbf4"
                          }
                        />
                      )}
                      {type === "flight" && (
                        <>
                          {Array.from({ length: 20 }, (_, n) => (
                            <path key={n} d={`M0 ${((n + 1) * V) / 21}h${U}`} />
                          ))}
                          <path
                            d={`M.7 ${V - 0.2}V.2l-.23 .37M.7 .2l.23 .37`}
                            strokeWidth={0.07}
                            fill="none"
                          />
                        </>
                      )}
                      {type === "bed" && (
                        <>
                          <path d={`M1.45 0v${V}`} />
                          {[0.12, 1.27].map((t) => (
                            <rect
                              key={t}
                              x=".16"
                              y={t}
                              width=".62"
                              height="1"
                              rx=".1"
                            />
                          ))}
                        </>
                      )}
                      {type === "sofa" && (
                        <path d={`M0 .28H${U}M1.15 0V${V}M2.3 0V${V}`} />
                      )}
                      {type === "counter" && (
                        <rect
                          x={U / 2 - 0.48}
                          y=".16"
                          width=".96"
                          height=".52"
                          rx=".04"
                        />
                      )}
                      {type === "basin" && <circle cx=".54" cy=".31" r=".25" />}
                      {type === "shower" && (
                        <path d={`M0 0L${U} ${V}M0 ${V}L${U} 0`} />
                      )}
                      {type === "lounger" && <path d={`M0 .54H${U}`} />}
                    </g>
                  );
                })}
              </g>
            );
          })}
          {edges(l).map(({ x, z, side, length: a, kind }, i) => (
            <g
              key={i}
              transform={`translate(${x} ${z}) rotate(${side ? 90 : 0})`}
            >
              {kind === "door" ? (
                <path
                  d={`M${-a / 2} 0v${-a}a${a} ${a} 0 0 1 ${a} ${a}`}
                  stroke="#776c5a"
                  strokeWidth=".04"
                  fill="none"
                />
              ) : kind === "opening" ? null : (
                <rect
                  x={-a / 2}
                  y={kind === "wall" ? -0.09 : -0.04}
                  height={kind === "wall" ? 0.18 : 0.08}
                  width={a}
                  fill={
                    kind === "window"
                      ? "#498886"
                      : kind === "edge"
                        ? "#acb49c"
                        : "#282e29"
                  }
                />
              )}
            </g>
          ))}
          {l.rooms.map(([n, , x, z, a, b], i) => (
            <g
              key={n}
              transform={`translate(${x + 0.58},${z + b - 0.56})`}
              onClick={() => toggle(i)}
              style={{ cursor: "pointer" }}
            >
              <circle r=".38" fill={chosen === i ? "#9c471d" : "#26352d"} />
              <text fontSize=".42" y=".15" textAnchor="middle" fill="white">
                {i + 1}
              </text>
            </g>
          ))}
          {!f && (
            <text
              x={entry[2] + entry[4] / 2}
              y={entry[3] + entry[5] - 0.2}
              textAnchor="middle"
              fontSize=".4"
              fill="#273429"
            >
              ↑ ENTRY
            </text>
          )}
          <path
            stroke="#273429"
            strokeWidth=".1"
            d={`M0 ${d + 1.5}h3m-3 -.12v.24m3 -.24v.24`}
          />
          <text x="3.34" y={d + 1.64} fontSize=".43">
            3 m
          </text>
          <text
            x={w}
            y={d + 1.64}
            fontSize=".43"
            textAnchor="end"
            fill="#366965"
          >
            Teal · glazing
          </text>
        </svg>
        {chosen >= 0 && (
          <div className="roomChoice">
            <span>
              {l.rooms[chosen][0]} · {l.rooms[chosen][4] * l.rooms[chosen][5]}{" "}
              m²
            </span>
            {chosen >= 0 && (
              <a href={"#room-" + f + "-" + chosen}>View in 3D ↑</a>
            )}
          </div>
        )}
      </div>
      <div>
        <small>Drawing A0{f + 1} · Concept</small>
        <h3>{title}</h3>
        <p>Select a room to locate it on the plan.</p>
        {l.rooms.map(([name, , , , a, b], j) => (
          <button
            key={name}
            aria-pressed={chosen === j}
            onClick={() => toggle(j)}
          >
            <span>{j + 1}</span>
            {name}
            <em>
              {a} × {b} m
            </em>
          </button>
        ))}
      </div>
    </div>
  );
}
export default function StudyPlans({ project: p }: { project: Study }) {
  const [floor, set] = useState(0);
  return (
    <div id="plans" className="studyPlans">
      <small>Spatial study · {p.name}</small>
      <div className="between">
        <h2>Furnished plans</h2>
        {p.levels.length > 1 && (
          <div className="filters">
            {p.levels.map((_, f) => (
              <button key={f} aria-pressed={floor === f} onClick={() => set(f)}>
                {f ? "Upper" : "Ground"}
              </button>
            ))}
          </div>
        )}
      </div>
      {p.levels.map((l, i) => (
        <div key={i} hidden={i !== floor}>
          <Plan level={l} f={i} />
        </div>
      ))}
      <p>
        Nominal dimensions in metres. These fictional schemes illustrate room
        relationships and furniture placement. They are unsuitable for
        construction.
      </p>
    </div>
  );
}
