"use client";
import { walk } from "./walk";
import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import type { Study } from "../content/collection";
import { scenes } from "./spaces";
import { Arrow } from "./Ui";

export default function StudyTour({ project: p }: { project: Study }) {
  const pin = useRef<HTMLSpanElement>(null);
  const track = useRef<HTMLDivElement>(null),
    surface = useRef<HTMLCanvasElement>(null);
  const [status, set] = useState("loading"),
    [step, show] = useState(0),
    [room, showRoom] = useState(0),
    [enabled, enable] = useState(false),
    [skip, stop] = useState(false);

  const route = useMemo(() => walk(p), [p]);
  const shots = useMemo(() => scenes(p), [p]),
    live = status === "ready",
    active = shots[room];
  useEffect(() => {
    const el = track.current!,
      canvas = surface.current!,
      count = scenes(p).length;
    if (skip) return;
    const abort = new AbortController();
    if (!enabled && matchMedia("(prefers-reduced-motion: reduce)").matches) {
      set("still");
      return;
    }
    set("preparing");
    const timeout = window.setTimeout(fail, 30000);
    abort.signal.addEventListener("abort", () => clearTimeout(timeout));
    let model: Awaited<
        ReturnType<typeof import("./collectionScene").createStudy>
      >,
      progress = -1,
      tick = 0,
      frame = 0,
      last = -1,
      turn = 0,
      drag: number | undefined;
    function render() {
      frame = 0;
      const rect = el.getBoundingClientRect(),
        h = canvas.clientHeight;
      if (!model || !h) return;
      if (rect.bottom <= 0 || rect.top >= innerHeight) {
        progress = -1;
        return;
      }
      const target = Math.max(
        0,
        Math.min(1, -rect.top / Math.max(1, rect.height - h)),
      );
      const dt = Math.min(55, performance.now() - tick);
      tick = performance.now();
      if (enabled || progress < 0 || Math.abs(target - progress) < 0.00004)
        progress = target;
      else {
        const diff = target - progress;
        progress +=
          diff * (1 - Math.exp(-dt / (Math.abs(diff) > 0.05 ? 85 : 110)));
        if (drag === undefined) turn *= Math.exp(-dt / 150);
        request();
      }

      el.style.setProperty("--distance", String(progress));
      const { chapter: i, room: physical } = route.pose(progress);
      showRoom(physical);
      if (last !== i) {
        show(i);
        last = i;
        if (i > 0)
          window.dispatchEvent(
            new CustomEvent("measure", {
              detail: i === count - 1 ? "tour_complete" : "tour_chapter",
            }),
          );
      }
      canvas.dataset.scene = String(i);
      canvas.dataset.atStop = String(
        Math.abs(target - progress) < 0.001 &&
          Math.abs(target - shots[i].time) < 0.002,
      );
      model.draw(
        progress,
        turn,
        pin.current,
        progress !== target || drag !== undefined,
      );
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(render);
    }
    const opts = { signal: abort.signal };
    function fail() {
      if (!abort.signal.aborted) {
        set("failed");
        show(0);
        showRoom(0);
        abort.abort();
        model?.dispose();
        model = undefined;
      }
    }
    async function start() {
      try {
        const { createStudy } = await import("./collectionScene");
        if (abort.signal.aborted) return;
        model = await createStudy(canvas, p, abort.signal);
        if (!model) return;
        if (abort.signal.aborted) {
          model.dispose();
          return;
        }
        if (el.getBoundingClientRect().height <= 0) {
          model.dispose();
          model = undefined;
          clearTimeout(timeout);
          set("still");
          return;
        }
        clearTimeout(timeout);
        model.draw(0);
        set("ready");
        addEventListener("scroll", request, { ...opts, passive: true });
        addEventListener("resize", request, opts);
        canvas.addEventListener("webglcontextlost", fail, opts);
        canvas.addEventListener(
          "pointerdown",
          (e) => {
            drag = e.clientX;
            canvas.setPointerCapture(e.pointerId);
          },
          opts,
        );
        canvas.addEventListener(
          "pointermove",
          (e) => {
            if (drag === undefined) return;
            turn += (e.clientX - drag) * 0.005;
            drag = e.clientX;
            request();
          },
          opts,
        );
        canvas.addEventListener(
          "lostpointercapture",
          () => {
            drag = undefined;
            request();
          },
          opts,
        );
        request();
      } catch {
        fail();
      }
    }
    void start();
    return () => {
      abort.abort();
      cancelAnimationFrame(frame);
      model?.dispose();
    };
  }, [p, enabled, skip, route]);
  function advance(direction: number) {
    go(Math.max(0, Math.min(shots.length - 1, step + direction)));
  }
  function go(i: number) {
    const el = track.current!;
    window.scrollTo({
      top:
        scrollY +
        el.getBoundingClientRect().top +
        shots[i].time * (el.offsetHeight - surface.current!.clientHeight),
      behavior: enabled ? "instant" : "smooth",
    });
  }
  return (
    <div
      ref={track}
      id="walkthrough"
      className="studyTrack"
      style={{
        height:
          live || status === "preparing"
            ? Math.round(route.duration * 11) + "svh"
            : undefined,
      }}
    >
      {live &&
        shots.map(
          ({ level, index }, i) =>
            level >= 0 && (
              <span
                aria-hidden="true"
                key={i}
                id={"room-" + level + "-" + index}
                className="roomTarget"
                style={{
                  top: "calc((100% - 100dvh) * " + shots[i].time + ")",
                }}
              />
            ),
        )}
      <div className="hero studyView" data-tour={status}>
        <Image
          src={(p.views.length ? "/" : "/studies/") + p.slug + ".webp"}
          alt={p.alt}
          width={1580}
          height={980}
          sizes="100vw"
          preload
          quality={85}
        />
        <canvas
          ref={surface}
          aria-label={p.name + " interactive architectural model"}
        />
        {live && <span className="studyPin" ref={pin} hidden />}
        <div className="studyTitle">
          <small>{room ? active.info : p.setting + " · Concept"}</small>
          <h1 className={room ? "visuallyAway" : ""}>{p.name}</h1>
          {room > 0 && <h2 key={room}>{active.name}</h2>}
        </div>
        <div className="studyControls">
          {live ? (
            <>
              <button
                aria-label="Previous view"
                disabled={!step}
                onClick={() => advance(-1)}
              >
                <Arrow angle={180} />
              </button>
              <label>
                <span>
                  {String(step + 1).padStart(2, "0")} / {shots.length}
                </span>
                <select
                  value={step}
                  aria-label="Choose tour view"
                  onChange={(e) => go(Number(e.target.value))}
                >
                  {shots.map((s, i) => (
                    <option key={i} value={i}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
              <button
                aria-label="Next view"
                disabled={step === shots.length - 1}
                onClick={() => advance(1)}
              >
                <Arrow angle={0} />
              </button>
              <span className="dragNote">
                Scroll to explore · Drag to look around
              </span>
            </>
          ) : status === "still" ? (
            <button
              onClick={() => {
                set("loading");
                enable(true);
              }}
            >
              Enable 3D tour
            </button>
          ) : (
            <span>
              {["loading", "preparing"].includes(status)
                ? "Preparing 3D tour…"
                : "Exterior study"}
            </span>
          )}
          <a
            href="#plans"
            onClick={() => {
              if (!live && ["loading", "preparing"].includes(status)) {
                stop(true);
                set("skipped");
              }
            }}
          >
            Floor plans <Arrow angle={90} />
          </a>
        </div>
        <div
          className="shotMeter"
          style={{ width: "calc(var(--distance, 0) * 100%)" }}
        />
      </div>
    </div>
  );
}
