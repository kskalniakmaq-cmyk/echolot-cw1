"use client";

import { useMemo, useState } from "react";
import raw from "@/data/echolot.json";
import { EcholotData, formatDate, formatViews, Idea, Platform } from "@/lib/types";
import {
  CopyButton,
  EvidenceList,
  LikeBadge,
  Quote,
  SectionHeading,
  Tag,
} from "@/components/ui";

const data = raw as EcholotData;

const NAV = [
  { id: "ideen", label: "Content-Ideen" },
  { id: "fragen", label: "Fragen-Radar" },
  { id: "mythen", label: "Mythen" },
  { id: "erfolge", label: "Erfolge" },
  { id: "feedback", label: "Feedback" },
  { id: "videos", label: "Videos" },
] as const;

const PLATFORM_LABEL: Record<Platform, string> = {
  youtube: "▶ YouTube",
  tiktok: "♪ TikTok",
  instagram: "◎ Instagram",
};

const PLATFORM_BADGE: Record<Platform, string> = {
  youtube: "text-danger border-danger/30 bg-danger/10",
  tiktok: "text-foreground border-line bg-surface-2",
  instagram: "text-warn border-warn/30 bg-warn/10",
};

const FEEDBACK_BADGE: Record<string, string> = {
  fachlich: "text-warn border-warn/30 bg-warn/10",
  fehler: "text-danger border-danger/30 bg-danger/10",
  stil: "text-accent border-accent/30 bg-accent/10",
  technik: "text-muted border-line bg-surface-2",
  produkt: "text-ok border-ok/30 bg-ok/10",
  inhalt: "text-warn border-warn/30 bg-warn/10",
};

function ideaBriefing(idea: Idea, titleOf: (id: string) => string): string {
  return [
    `# Content-Idee: ${idea.title}`,
    ``,
    idea.pitch,
    ``,
    `**Format:** ${idea.format}`,
    `**Nachfrage-Score:** ${idea.score}/100`,
    ``,
    `## Original-Kommentare als Beleg`,
    ...idea.evidence.map((e) => `- (${e.likes} Likes) „${e.text}“ — unter: ${titleOf(e.v)}`),
    ``,
    `Quelle: Echolot — Kommentar-Analyse von ${data.meta.commentCount.toLocaleString("de-DE")} Kommentaren, Stand ${formatDate(data.meta.generatedAt)}`,
  ].join("\n");
}

export default function Home() {
  const [videoSort, setVideoSort] = useState<"views" | "fragen" | "erfolge">("views");
  const [videoPlatform, setVideoPlatform] = useState<Platform | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const titleOf = useMemo(() => {
    const map = new Map(data.videos.map((v) => [v.id, v.title]));
    return (id: string) => map.get(id) ?? id;
  }, []);

  const sortedVideos = useMemo(() => {
    // Instagram liefert anonym keine Views → Likes als Reichweiten-Ersatz beim Sortieren
    const reach = (v: (typeof data.videos)[number]) => (v.views > 0 ? v.views : (v.likes ?? 0));
    let list = data.videos.filter((v) => (videoPlatform ? v.platform === videoPlatform : true));
    list = [...list].sort((a, b) =>
      videoSort === "views" ? reach(b) - reach(a) : b[videoSort] - a[videoSort]
    );
    return list;
  }, [videoSort, videoPlatform]);

  const maxScore = Math.max(...data.ideas.map((i) => i.score));

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 sm:px-6">
      {/* Header */}
      <header className="sticky top-0 z-20 -mx-4 border-b border-line/70 bg-background/85 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex items-center gap-3">
            {/* Wolf-Logo: das Ohr des Wolfs (Schwester von Witterungs Nase) */}
            <div className="relative flex size-9 items-center justify-center overflow-hidden rounded-xl border border-line bg-surface shadow-[0_0_20px_rgba(45,212,191,0.15)]">
              <span className="sonar-ring absolute size-6 rounded-full border border-accent/30" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo_transparent.png" alt="Echolot Logo" className="size-8" />
            </div>
            <div>
              <h1 className="font-anton text-lg leading-none tracking-wide">
                Echolot<span className="text-accent">.</span>
              </h1>
              <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-muted">
                <span className="live-dot inline-block size-1.5 rounded-full bg-ok" />
                Das Community-Ohr für Chris · Stand {formatDate(data.meta.generatedAt)}
              </p>
            </div>
          </div>
          {/* Desktop-Navigation */}
          <nav className="ml-auto hidden gap-1 md:flex">
            {NAV.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                className="whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold text-muted transition-colors hover:bg-surface hover:text-foreground"
              >
                {n.label}
              </a>
            ))}
          </nav>
          {/* Mobile: Burger-Button */}
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label="Menü öffnen"
            className="ml-auto inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface text-foreground md:hidden"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {menuOpen ? (
                <>
                  <path d="M6 6l12 12" />
                  <path d="M18 6L6 18" />
                </>
              ) : (
                <>
                  <path d="M4 7h16" />
                  <path d="M4 12h16" />
                  <path d="M4 17h16" />
                </>
              )}
            </svg>
          </button>
        </div>

        {/* Mobile: Dropdown-Menü */}
        {menuOpen && (
          <>
            <div
              className="fixed inset-0 z-20 md:hidden"
              onClick={() => setMenuOpen(false)}
              aria-hidden
            />
            <nav className="card-in absolute inset-x-3 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-line bg-surface-2 shadow-2xl shadow-black/60 md:hidden">
              {NAV.map((n, i) => (
                <a
                  key={n.id}
                  href={`#${n.id}`}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center justify-between px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-surface active:bg-surface ${
                    i > 0 ? "border-t border-line/60" : ""
                  }`}
                >
                  {n.label}
                  <span className="text-muted/60" aria-hidden>
                    →
                  </span>
                </a>
              ))}
            </nav>
          </>
        )}
      </header>

      {/* Intro + KPIs */}
      <section className="pt-10 sm:pt-16">
        <p className="etikett text-muted">Community-Radar · YouTube / Instagram / TikTok</p>
        <h2 className="font-anton mt-3 max-w-4xl text-[2.4rem] leading-[0.98] sm:text-6xl">
          Deine Community sagt
          <br />
          dir längst, <span className="marker mt-2 inline-block -rotate-1">was sie sehen will.</span>
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          Echolot hört in die Kommentare unter deinen Posts rein — auf YouTube, Instagram und
          TikTok — und destilliert daraus, was sonst im Rauschen untergeht: Content-Ideen mit
          belegter Nachfrage, wiederkehrende Fragen, Mythen im eigenen Publikum — und die
          Erfolgsgeschichten, die dein bestes Marketing sind. Alles echte Kommentare, jede Zahl
          klickbar belegt.
        </p>
        <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4 border-l-2 border-accent pl-5">
          {[
            [data.meta.commentCount.toLocaleString("de-DE"), "Kommentare", `Top-Kommentare unter ${data.meta.videoCount} Posts auf YouTube, Instagram & TikTok`],
            [String(data.meta.questionCount), "Offene Fragen", "Kommentare mit direkter Frage an Chris"],
            [String(data.meta.storyCount), "Erfolgsgeschichten", "Kommentare mit konkreter kg-Abnahme"],
            [String(data.ideas.length), "Content-Ideen", "Aus Wünschen und Fragen destillierte Video-Ideen"],
          ].map(([value, label, hint]) => (
            <div key={label} title={hint}>
              <p className="font-anton text-3xl leading-none text-foreground sm:text-4xl">
                {value}
              </p>
              <p className="etikett mt-1.5 text-muted">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Content-Ideen */}
      <SectionHeading
        id="ideen"
        kicker="Das Herzstück"
        title="Content-Ideen mit belegter Nachfrage"
        sub="Nicht ausgedacht, sondern gezählt: Jede Idee entsteht aus echten Kommentar-Wünschen, sortiert nach Nachfrage-Score (Häufigkeit × Likes × Streuung über Videos). Der Briefing-Button kopiert Idee samt Original-Zitaten fürs Content-Team."
      />
      <div className="mt-5 space-y-3">
        {data.ideas.map((idea, rank) => (
          <article
            key={idea.id}
            className="card-in lift rounded-2xl border border-line bg-surface p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-start gap-3">
              <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-xs font-bold tabular-nums text-accent">
                {rank + 1}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-bold leading-snug">{idea.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{idea.pitch}</p>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <Tag>📼 {idea.format}</Tag>
                  {idea.tags.map((t) => (
                    <Tag key={t}>{t}</Tag>
                  ))}
                </div>
              </div>
              <div className="flex w-full shrink-0 items-center justify-between gap-3 sm:w-auto sm:flex-col sm:items-end">
                <div className="text-right">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted">
                    Nachfrage
                  </p>
                  <p className="text-lg font-bold tabular-nums text-accent">{idea.score}</p>
                  <div className="mt-1 h-1 w-20 overflow-hidden rounded-full bg-surface-2">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${(idea.score / maxScore) * 100}%` }}
                    />
                  </div>
                </div>
                <CopyButton
                  label="Briefing kopieren"
                  build={() => ideaBriefing(idea, titleOf)}
                />
              </div>
            </div>
            <EvidenceList evidence={idea.evidence} titleOf={titleOf} defaultOpen={rank === 0} />
          </article>
        ))}
      </div>

      {/* Fragen-Radar */}
      <SectionHeading
        id="fragen"
        kicker="FAQ-Kandidaten"
        title="Fragen-Radar: Was die Community immer wieder fragt"
        sub={`${data.meta.questionCount} direkte Fragen in der Stichprobe — die meisten unbeantwortet. Geclustert ergeben sie die FAQ-Seite, die sich dein Support-Postfach wünscht: einmal beantworten statt hundertmal.`}
      />
      <div className="mt-5 grid gap-3 lg:grid-cols-2">
        {data.questions.map((q) => (
          <article key={q.id} className="card-in lift rounded-2xl border border-line bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-[15px] font-bold leading-snug">{q.question}</h3>
              <span className="shrink-0 rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-bold tabular-nums text-accent">
                {q.count}×
              </span>
            </div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{q.note}</p>
            <EvidenceList evidence={q.evidence} titleOf={titleOf} />
          </article>
        ))}
      </div>

      {/* Mythen */}
      <SectionHeading
        id="mythen"
        kicker="Im eigenen Publikum"
        title="Mythen, die unter deinen Videos kursieren"
        sub="Falschinfos gibt es nicht nur bei anderen Kanälen — sie stehen auch in deinen eigenen Kommentarspalten. Jeder Mythos mit Einordnung und Original-Zitat. Die reichweitenstarken Fremd-Videos dazu findet die Schwester-App Witterung."
      />
      <div className="mt-5 grid gap-3 lg:grid-cols-2">
        {data.myths.map((m) => (
          <article key={m.id} className="card-in lift rounded-2xl border border-line bg-surface p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-danger">
              Behauptung
            </p>
            <h3 className="mt-1 text-[15px] font-bold leading-snug">„{m.claim}“</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{m.note}</p>
            <ul className="mt-3">
              <Quote e={m.evidence} videoTitle={titleOf(m.evidence.v)} />
            </ul>
          </article>
        ))}
      </div>
      <p className="mt-3 text-center text-xs text-muted">
        Reichweitenstarke Falschinfo-Videos anderer Kanäle? →{" "}
        <a
          href="https://witterung.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-accent hover:underline"
        >
          Witterung, der Falschinfo-Radar
        </a>
      </p>

      {/* Erfolgsgeschichten */}
      <SectionHeading
        id="erfolge"
        kicker="Social Proof"
        title="Erfolgsgeschichten aus den Kommentaren"
        sub={`${data.meta.storyCount} Kommentare mit konkreter kg-Angabe in der Stichprobe. Mit Einverständnis der Verfasser: fertiges Material für Community-Posts, Shorts und die WPF-Landingpage.`}
      />
      <div className="mt-5 columns-1 gap-3 sm:columns-2 lg:columns-3 [&>*]:mb-3 [&>*]:break-inside-avoid">
        {data.stories.map((s, i) => (
          <article key={i} className="card-in lift rounded-2xl border border-line bg-surface p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-lg bg-ok/10 px-2 py-1 text-xs font-bold text-ok">
                {s.kg}
              </span>
              <LikeBadge likes={s.likes} />
            </div>
            <p className="mt-2.5 text-[13px] leading-relaxed text-foreground/90">„{s.text}“</p>
            <p className="mt-2 truncate text-[10px] text-muted/70">unter: {titleOf(s.v)}</p>
          </article>
        ))}
      </div>

      {/* Feedback */}
      <SectionHeading
        id="feedback"
        kicker="Qualitäts-Radar"
        title="Feedback, das sonst untergeht"
        sub="Fachliche Einwände, Fehler-Hinweise mit Zeitstempel, Stil-Feedback und Produkt-Signale — die Kommentare, die man als Creator wirklich lesen sollte, herausgefiltert aus dem Lob."
      />
      <div className="mt-5 space-y-3">
        {data.feedback.map((f) => (
          <article
            key={f.id}
            className="card-in lift flex flex-col gap-2 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-start sm:gap-4"
          >
            <span
              className={`inline-flex w-fit shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${FEEDBACK_BADGE[f.type]}`}
            >
              {f.type}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-[15px] font-bold leading-snug">{f.title}</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-muted">{f.note}</p>
              <ul className="mt-2.5">
                <Quote e={f.evidence} videoTitle={titleOf(f.evidence.v)} />
              </ul>
            </div>
          </article>
        ))}
      </div>

      {/* Videos */}
      <SectionHeading
        id="videos"
        kicker="Die Datenbasis"
        title={`${data.meta.videoCount} Quellen auf 3 Plattformen`}
        sub="YouTube mit vollen Kommentar-Analysen, Instagram mit den Top-Kommentaren pro Post, TikTok als Engagement-Radar. Auffällig: TikTok hat mit Abstand die höchste Kommentar-Dichte — 2.824 Kommentare auf 81 Tsd. Views (3,5 %) gegenüber ~0,1 % auf YouTube. Dort brennt die Diskussion."
      />
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-full text-[10px] font-bold uppercase tracking-widest text-muted sm:w-auto">
            Plattform:
          </span>
          <button
            onClick={() => setVideoPlatform(null)}
            className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
              videoPlatform === null
                ? "border-accent/40 bg-accent/10 text-accent"
                : "border-line bg-surface text-muted hover:text-foreground"
            }`}
          >
            Alle
          </button>
          {(Object.keys(PLATFORM_LABEL) as Platform[]).map((p) => (
            <button
              key={p}
              onClick={() => setVideoPlatform(videoPlatform === p ? null : p)}
              className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                videoPlatform === p
                  ? "border-accent/40 bg-accent/10 text-accent"
                  : "border-line bg-surface text-muted hover:text-foreground"
              }`}
            >
              {PLATFORM_LABEL[p]}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-full text-[10px] font-bold uppercase tracking-widest text-muted sm:w-auto">
            Sortieren:
          </span>
          {(
            [
              ["views", "Reichweite"],
              ["fragen", "Fragen"],
              ["erfolge", "Erfolge"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setVideoSort(key)}
              className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                videoSort === key
                  ? "border-accent/40 bg-accent/10 text-accent"
                  : "border-line bg-surface text-muted hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3 space-y-2">
        {sortedVideos.map((v) => (
          <a
            key={v.id}
            href={v.url}
            target="_blank"
            rel="noopener noreferrer"
            className="card-in lift flex items-center gap-3 rounded-xl border border-line bg-surface p-2.5"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={v.thumb}
              alt=""
              className="h-12 w-[85px] shrink-0 rounded-lg border border-line object-cover"
              loading="lazy"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span
                  className={`shrink-0 rounded border px-1 py-px text-[9px] font-bold ${PLATFORM_BADGE[v.platform]}`}
                >
                  {PLATFORM_LABEL[v.platform]}
                </span>
                <p className="truncate text-[13px] font-semibold">{v.title}</p>
              </div>
              <p className="mt-0.5 text-[11px] text-muted">
                {v.views > 0
                  ? `${formatViews(v.views)} Views`
                  : `${formatViews(v.likes ?? 0)} Likes`}
                {" · "}
                {formatDate(v.uploaded)}
                {v.commentTotal
                  ? ` · ${v.commentTotal.toLocaleString("de-DE")} Kommentare`
                  : v.type === "reaktion"
                    ? " · Reaktion"
                    : " · Ratgeber"}
              </p>
              {/* Mobile: kompakte Stats (Desktop zeigt sie rechts als Spalten) */}
              {v.platform === "youtube" ? (
                <p className="mt-0.5 text-[10px] font-semibold tabular-nums text-muted/80 sm:hidden">
                  {v.fragen} Fragen · <span className="text-ok">{v.erfolge} Erfolge</span> ·{" "}
                  <span className="text-warn">{v.wuensche} Wünsche</span>
                </p>
              ) : (
                <p className="mt-0.5 text-[10px] font-semibold tabular-nums text-accent/90 sm:hidden">
                  {v.analyzed > 0 ? `${v.analyzed} Kommentare analysiert` : "Metadaten-Radar"}
                </p>
              )}
            </div>
            {v.platform === "youtube" ? (
              <div className="hidden shrink-0 gap-4 text-right sm:flex">
                <div>
                  <p className="text-sm font-bold tabular-nums">{v.fragen}</p>
                  <p className="text-[9px] uppercase tracking-wider text-muted">Fragen</p>
                </div>
                <div>
                  <p className="text-sm font-bold tabular-nums text-ok">{v.erfolge}</p>
                  <p className="text-[9px] uppercase tracking-wider text-muted">Erfolge</p>
                </div>
                <div>
                  <p className="text-sm font-bold tabular-nums text-warn">{v.wuensche}</p>
                  <p className="text-[9px] uppercase tracking-wider text-muted">Wünsche</p>
                </div>
              </div>
            ) : (
              <div className="hidden shrink-0 text-right sm:block">
                <p className="text-sm font-bold tabular-nums text-accent">
                  {v.analyzed > 0 ? v.analyzed : "—"}
                </p>
                <p className="text-[9px] uppercase tracking-wider text-muted">
                  {v.analyzed > 0 ? "analysiert" : "Metadaten"}
                </p>
              </div>
            )}
          </a>
        ))}
      </div>

      {/* Methodik-Footer */}
      <footer className="mt-12 rounded-2xl border border-line bg-surface/60 p-4 sm:p-5">
        <p className="text-[10px] font-bold uppercase tracking-widest text-accent">Methodik</p>
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
          Pipeline: yt-dlp ruft Kommentare und Metadaten von drei Plattformen ab —{" "}
          <strong className="font-semibold text-foreground/80">YouTube</strong> (14 Videos, je
          die Top-100-Kommentare), <strong className="font-semibold text-foreground/80">
          Instagram</strong> (10 Posts, Top-15 pro Post — mehr gibt die Plattform anonym nicht
          her) und <strong className="font-semibold text-foreground/80">TikTok</strong> (8
          Videos; Kommentartexte liegen hinter einer Login-Wall, daher Engagement-Metriken —
          mit Zugang über den Team-Account ist der Volltext-Abruf in Minuten nachgerüstet).
          Danach: Klassifizierung nach Fragen, Wünschen, Erfolgsgeschichten und Einwänden →
          KI-gestütztes Clustering zu Ideen, FAQ-Themen und Mythen. Jede Aussage ist mit dem
          Original-Kommentar belegt — keine erfundenen Daten. Wie bei der Schwester-App{" "}
          <a
            href="https://witterung.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-accent hover:underline"
          >
            Witterung
          </a>{" "}
          ist die Pipeline als täglicher Cron-Job automatisierbar: neue Videos, frische
          Kommentare, aktuelles Stimmungsbild — jeden Morgen.
        </p>
        <p className="mt-3 text-[11px] text-muted/60">
          Echolot · gebaut von Kenny Skalniak als Bonus zur Vibe-Coder-Bewerbung · Stand{" "}
          {formatDate(data.meta.generatedAt)}
        </p>
      </footer>
    </div>
  );
}
