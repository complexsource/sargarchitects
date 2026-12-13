"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { useRef, useState, useEffect } from "react";
import { data, img } from "../catalog";
import { collection } from "../content/collection";

export function Arrow({ angle = -45 }: { angle?: number }) {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      style={{ transform: "rotate(" + angle + "deg)" }}
    >
      <path d="M2 12h19m-8-8 8 8-8 8" />
    </svg>
  );
}
export function Header() {
  const dialog = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const links = Object.entries(data.nav);
  return (
    <header>
      <Link href="/" aria-label="Sarg Architect home">
        <img
          width="520"
          height="161"
          className="logo"
          src="/logo.svg"
          srcSet="/brand.png 520w, /logo.svg 1140w"
          sizes="147px"
          alt="Sarg Architects & Design"
        />
      </Link>
      <nav>
        {links.map(([n, h]) => (
          <Link
            key={n}
            href={h}
            aria-current={
              path === h
                ? "page"
                : path.startsWith(h + "/")
                  ? "location"
                  : undefined
            }
          >
            {n}
          </Link>
        ))}
      </nav>
      <Link className="pill outline" href="/contact">
        Get in touch <Arrow />
      </Link>
      <button
        className="menu"
        aria-label="Open menu"
        onClick={() => dialog.current?.showModal()}
      >
        <i />
        <i />
      </button>
      <dialog ref={dialog} aria-label="Navigation">
        <button
          className="close"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          ×
        </button>
        {[
          ...links,
          ["Process", "/process"],
          ["Planning tools", "/planning"],
          ["Gallery", "/gallery"],
          ["FAQs", "/faq"],
          ["Ahmedabad studio", "/ahmedabad"],
          ["Contact", "/contact"],
        ].map(([n, h]) => (
          <Link key={n} href={h} onClick={() => dialog.current?.close()}>
            {n}
          </Link>
        ))}
      </dialog>
    </header>
  );
}
const count = data.projects.length;
export function Grid({ gallery = false, limit = count }) {
  const [category, filter] = useState("All"),
    [active, set] = useState(0),
    modal = useRef<HTMLDialogElement>(null);
  const listing = !gallery && limit === count;
  const indices = Array.from({ length: count }, (_, i) =>
    listing ? (i + count - collection.length) % count : i,
  ).slice(0, limit);
  const Heading = limit === count ? "h2" : "h3";
  const p = data.projects[active];
  return (
    <>
      {!gallery && limit === count && (
        <div className="filters">
          {["All", ...new Set(data.projects.map((p) => p.category))].map(
            (c) => (
              <button
                key={c}
                aria-pressed={c === category}
                onClick={() => filter(c)}
              >
                {c}
              </button>
            ),
          )}
        </div>
      )}
      <div className="grid">
        {indices.map((i, position) => {
          const item = data.projects[i];
          const study = collection.find((s) => s.slug === item.slug);
          const content = (
            <>
              <div className="photo">
                <Image
                  src={img(i)}
                  fill
                  sizes={
                    listing && position === 0
                      ? "92vw"
                      : "(max-width:760px) 100vw, 46vw"
                  }
                  alt={item.alt}
                  preload={position === 0 && limit === count}
                  fetchPriority={
                    position === 0 && limit === count ? "high" : undefined
                  }
                />
              </div>
              {listing && (
                <span className="tourTag">
                  <i /> Explore in 3D
                </span>
              )}
              <small>
                {listing && study
                  ? study.setting
                  : item.category + " · Concept"}
              </small>
              <Heading>
                {item.name} <Arrow />
              </Heading>
              {listing && (
                <span className="studyStyle">
                  {study?.style ?? item.materials}
                </span>
              )}
            </>
          );
          return gallery ? (
            <button
              key={i}
              onClick={() => {
                set(i);
                modal.current?.showModal();
              }}
            >
              {content}
            </button>
          ) : category === "All" || category === item.category ? (
            <Link key={i} href={"/projects/" + item.slug}>
              {content}
            </Link>
          ) : null;
        })}
      </div>
      {gallery && (
        <dialog
          className="lightbox"
          ref={modal}
          aria-label="Gallery viewer"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") set((active + 1) % count);
            if (e.key === "ArrowLeft") set((active + count - 1) % count);
          }}
        >
          <button
            className="close"
            aria-label="Close"
            onClick={() => modal.current?.close()}
          >
            ×
          </button>
          <img src={img(active)} alt={p.alt} />
          <div className="galleryMaterial" aria-live="polite">
            {p.materials}
          </div>
          <div className="between">
            <button
              aria-label="Previous"
              onClick={() => set((active + count - 1) % count)}
            >
              <Arrow angle={180} />
            </button>
            <Link href={"/projects/" + p.slug}>{p.name} ↗</Link>
            <button aria-label="Next" onClick={() => set((active + 1) % count)}>
              <Arrow angle={0} />
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
export function Form() {
  const [enabled, enable] = useState<boolean | null>(null);
  useEffect(() => {
    fetch("/api/enquiry", { cache: "no-store" })
      .then((r) => r.json())
      .then((v) => enable(v.enabled === true))
      .catch(() => enable(false));
  }, []);
  const [topic, set] = useState("General enquiry"),
    [status, update] = useState(""),
    [mail, draft] = useState("");
  const topics = [
    "General enquiry",
    ...data.services.map((s) => String(s[1])),
    ...data.projects.map((p) => p.name),
  ];
  useEffect(() => {
    const t = new URLSearchParams(location.search).get("topic");
    if (t && topics.includes(t)) set(t);
  }, []);
  return (
    <form
      onChange={() => {
        draft("");
        if (status !== "Sending…") update("");
      }}
      onSubmit={async (e) => {
        e.preventDefault();
        if (enabled === null || status === "Sending…") return;
        const f = e.currentTarget;
        const body = Object.fromEntries(new FormData(f));
        if (
          String(body.message).trim().length < 10 ||
          String(body.name).trim().length < 2
        ) {
          update(
            "Enter at least two characters for your name and ten for the project details.",
          );
          return;
        }
        const { meeting, ...fields } = body;
        fields.message =
          "Meeting preference — " + meeting + "\n" + body.message;
        if (!enabled) {
          const href =
            "mailto:" +
            data.email +
            "?subject=" +
            encodeURIComponent("Sarg — " + body.topic) +
            "&body=" +
            encodeURIComponent(
              [
                body.kind,
                body.topic,
                fields.message,
                body.name,
                body.email,
              ].join("\n\n"),
            );
          draft(href);
          location.href = href;
          return;
        }
        update("Sending…");
        try {
          const res = await fetch("/api/enquiry", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(fields),
          });
          if (res.status === 409) {
            update(
              "This request was already submitted. Please check your inbox before trying again.",
            );
            return;
          }
          if (res.status === 429) {
            update("Please wait ten minutes before sending another request.");
            return;
          }
          if (!res.ok) throw Error();
          const result = await res.json();
          update(
            "Thank you. Your request has been sent to the studio. " +
              (result.reference || "") +
              (result.confirmation === false
                ? " We couldn’t send your confirmation email. Please keep this reference."
                : " Please check your inbox for a confirmation."),
          );
          window.dispatchEvent(
            new CustomEvent("measure", {
              detail:
                body.kind === "Consultation"
                  ? "consultation_request"
                  : "generate_lead",
            }),
          );
          f.reset();
        } catch {
          update(
            "Could not send. Please retry later or email the studio directly.",
          );
        }
      }}
    >
      <label>
        Your name
        <input
          required
          autoComplete="name"
          name="name"
          minLength={2}
          maxLength={90}
        />
      </label>
      <label>
        Email address
        <input
          required
          type="email"
          name="email"
          autoComplete="email"
          maxLength={200}
        />
      </label>
      <label>
        Request
        <select name="kind">
          <option>Consultation</option>
          <option>Project enquiry</option>
        </select>
      </label>
      <label>
        Interest
        <select
          name="topic"
          value={topic}
          onChange={(e) => set(e.target.value)}
        >
          {topics.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label>
        Meeting preference
        <select name="meeting">
          <option>Discuss by email</option>
          <option>Ahmedabad studio visit</option>
          <option>Video consultation</option>
        </select>
      </label>
      <label>
        Project details
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={1700}
          placeholder="Site location, priorities and preferred meeting times"
          rows={5}
        />
      </label>
      <input hidden tabIndex={-1} autoComplete="off" name="website" />
      <p>
        {enabled
          ? "We’ll send your details to the studio and a confirmation to your email."
          : "Your email app will open a draft for you to review and send."}{" "}
        <Link href="/privacy">Privacy policy</Link>
      </p>
      <button
        disabled={enabled === null || status === "Sending…"}
        className="pill dark"
        data-track={enabled ? "request_start" : "email_draft"}
      >
        {status === "Sending…"
          ? status
          : enabled === null
            ? "Checking email…"
            : enabled
              ? "Send request"
              : "Continue in email"}{" "}
        <Arrow />
      </button>
      <p role="status">
        {status}
        {mail && (
          <>
            Send the draft in your email app to finish.{" "}
            <a href={mail}>Reopen draft</a> or write to {data.email}.
          </>
        )}
      </p>
    </form>
  );
}
