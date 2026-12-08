"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { pick, type Lang } from "@/lib/i18n";

export type MaterialKind = "courses" | "workshops" | "talks";

export type MaterialSectionItem = {
  key: string;
  kind: MaterialKind;
  node: React.ReactNode;
};

export type MaterialSection = {
  slug: string;
  labelEn: string;
  labelEs: string;
  items: MaterialSectionItem[];
  emptyNode?: React.ReactNode;
};

const KIND_LABELS: Record<MaterialKind, { en: string; es: string }> = {
  courses: { en: "Courses", es: "Cursos" },
  workshops: { en: "Workshops", es: "Talleres" },
  talks: { en: "Talks", es: "Ponencias" },
};

const KIND_ORDER: MaterialKind[] = ["courses", "workshops", "talks"];

function parseHash(
  rawHash: string,
  validTopics: Set<string>,
  validKinds: Set<MaterialKind>
): { topic: string | null; kind: MaterialKind | null } {
  const clean = rawHash.replace(/^#/, "").trim();
  if (!clean) return { topic: null, kind: null };
  let topic: string | null = null;
  let kind: MaterialKind | null = null;
  for (const part of clean.split("+")) {
    if (validTopics.has(part)) topic = part;
    else if (validKinds.has(part as MaterialKind)) kind = part as MaterialKind;
  }
  return { topic, kind };
}

function updateUrlHash(topic: string | null, kind: MaterialKind | null) {
  const parts = [topic, kind].filter(Boolean);
  const next = parts.length > 0 ? `#${parts.join("+")}` : window.location.pathname + window.location.search;
  window.history.replaceState(window.history.state, "", next);
}

/**
 * Interactive Type & Topic filter for /materials.
 * All cards and sections stay in the static HTML; non-matching ones are hidden via the CSS `hidden` class
 * (never the `hidden` attribute or unmounted), so search engines, AI crawlers and ViewTransitions keep working.
 * Filter state syncs with the URL hash (#statistics, #workshops, #statistics+workshops) in English so that
 * switching site language preserves the active filter.
 */
export function MaterialsExplorer({ lang, sections }: { lang: Lang; sections: MaterialSection[] }) {
  const [topic, setTopic] = useState<string | null>(null);
  const [kind, setKind] = useState<MaterialKind | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const kindCounts = useMemo(() => {
    const counts: Record<MaterialKind, number> = { courses: 0, workshops: 0, talks: 0 };
    for (const s of sections) {
      for (const item of s.items) counts[item.kind] += 1;
    }
    return counts;
  }, [sections]);

  const totalItems = kindCounts.courses + kindCounts.workshops + kindCounts.talks;
  const availableKinds = useMemo(() => KIND_ORDER.filter((k) => kindCounts[k] > 0), [kindCounts]);
  const validTopics = useMemo(() => new Set(sections.map((s) => s.slug)), [sections]);
  const validKinds = useMemo(() => new Set(availableKinds), [availableKinds]);

  useEffect(() => {
    const sync = (scroll: boolean) => {
      const parsed = parseHash(window.location.hash, validTopics, validKinds);
      setTopic(parsed.topic);
      setKind(parsed.kind);
      if (scroll && (parsed.topic || parsed.kind)) {
        requestAnimationFrame(() => rootRef.current?.scrollIntoView({ block: "start" }));
      }
    };
    sync(true);
    const onHash = () => sync(false);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [validTopics, validKinds]);

  function selectTopic(next: string | null) {
    setTopic(next);
    updateUrlHash(next, kind);
  }

  function selectKind(next: MaterialKind | null) {
    setKind(next);
    updateUrlHash(topic, next);
  }

  function clearAll() {
    setTopic(null);
    setKind(null);
    updateUrlHash(null, null);
  }

  const hasFilter = topic !== null || kind !== null;

  const sectionVisibility = sections.map((section) => {
    const matchesTopic = topic === null || section.slug === topic;
    const matchingItems = section.items.filter((item) => kind === null || item.kind === kind);
    const showEmpty = section.items.length === 0 && kind === null && matchesTopic;
    const visible = matchesTopic && (matchingItems.length > 0 || showEmpty);
    return { section, visible, showEmpty };
  });

  const anyVisible = sectionVisibility.some((s) => s.visible);

  const pill = (active: boolean) =>
    `inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-colors cursor-pointer ${
      active
        ? "border-accent bg-accent text-accent-foreground font-medium"
        : "border-border bg-background text-muted hover:border-accent/40 hover:text-foreground"
    }`;

  return (
    <div ref={rootRef} className="scroll-mt-20 space-y-12">
      <div
        role="region"
        aria-label={pick(lang, "Filter materials", "Filtrar materiales")}
        className="space-y-3 border-b border-border/60 pb-6"
      >
        {/* Row 1: Type */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-12 shrink-0 text-[10px] font-semibold uppercase tracking-[0.15em] text-muted">
            {pick(lang, "Type", "Tipo")}
          </span>
          <button type="button" aria-pressed={kind === null} onClick={() => selectKind(null)} className={pill(kind === null)}>
            <span>{pick(lang, "All", "Todos")}</span>
            <span className="text-[10px] opacity-70">{totalItems}</span>
          </button>
          {availableKinds.map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={kind === k}
              onClick={() => selectKind(kind === k ? null : k)}
              className={pill(kind === k)}
            >
              <span>{pick(lang, KIND_LABELS[k].en, KIND_LABELS[k].es)}</span>
              <span className="text-[10px] opacity-70">{kindCounts[k]}</span>
            </button>
          ))}
        </div>

        {/* Row 2: Topic */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-12 shrink-0 text-[10px] font-semibold uppercase tracking-[0.15em] text-muted">
            {pick(lang, "Topic", "Tema")}
          </span>
          <button type="button" aria-pressed={topic === null} onClick={() => selectTopic(null)} className={pill(topic === null)}>
            {pick(lang, "All", "Todos")}
          </button>
          {sections.map((s) => (
            <button
              key={s.slug}
              type="button"
              aria-pressed={topic === s.slug}
              onClick={() => selectTopic(topic === s.slug ? null : s.slug)}
              className={pill(topic === s.slug)}
            >
              {pick(lang, s.labelEn, s.labelEs)}
            </button>
          ))}
          {hasFilter && (
            <button
              type="button"
              onClick={clearAll}
              className="ml-auto text-xs text-accent underline decoration-accent/30 underline-offset-2 transition-colors hover:decoration-accent cursor-pointer"
            >
              {pick(lang, "Show all", "Mostrar todo")}
            </button>
          )}
        </div>
      </div>

      {/* Sections: always in DOM, filtered with CSS `hidden` */}
      <div className="space-y-14">
        {sectionVisibility.map(({ section, visible, showEmpty }) => (
          <div key={section.slug} id={section.slug} className={visible ? "scroll-mt-20 space-y-5" : "hidden"}>
            <h3 className="border-b border-accent/15 pb-3 text-xs font-semibold uppercase tracking-[0.15em] text-accent">
              {pick(lang, section.labelEn, section.labelEs)}
            </h3>
            {section.items.length === 0 ? (
              <div className={showEmpty ? undefined : "hidden"}>{section.emptyNode}</div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {section.items.map((item) => {
                  const itemVisible = kind === null || item.kind === kind;
                  return (
                    <div key={item.key} className={itemVisible ? "grid" : "hidden"}>
                      {item.node}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}

        {!anyVisible && (
          <div className="rounded-caja border border-dashed border-border bg-[color-mix(in_oklab,var(--background)_60%,var(--surface))] px-6 py-10 text-center space-y-3">
            <p className="text-sm text-muted">
              {pick(lang, "No materials match this filter.", "No hay materiales que coincidan con este filtro.")}
            </p>
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex items-center rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-accent transition-colors hover:border-accent/40 cursor-pointer"
            >
              {pick(lang, "Show all materials", "Mostrar todos los materiales")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
