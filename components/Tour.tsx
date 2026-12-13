"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { data } from "../catalog";
import { Arrow } from "./Ui";
import { guide, type View } from "./tourGuide";
export default function Tour({ detail = false }: { detail?: boolean }) {
  const track = useRef<HTMLElement>(null),
    screen = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<
    "loading" | "ready" | "still" | "failed"
  >("loading");
  const [{ step, pins }, present] = useState<View>({ step: 0, pins: [] });
  const [labels, toggle] = useState(true);
  const room = guide[step];
  const [optIn, enable] = useState(false);
  const cancelLoading = useRef<() => void>(() => {});
  useEffect(() => {
    const el = track.current!,
      view = screen.current!,
      surface = canvas.current!;
    let completed = false,
      disposed = false,
      stopped = false,
      raf = 0,
      scene: { draw: (t: number) => void; dispose: () => void } | undefined;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function update() {
      raf = 0;
      if (!scene || document.hidden) return;
      const rect = el.getBoundingClientRect(),
        height = view.offsetHeight;
      if (rect.bottom < 0 || rect.top > height) return;
      const t = Math.max(
        0,
        Math.min(1, -rect.top / Math.max(1, rect.height - height)),
      );
      scene.draw(t);
      view.style.setProperty("--title", String(Math.max(0, 1 - t * 25)));

      if (t >= 0.985 && !completed) {
        completed = true;
        window.dispatchEvent(
          new CustomEvent("measure", { detail: "tour_complete" }),
        );
      }
    }
    function request() {
      if (!raf) raf = requestAnimationFrame(update);
    }
    let deadline: number;
    function fallback() {
      if (disposed) return;
      clearTimeout(deadline);
      stopped = true;
      scene?.dispose();
      scene = undefined;
      el.classList.remove("moving");
      present({ step: 0, pins: [] });
      view.style.removeProperty("--title");
      setStatus("failed");
    }
    async function start() {
      if (reduced.matches && !optIn) {
        setStatus("still");
        return;
      }
      cancelLoading.current = fallback;
      deadline = window.setTimeout(fallback, 30000);
      el.classList.add("moving");
      try {
        if (
          surface.transferControlToOffscreen &&
          typeof OffscreenCanvas !== "undefined" &&
          typeof createImageBitmap !== "undefined"
        ) {
          // Wait for the first effect cleanup in development before transferring ownership.
          await Promise.resolve();
          if (disposed) return;
          const worker = new Worker(
            new URL("./tour.worker.ts", import.meta.url),
            { type: "module" },
          );
          const transfer = surface.transferControlToOffscreen();
          let busy = true,
            pending: number | undefined;
          const size = () => ({
            width: view.clientWidth,
            height: view.clientHeight,
            dpr: devicePixelRatio,
          });
          const draw = (t: number) => {
            surface.dataset.rendered = "false";
            if (busy) {
              pending = t;
              return;
            }
            busy = true;
            worker.postMessage({ t, ...size() });
          };
          scene = { draw, dispose: () => worker.terminate() };
          worker.onerror = fallback;
          worker.onmessage = ({ data }) => {
            if (disposed || stopped) return;
            if (data === "failed") {
              fallback();
              return;
            }
            present(data);
            busy = false;
            surface.dataset.rendered = String(pending === undefined);
            clearTimeout(deadline);
            if (pending === undefined) setStatus("ready");
            if (pending !== undefined) {
              const latest = pending;
              pending = undefined;
              draw(latest);
            }
          };
          worker.postMessage({ canvas: transfer, t: 0, ...size() }, [transfer]);
          update();
          return;
        }
        const mod = await import("./house");
        if (disposed) return;
        if (stopped) return;
        const model = await mod.build(surface, view.clientWidth);
        if (disposed || stopped) {
          model.dispose();
          return;
        }
        scene = {
          draw: (t) =>
            present(
              model.draw(
                t,
                view.clientWidth,
                view.clientHeight,
                devicePixelRatio,
              ),
            ),
          dispose: model.dispose,
        };
        update();
        clearTimeout(deadline);
        setStatus("ready");
      } catch (e) {
        if (!disposed) {
          console.warn("House tour unavailable", e);
          fallback();
        }
      }
    }
    void start();
    const resize = new ResizeObserver(request);
    resize.observe(view);
    addEventListener("scroll", request, { passive: true });
    document.addEventListener("visibilitychange", request);
    surface.addEventListener("webglcontextlost", fallback);
    return () => {
      disposed = true;
      clearTimeout(deadline);
      cancelAnimationFrame(raf);
      resize.disconnect();
      removeEventListener("scroll", request);
      document.removeEventListener("visibilitychange", request);
      surface.removeEventListener("webglcontextlost", fallback);
      scene?.dispose();
    };
  }, [optIn]);
  function jump(n: number) {
    const el = track.current!,
      view = screen.current!;
    const t = guide[n].stop / 68.8;
    window.dispatchEvent(
      new CustomEvent("measure", { detail: "tour_chapter" }),
    );
    const dest =
      scrollY +
      el.getBoundingClientRect().top +
      t * (el.offsetHeight - view.offsetHeight);
    window.scrollTo({ top: dest, behavior: "smooth" });
  }
  const live = status === "ready";
  return (
    <section
      ref={track}
      id="walkthrough"
      className="tour"
      aria-label="Canopy House, a residential concept"
    >
      <div
        className="tourLoader"
        aria-hidden={status !== "loading"}
        data-loading={status === "loading"}
      >
        <div className="loaderMark" role="status">
          <svg viewBox="0 0 300 102" fill="none" aria-hidden="true">
            <path
              opacity=".28"
              d="M4 85H296M50 98V27M183 5V98M247 98V30M23 51H278"
            />
            <path
              pathLength="1"
              className="facade"
              d="M19 85H281M50 85V51L183 19L254 39V45L183 26L50 57M183 26V85M247 43V85M44 70L183 53L260 65V69L183 58L44 74ZM62 55V68M85 49V65M106 44V62M129 39V59M154 33V56M193 29V54M201 31V56M209 33V57M217 35V58M225 37V60M233 39V61M94 69V85M112 67V85M142 63V85M161 61V85M205 61V85M228 65V85"
            />
          </svg>
          <img
            src="/logo.svg"
            srcSet="/brand.png 520w, /logo.svg 1140w"
            sizes="220px"
            width="520"
            height="161"
            alt="SARG Architects & Design"
          />
          <span>Loading house tour</span>
        </div>
        <button type="button" onClick={() => cancelLoading.current()}>
          Continue without 3D
        </button>
      </div>
      <div className="hero walkthrough" ref={screen} data-state={status}>
        <div className="tourPoster">
          <Image
            className="poster"
            src="/tour/canopy.webp"
            alt="Canopy House residential concept at sunset"
            fill
            sizes="100vw"
            preload
            quality={85}
          />
        </div>
        <canvas aria-hidden="true" ref={canvas} />
        <div className="statement">
          <div className="micro">Canopy House · Residential concept</div>
          <h1>
            {detail ? "Canopy" : data.headline[0]}
            <br />
            <em>{detail ? "House" : data.headline[1]}</em>
          </h1>
        </div>

        {live && step > 0 && (
          <>
            <button
              className="labelSwitch"
              aria-pressed={labels}
              onClick={() => toggle(!labels)}
            >
              <span aria-hidden="true" />{" "}
              {labels ? "Hide labels" : "Show labels"}
            </button>
            {labels &&
              pins.map((p) => (
                <div
                  className={
                    "detailPin " + (p.side === 1 ? "toRight" : "toLeft")
                  }
                  key={p.name}
                  style={{ left: p.x, top: p.y }}
                >
                  <i />
                  <span>{p.name}</span>
                </div>
              ))}
            <div className="roomCaption" key={room.name}>
              <small>
                {step === 7
                  ? "Ground to upper floor"
                  : step < 8
                    ? "Ground floor"
                    : step < 15
                      ? "Upper floor"
                      : "Outdoors"}
              </small>
              <div>{room.name}</div>
              <p>{room.note}</p>
            </div>
          </>
        )}
        {live && !detail && step === guide.length - 1 && (
          <a href="/projects/canopy-house#plans" className="planJump">
            View plans ↗
          </a>
        )}
        <div className="tourBar">
          {live ? (
            <>
              <div className="chapter" aria-live="polite">
                <span>
                  {String(step + 1).padStart(2, "0")} / {guide.length}
                </span>
                <strong key={step}>{room.name}</strong>
              </div>
              <div className="timeline" aria-label="Tour chapters">
                {guide.map(({ name }, n) => (
                  <button
                    key={name}
                    aria-label={"Go to " + name}
                    title={name}
                    aria-current={step === n ? "step" : undefined}
                    onClick={() => jump(n)}
                  />
                ))}
              </div>
              <a href={detail ? "#plans" : "#studio"}>
                {detail
                  ? "Floor plans"
                  : step === guide.length - 1
                    ? "Continue to studio"
                    : "Skip tour"}{" "}
                <Arrow angle={90} />
              </a>
            </>
          ) : (
            <a href={detail ? "#plans" : "#studio"}>
              {detail ? "Floor plans" : "Explore the studio"}{" "}
              <Arrow angle={90} />
            </a>
          )}
        </div>
        {status === "still" && (
          <button
            className="enter"
            onClick={() => {
              setStatus("loading");
              enable(true);
            }}
          >
            Enable 3D tour <Arrow angle={90} />
          </button>
        )}
        {live && step === 0 && (
          <button className="enter" onClick={() => jump(1)}>
            <Arrow angle={90} />
            Scroll to enter
          </button>
        )}
      </div>
    </section>
  );
}
