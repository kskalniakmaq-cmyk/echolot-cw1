"use client";

import { useState } from "react";
import { Evidence } from "@/lib/types";

export function StatCard({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-3 sm:p-4" title={hint}>
      <p className="text-[10px] font-bold uppercase tracking-widest text-muted">{label}</p>
      <p className="mt-1 text-xl font-bold tabular-nums sm:text-2xl">{value}</p>
    </div>
  );
}

export function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[10px] font-semibold text-muted">
      {children}
    </span>
  );
}

export function LikeBadge({ likes }: { likes: number }) {
  return (
    <span className="shrink-0 rounded-md bg-surface-2 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-accent">
      {likes} ♥
    </span>
  );
}

export function SectionHeading({
  kicker,
  title,
  sub,
  id,
}: {
  kicker: string;
  title: string;
  sub: string;
  id: string;
}) {
  return (
    <div id={id} className="scroll-mt-20 pt-10 sm:pt-14">
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">{kicker}</p>
      <h2 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">{sub}</p>
    </div>
  );
}

/** Zitat aus einem Kommentar, mit Quelle (Videotitel) und Likes. */
export function Quote({
  e,
  videoTitle,
}: {
  e: Evidence;
  videoTitle: string;
}) {
  return (
    <li className="flex items-start gap-2 rounded-lg border border-line/60 bg-background/40 p-2.5">
      <LikeBadge likes={e.likes} />
      <div className="min-w-0">
        <p className="text-[13px] leading-relaxed text-foreground/90">„{e.text}“</p>
        <p className="mt-1 truncate text-[10px] text-muted/70">unter: {videoTitle}</p>
      </div>
    </li>
  );
}

/** Aufklappbare Beleg-Liste („n Belege aus den Kommentaren“). */
export function EvidenceList({
  evidence,
  titleOf,
  defaultOpen = false,
}: {
  evidence: Evidence[];
  titleOf: (id: string) => string;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="mt-3">
      <button
        onClick={() => setOpen((v) => !v)}
        className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-accent transition-opacity hover:opacity-80"
      >
        <span
          className={`inline-block transition-transform ${open ? "rotate-90" : ""}`}
          aria-hidden
        >
          ▸
        </span>
        {evidence.length} {evidence.length === 1 ? "Beleg" : "Belege"} aus den Kommentaren
      </button>
      {open && (
        <ul className="card-in mt-2 space-y-2">
          {evidence.map((e, i) => (
            <Quote key={i} e={e} videoTitle={titleOf(e.v)} />
          ))}
        </ul>
      )}
    </div>
  );
}

/** Kopiert ein Text-Briefing in die Zwischenablage, mit kurzem Feedback. */
export function CopyButton({ build, label }: { build: () => string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      onClick={async () => {
        const text = build();
        let ok = false;
        try {
          // Race gegen Timeout: hängende Permission-Prompts blockieren sonst den Fallback
          ok = await Promise.race([
            navigator.clipboard.writeText(text).then(() => true),
            new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 600)),
          ]);
        } catch {
          ok = false;
        }
        if (!ok) {
          // Fallback für Umgebungen ohne Clipboard-API (http, ältere Browser)
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          ok = document.execCommand("copy");
          ta.remove();
        }
        if (ok) {
          setDone(true);
          setTimeout(() => setDone(false), 2500);
        }
      }}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
        done
          ? "border-ok/40 bg-ok/10 text-ok"
          : "border-line bg-surface-2 text-muted hover:text-foreground"
      }`}
    >
      {done ? "✓ Kopiert" : label}
    </button>
  );
}
