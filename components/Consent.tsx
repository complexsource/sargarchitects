"use client";
import Link from "next/link";
import { useState, useRef, useEffect, useSyncExternalStore } from "react";
import { data } from "../catalog";
const key = "sarg.preferences.v1",
  duration = 180 * 86400000;
type Choices = { analytics: boolean; maps: boolean; expires: number };
let current: Choices | null = null,
  temporary = false;
const listeners = new Set<() => void>();
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
function useChoices() {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
}
function read() {
  try {
    const c = JSON.parse(localStorage.getItem(key) || "null");
    if (
      typeof c?.analytics === "boolean" &&
      typeof c.maps === "boolean" &&
      Number.isFinite(c.expires) &&
      c.expires > Date.now() &&
      c.expires <= Date.now() + duration
    )
      return c as Choices;
  } catch {}
  return null;
}
function clearCookies() {
  const host = location.hostname.split(".");
  for (const c of document.cookie.split(";")) {
    const name = c.trim().split("=")[0];
    if (!/^(_ga($|_)|_gid$|_gat|_gac_|_gcl_)/.test(name)) continue;
    const deletion = name + "=; Max-Age=0; Path=/";
    document.cookie = deletion;
    for (let i = 0; i < host.length - 1; i++)
      document.cookie = deletion + "; Domain=" + host.slice(i).join(".");
  }
}
function apply(c: Choices | null) {
  const revoke = current?.analytics && !c?.analytics;
  current = c;
  if (!c?.analytics) {
    try {
      clearCookies();
    } catch {}
  }
  listeners.forEach((fn) => fn());
  if (revoke && window.dataLayer) {
    const id = process.env.NEXT_PUBLIC_GA_ID;
    if (id) Object.assign(window, { ["ga-disable-" + id]: true });
    window.gtag?.("consent", "update", { analytics_storage: "denied" });
    location.reload();
  }
}
function store(analytics: boolean, maps: boolean) {
  const c = { analytics, maps, expires: Date.now() + duration };
  try {
    localStorage.setItem(key, JSON.stringify(c));
    localStorage.removeItem("analytics");
    temporary = false;
  } catch {
    temporary = true;
  }
  apply(c);
}
export function useAnalytics() {
  return !!useChoices()?.analytics;
}
export function Preferences() {
  return (
    <button
      type="button"
      className="preferences"
      onClick={() => window.dispatchEvent(new Event("sarg-settings"))}
    >
      Cookie settings
    </button>
  );
}
export function Consent() {
  const prefs = useChoices(),
    modal = useRef<HTMLDialogElement>(null);
  const [ask, prompt] = useState(false),
    [analytics, measure] = useState(false),
    [maps, embed] = useState(false);
  function open() {
    measure(current?.analytics ?? false);
    embed(current?.maps ?? false);
    modal.current?.showModal();
  }
  useEffect(() => {
    function refresh() {
      const saved =
        temporary && current && current.expires > Date.now() ? current : read();
      apply(saved);
      prompt(!saved);
    }
    function sync(e: StorageEvent) {
      if (e.key === key || e.key === null) {
        temporary = false;
        refresh();
      }
    }
    refresh();
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", refresh);
    window.addEventListener("sarg-settings", open);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("sarg-settings", open);
    };
  }, []);
  useEffect(() => {
    if (!prefs) return;
    let timer: number;
    function checkExpiry(deadline: number) {
      const remaining = deadline - Date.now();
      if (remaining <= 0) {
        apply(null);
        prompt(true);
        return;
      }
      timer = window.setTimeout(
        () => checkExpiry(deadline),
        Math.min(2147483647, remaining),
      );
    }
    checkExpiry(prefs.expires);
    return () => clearTimeout(timer);
  }, [prefs]);
  function save(a: boolean, m: boolean) {
    modal.current?.close();
    store(a, m);
    prompt(false);
  }
  const buttons = (
    <>
      <button className="pill dark" onClick={() => save(true, true)}>
        Accept All
      </button>
      <button className="pill outline" onClick={() => save(false, false)}>
        Reject All
      </button>
    </>
  );
  return (
    <>
      {ask && !prefs && (
        <aside className="privacyNote" aria-label="Cookie choices">
          <button
            className="later"
            aria-label="Decide later"
            onClick={() => prompt(false)}
          >
            ×
          </button>
          <small>{data.name} · Privacy</small>
          <p>
            Allow Google Maps and optional analytics? Both stay off until you
            agree. Change your choice in the footer.{" "}
            <Link href="/cookies" onClick={() => prompt(false)}>
              Cookie policy
            </Link>
          </p>
          <div className="choices">
            {buttons}
            <button onClick={open}>Customise Preferences</button>
          </div>
        </aside>
      )}
      <dialog className="settings" ref={modal} aria-labelledby="choices-title">
        <button
          aria-label="Close"
          className="close"
          onClick={() => modal.current?.close()}
        >
          ×
        </button>
        <small>Privacy centre</small>
        <h2 id="choices-title">Cookie preferences</h2>
        <p>
          Choose what this browser allows for 180 days. If storage is blocked,
          choices last until you leave or reload.
        </p>
        <strong>Essential · Always on</strong>
        <p>
          Remembers this decision. Forms, plans and tours work without optional
          services.
        </p>
        <label>
          <input
            type="checkbox"
            checked={analytics}
            onChange={(e) => measure(e.target.checked)}
          />
          Analytics
        </label>
        <p>
          Allow Google measurement of visits, tour engagement and performance
          when configured. Turning off active tracking reloads this page.
        </p>
        <label>
          <input
            type="checkbox"
            checked={maps}
            onChange={(e) => embed(e.target.checked)}
          />
          Google Maps
        </label>
        <p>
          Allow embedded maps on our studio and contact pages. Google receives
          network and device information and may use cookies.
        </p>
        <div className="choices">
          {buttons}
          <button className="pill dark" onClick={() => save(analytics, maps)}>
            Save Preferences
          </button>
        </div>
      </dialog>
    </>
  );
}
export function StudioMap() {
  const prefs = useChoices();
  return (
    <div className="studioMap">
      {prefs?.maps ? (
        <iframe
          title="Google Maps – Corporate Road, Prahlad Nagar, Ahmedabad"
          loading="lazy"
          referrerPolicy="no-referrer"
          src={
            "https://www.google.com/maps?q=" +
            encodeURIComponent(data.address) +
            "&z=17&output=embed"
          }
        />
      ) : (
        <div>
          <svg
            width="40"
            height="50"
            viewBox="0 0 40 50"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
          >
            <path d="M20 47 Q3 30 3 19 A17 17 0 1 1 37 19 Q37 30 20 47Z" />
            <circle cx="20" cy="19" r="6" />
          </svg>
          <h3>Corporate Road</h3>
          <small>Prahlad Nagar · Ahmedabad</small>
          <p>
            Allow Google Maps to view the interactive map. Google may use
            cookies and receives your IP address.
          </p>
          <button
            className="pill"
            onClick={() => store(!!prefs?.analytics, true)}
          >
            Allow Google Maps
          </button>
        </div>
      )}
    </div>
  );
}
