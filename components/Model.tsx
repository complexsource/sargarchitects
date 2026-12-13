"use client";
import { useEffect, useRef, useState } from "react";
import { data } from "../catalog";
export default function Model({ index }: { index: number }) {
  const area = useRef<HTMLDivElement>(null),
    [mode, select] = useState("Orbit"),
    [night, toggle] = useState(false),
    [fallback, fail] = useState(false);
  const [ready, setReady] = useState(false);
  const [fraction, setFraction] = useState(50);
  const ref = useRef<ReturnType<typeof import("./scene").create> | null>(null);
  const project = data.projects[index];
  useEffect(() => {
    const element = area.current!;
    let cancelled = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          io.disconnect();
          import("./scene")
            .then(({ create }) => {
              if (!cancelled) {
                ref.current = create(element, index);
                setReady(true);
              }
            })
            .catch(() => fail(true));
        }
      },
      { rootMargin: "250px" },
    );
    io.observe(element);
    return () => {
      cancelled = true;
      io.disconnect();
      ref.current?.dispose();
      ref.current = null;
    };
  }, [index]);
  return (
    <div className="model">
      <small>{project.name} · Spatial study</small>
      <div
        ref={area}
        className="stage"
        role="img"
        aria-label={"Schematic 3D study of " + project.rooms.join(", ")}
        hidden={fallback}
      >
        {!ready && !fallback && <span>Preparing model…</span>}
      </div>
      {fallback ? (
        <p>
          3D rendering is unavailable. Explore the concept drawings instead.
        </p>
      ) : (
        <>
          <div className="filters">
            {["Orbit", "Wireframe", "Compare", "Explode"].map((m) => (
              <button
                disabled={!ready}
                key={m}
                data-track="model_view"
                aria-pressed={mode === m}
                onClick={() => {
                  select(m);
                  ref.current?.change(m, night);
                }}
              >
                {m}
              </button>
            ))}
            <button
              disabled={!ready}
              aria-pressed={night}
              onClick={() => {
                toggle(!night);
                ref.current?.change(mode, !night);
              }}
            >
              Night
            </button>
            {["Turn left", "Turn right", "Zoom in", "Zoom out"].map((n, i) => (
              <button
                disabled={!ready}
                key={n}
                aria-label={n}
                onClick={() => ref.current?.move(i)}
              >
                {["↶", "↷", "+", "−"][i]}
              </button>
            ))}
          </div>
          {mode === "Compare" && (
            <label>
              Wireframe / finished model
              <input
                type="range"
                min="0"
                max="100"
                value={fraction}
                onChange={(e) => {
                  setFraction(+e.target.value);
                  ref.current?.compare(+e.target.value);
                }}
              />
            </label>
          )}
          <p>
            Drag to rotate or use the controls. This simplified model explores
            volume and circulation.
          </p>
        </>
      )}
      <div className="between">
        <a className="line" href="#walkthrough">
          Return to walkthrough ↑
        </a>
        <a className="line" href="#plans">
          View furnished plans ↑
        </a>
      </div>
    </div>
  );
}
