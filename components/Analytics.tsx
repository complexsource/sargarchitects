"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useAnalytics, Preferences } from "./Consent";
import Script from "next/script";
import { useReportWebVitals } from "next/web-vitals";
const ga = process.env.NEXT_PUBLIC_GA_ID,
  gtm = process.env.NEXT_PUBLIC_GTM_ID;
// Keep tracking state for this document, including across React remounts.
let started = false;
let lastPage: string | undefined;
declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
  }
}
function track(event: string, extra = {}) {
  if (!window.dataLayer) return;
  const params = {
    page_location: location.origin + location.pathname,
    ...extra,
  };
  if (gtm) window.dataLayer.push({ event, ...params });
  else window.gtag("event", event, params);
}
function vital({ name, value }: { name: string; value: number }) {
  track("web_vital", { metric: name, value });
}
export default function Analytics() {
  const path = usePathname(),
    on = useAnalytics() && Boolean(ga || gtm);
  useReportWebVitals(vital);
  useEffect(() => {
    if (!on || started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    if (gtm)
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    else {
      window.gtag("js", new Date());
      window.gtag("config", ga, {
        send_page_view: true,
        cookie_expires: 15552000,
        cookie_update: false,
        page_location: location.origin + location.pathname,
        allow_google_signals: false,
      });
    }
  }, [on]);
  useEffect(() => {
    if (!on) return;
    if (lastPage !== path) {
      // Direct GA sends the landing view with config. GTM uses explicit events.
      if (gtm || lastPage !== undefined)
        track("page_view", { page_title: document.title });
      lastPage = path;
      if (/^\/(services|projects)\//.test(path))
        track(path.startsWith("/projects") ? "view_project" : "view_service");
    }
    const click = (e: MouseEvent) => {
      const el = (e.target as Element).closest<HTMLElement>("a,button");
      const h = el?.getAttribute("href") || "";
      const event =
        el?.dataset.track ||
        (h.startsWith("mailto:")
          ? "email_click"
          : h.startsWith("tel:")
            ? "phone_click"
            : h.includes("wa.me/")
              ? "whatsapp_click"
              : h.startsWith("/contact")
                ? "consultation_click"
                : "");
      if (event) track(event);
    };
    const engaged = window.setTimeout(() => {
      if (!document.hidden) track("engaged_visit");
    }, 30000);
    const thresholds = new Set([25, 50, 75, 90]);
    const scroll = () =>
      thresholds.forEach((n) => {
        if (
          ((scrollY + innerHeight) * 100) /
            document.documentElement.scrollHeight >=
          n
        ) {
          track("scroll_depth", { percent: n });
          thresholds.delete(n);
        }
      });
    const measure = (e: Event) => track((e as CustomEvent).detail),
      error = () => track("frontend_error");
    addEventListener("click", click);
    addEventListener("scroll", scroll);
    addEventListener("measure", measure);
    addEventListener("error", error);
    return () => {
      clearTimeout(engaged);
      removeEventListener("click", click);
      removeEventListener("scroll", scroll);
      removeEventListener("measure", measure);
      removeEventListener("error", error);
    };
  }, [path, on]);
  return (
    <>
      {on && (
        <Script
          src={
            "https://www.googletagmanager.com/" +
            (gtm ? "gtm.js?id=" + gtm : "gtag/js?id=" + ga)
          }
        />
      )}
      <Preferences />
    </>
  );
}
