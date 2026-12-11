import Link from "next/link";
import { ViewTransition } from "react";
import { T } from "@/components/content/t";
import { CopyCitation } from "@/components/content/copy-citation";
import {
  courseHue,
  deckCitation,
  deckDoi,
  formatUpdated,
  isWorkshop,
  SLIDES_URL,
  type Citation,
  type ClassDeck,
  type Course,
  type CourseHue,
  type MaterialsCourse,
  type Talk,
  type Tool,
  type Unit,
} from "@/data/materials";
import { getLang, href } from "@/lib/lang-server";

const abs = (path: string) => (path.startsWith("/") || path.startsWith("http") ? path : `${SLIDES_URL}${path}`);

/** The slide chosen as thumbnail, light or dark following the site theme (classes in globals.css),
    and in Spanish or English following the site language (the .es/.en wrappers) */
function ThumbImages({ claro, oscuro, alt }: { claro: string; oscuro?: string; alt: string }) {
  const img = "absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]";
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={abs(claro)} alt={alt} loading="lazy" className={`thumb-light ${img}`} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={abs(oscuro || claro)} alt="" aria-hidden="true" loading="lazy" className={`thumb-dark ${img}`} />
    </>
  );
}

export function Thumb({ deck }: { deck: ClassDeck }) {
  const es = <ThumbImages claro={deck.miniatura} oscuro={deck.miniatura_oscura} alt={`Diapositiva de la clase ${deck.titulo}`} />;
  return (
    <span className="relative block aspect-video overflow-hidden bg-surface">
      {deck.miniatura_en ? (
        <T
          en={<ThumbImages claro={deck.miniatura_en} oscuro={deck.miniatura_en_oscura} alt={`Slide from the class ${deck.titulo_en || deck.titulo}`} />}
          es={es}
        />
      ) : (
        es
      )}
    </span>
  );
}

/** Link to the deck: in English it opens with ?en */
const verUrl = (deck: ClassDeck, en: boolean) => `${abs(deck.ruta)}/${en && deck.titulo_en ? "?en" : ""}`;

/** The class title, in English when the site is in English and a translation exists */
export function DeckTitle({ deck }: { deck: ClassDeck }) {
  return <T en={deck.titulo_en || deck.titulo} es={deck.titulo} />;
}

const DOI_LINK = "text-accent underline decoration-accent/30 underline-offset-2 hover:decoration-accent";

function Meta({ deck }: { deck: ClassDeck }) {
  const u = formatUpdated(deck.actualizada);
  const doi = deckDoi(deck);
  return (
    <p className="text-[11px] text-muted">
      <T en={`${deck.diapositivas} slides · Updated ${u.en}`} es={`${deck.diapositivas} diapositivas · Actualizada en ${u.es}`} />
      {doi && (
        <>
          {" · DOI "}
          <a href={`https://doi.org/${doi}`} target="_blank" rel="noopener noreferrer" className={DOI_LINK}>
            {doi}
          </a>
        </>
      )}
    </p>
  );
}

/** An APA 7 reference: title in italics, DOI as a link */
export function Reference({ c }: { c: Citation }) {
  return (
    <>
      {c.author} ({c.year}). <em>{c.title}</em> [{c.kind}]. {c.publisher}.{" "}
      <a href={c.url} target="_blank" rel="noopener noreferrer" className={`[overflow-wrap:anywhere] ${DOI_LINK}`}>
        {c.url}
      </a>
    </>
  );
}

/** «How to cite» box: the reference, always visible (Mateo, 2026-12-05: nothing folded), and a copy button */
export function CiteBox({
  citation,
  label = { en: "How to cite", es: "Cómo citar" },
}: {
  citation: { en: Citation; es: Citation };
  label?: { en: string; es: string } | null; // null: the box goes under a heading that already says it
}) {
  const lang = getLang();
  const c = lang === "es" ? citation.es : citation.en;
  return (
    <div className="space-y-1.5">
      {label && (
        <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-accent">
          <T en={label.en} es={label.es} />
        </p>
      )}
      <div className="flex flex-col items-start gap-2 rounded-caja border border-border/70 bg-surface px-4 py-3 sm:flex-row sm:gap-3">
        <p className="min-w-0 flex-1 text-xs leading-relaxed text-foreground/90">
          <Reference c={c} />
        </p>
        <CopyCitation text={c.text} lang={lang} />
      </div>
    </div>
  );
}

function Buttons({ deck }: { deck: ClassDeck }) {
  const base = "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors";
  return (
    <div className="flex flex-wrap gap-2">
      <T
        en={<a href={verUrl(deck, true)} target="_blank" rel="noopener noreferrer" className={`${base} bg-accent text-accent-foreground hover:opacity-90`}>View slides <span aria-hidden="true">↗</span></a>}
        es={<a href={verUrl(deck, false)} target="_blank" rel="noopener noreferrer" className={`${base} bg-accent text-accent-foreground hover:opacity-90`}>Ver presentación <span aria-hidden="true">↗</span></a>}
      />
      <T
        en={<a href={abs(deck.pdf_en || deck.pdf)} download className={`${base} border border-border text-foreground hover:border-accent/40 hover:text-accent`}>PDF <span aria-hidden="true">↓</span></a>}
        es={<a href={abs(deck.pdf)} download className={`${base} border border-border text-foreground hover:border-accent/40 hover:text-accent`}>PDF <span aria-hidden="true">↓</span></a>}
      />
    </div>
  );
}

function Summary({ deck }: { deck: ClassDeck }) {
  return (
    <p className="text-[13px] text-muted leading-relaxed">
      <T en={deck.resumen_en || deck.resumen} es={deck.resumen} />
    </p>
  );
}

/** One row per class: thumbnail on the left, text and buttons on the right (stacked on mobile).
 *  Its anchor (/materials/<course>#<class>) links straight to the class. */
export function ClassRow({ deck, course }: { deck: ClassDeck; course: Course }) {
  const citation = deckCitation(deck, course);
  return (
    <article id={deck.clase} className="group scroll-mt-20 flex flex-col gap-5 border-b border-border/40 py-5 last:border-b-0 sm:flex-row">
      <div className="shrink-0 sm:w-60">
        <T
          en={<a href={verUrl(deck, true)} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-imagen border border-accent/25" tabIndex={-1}><Thumb deck={deck} /></a>}
          es={<a href={verUrl(deck, false)} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-imagen border border-accent/25" tabIndex={-1}><Thumb deck={deck} /></a>}
        />
      </div>
      <div className="flex-1 space-y-2">
        <h3 className="font-serif text-lg leading-snug text-foreground"><DeckTitle deck={deck} /></h3>
        <Summary deck={deck} />
        <Meta deck={deck} />
        <div className="pt-1">
          <Buttons deck={deck} />
        </div>
        {citation && (
          <div className="pt-3">
            <CiteBox citation={citation} />
          </div>
        )}
      </div>
    </article>
  );
}

/** The course units in order; units without published classes stay faint */
export function UnitTrack({ slug, units, counts }: { slug: string; units: Unit[]; counts: Record<string, number> }) {
  return (
    <ol className="mt-5 grid gap-3 sm:grid-flow-col sm:auto-cols-fr sm:gap-0">
      {units.map((u, i) => {
        const n = counts[u.slug] ?? 0;
        const on = n > 0;
        const body = (
          <>
            <span
              className={`relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-semibold ${
                on ? "bg-accent text-accent-foreground" : "border border-border bg-background text-muted"
              }`}
            >
              {u.numero}
            </span>
            <span className="min-w-0">
              <span className={`block text-[13px] leading-snug ${on ? "text-foreground" : "text-muted"}`}>
                <T en={u.en} es={u.es} />
              </span>
              <span className={`block text-[11px] ${on ? "text-accent" : "text-muted"}`}>
                {on ? (
                  <T en={`${n} ${n === 1 ? "class" : "classes"}`} es={`${n} ${n === 1 ? "clase" : "clases"}`} />
                ) : (
                  <T en="Coming soon" es="Próximamente" />
                )}
              </span>
            </span>
          </>
        );
        return (
          <li key={u.slug} className={`relative flex items-start gap-3 sm:flex-col sm:pr-6 ${on ? "" : "opacity-50"}`}>
            {i < units.length - 1 && (
              <span aria-hidden="true" className="absolute left-3.5 top-7 h-[calc(100%-0.25rem)] w-px bg-border sm:left-7 sm:right-0 sm:top-3.5 sm:h-px sm:w-auto" />
            )}
            {on ? (
              <a href={`#${slug}-${u.slug}`} className="flex items-start gap-3 hover:opacity-80 sm:flex-col">
                {body}
              </a>
            ) : (
              <div className="flex items-start gap-3 sm:flex-col">{body}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

const plural = (n: number, en: [string, string], es: [string, string]) => ({
  en: `${n} ${n === 1 ? en[0] : en[1]}`,
  es: `${n} ${n === 1 ? es[0] : es[1]}`,
});

/** Intro line: courses, workshops, and published decks */
export function Counts({ courses }: { courses: MaterialsCourse[] }) {
  const onlyCourses = courses.filter((c) => !isWorkshop(c));
  const workshops = courses.filter((c) => isWorkshop(c));
  const c = plural(onlyCourses.length, ["course", "courses"], ["curso", "cursos"]);
  const total = courses.reduce((a, x) => a + x.total, 0);
  if (workshops.length > 0) {
    const w = plural(workshops.length, ["workshop", "workshops"], ["taller", "talleres"]);
    const d = plural(total, ["deck", "decks"], ["presentación", "presentaciones"]);
    return <T en={`${c.en} · ${w.en} · ${d.en}`} es={`${c.es} · ${w.es} · ${d.es}`} />;
  }
  const k = plural(total, ["class", "classes"], ["clase", "clases"]);
  return <T en={`${c.en} · ${k.en}`} es={`${c.es} · ${k.es}`} />;
}

/** Shared name for the cover that morphs from the course card into the course page header.
 *  The band on top is the course color (inside a `data-curso` scope), so it travels with the cover */
export function CourseCover({ course, className = "" }: { course: MaterialsCourse; className?: string }) {
  return (
    <ViewTransition name={`curso-${course.slug}`} share="morph" default="none">
      <span className={`block overflow-hidden ${className}`}>
        <span aria-hidden="true" className="curso-banda" />
        {course.cover && <Thumb deck={course.cover} />}
      </span>
    </ViewTransition>
  );
}

function CourseStats({ course }: { course: MaterialsCourse }) {
  if (isWorkshop(course)) {
    if (course.total === 0) {
      return <T en="workshop in preparation" es="taller en preparación" />;
    }
    const slides = course.cover!.diapositivas;
    const d = formatUpdated(course.updated!);
    return <T en={`${slides} slides · ${d.en}`} es={`${slides} diapositivas · ${d.es}`} />;
  }
  const u = plural(course.course.unidades.length, ["unit", "units"], ["unidad", "unidades"]);
  if (course.total === 0) {
    return <T en={`${u.en} · classes in preparation`} es={`${u.es} · clases en preparación`} />;
  }
  const k = plural(course.total, ["class", "classes"], ["clase", "clases"]);
  const d = formatUpdated(course.updated!);
  return <T en={`${u.en} · ${k.en} · ${d.en}`} es={`${u.es} · ${k.es} · ${d.es}`} />;
}

/** A name on the cards with its kind first: «Curso – Estadística», «Taller – …», «Ponencia – …» (Mateo, 2026-11-26), so that
 *  courses, workshops, talks and whatever comes later can sit together and still be told apart. Names are not translated */
function KindName({ kind, nombre }: { kind: { en: string; es: string }; nombre: string }) {
  return (
    <>
      <span className="font-normal text-muted">
        <T en={kind.en} es={kind.es} /> –{" "}
      </span>
      {nombre}
    </>
  );
}

const COURSE = { en: "Course", es: "Curso" };
const WORKSHOP = { en: "Workshop", es: "Taller" };
const TALK = { en: "Talk", es: "Ponencia" };

function CourseName({ course }: { course: MaterialsCourse }) {
  return <KindName kind={isWorkshop(course) ? WORKSHOP : COURSE} nombre={course.course.nombre} />;
}

/** A course or workshop with published slides: the whole card opens its page */
export function CourseCard({ course }: { course: MaterialsCourse }) {
  const workshop = isWorkshop(course);
  return (
    <Link
      href={href(`/materials/${course.slug}`)}
      data-curso={courseHue(course.slug)}
      className="curso-card group card-lift flex flex-col overflow-hidden rounded-caja"
    >
      <CourseCover course={course} className="border-b border-accent/20" />
      <span className="flex flex-1 flex-col gap-2 p-5">
        <span className="font-serif text-lg font-bold leading-snug text-accent"><CourseName course={course} /></span>
        <span className="line-clamp-2 text-[13px] leading-relaxed text-muted">
          <T en={course.course.descripcion.en} es={course.course.descripcion.es} />
        </span>
        <span className="mt-auto pt-2 text-[11px] text-muted">
          <CourseStats course={course} />
        </span>
        <span className="text-xs font-medium text-accent">
          {workshop ? <T en="Open workshop →" es="Ver taller →" /> : <T en="Open course →" es="Ver curso →" />}
        </span>
      </span>
    </Link>
  );
}

/** Something listed but not published yet: visible, not clickable, dashed, «Coming soon» where the cover goes.
 *  Opaque (same color as background/60 over the panel) so the panel honeycomb does not show through. */
function SoonCard({ name, description, meta, hue }: { name: React.ReactNode; description: React.ReactNode; meta: React.ReactNode; hue?: CourseHue }) {
  return (
    <div
      data-curso={hue}
      className={`flex flex-col overflow-hidden rounded-caja border border-dashed bg-[color-mix(in_oklab,var(--background)_60%,var(--surface))] ${hue ? "border-accent/30" : "border-border"}`}
      aria-disabled="true"
    >
      {hue && <span aria-hidden="true" className="block h-1 bg-accent/35" />}
      <span className="relative block aspect-video overflow-hidden border-b border-dashed border-border">
        <span className="absolute inset-0 grid place-items-center">
          <span className="rounded-full border border-border bg-background px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-muted">
            <T en="Coming soon" es="Próximamente" />
          </span>
        </span>
      </span>
      <span className="flex flex-1 flex-col gap-2 p-5">
        <span className="font-serif text-lg font-bold leading-snug text-foreground/70">{name}</span>
        <span className="line-clamp-2 text-[13px] leading-relaxed text-muted">{description}</span>
        <span className="mt-auto pt-2 text-[11px] text-muted">{meta}</span>
      </span>
    </div>
  );
}

/** A course Mateo teaches but without published classes */
export function ComingSoonCard({ course }: { course: MaterialsCourse }) {
  return (
    <SoonCard
      hue={courseHue(course.slug)}
      name={<CourseName course={course} />}
      description={<T en={course.course.descripcion.en} es={course.course.descripcion.es} />}
      meta={<CourseStats course={course} />}
    />
  );
}

/** A topic with nothing published yet: one dashed «Coming soon» strip across the grid */
export function EmptyTopic() {
  return (
    <p className="rounded-caja border border-dashed border-border bg-[color-mix(in_oklab,var(--background)_60%,var(--surface))] py-6 text-center text-[11px] font-medium uppercase tracking-wider text-muted">
      <T en="Coming soon" es="Próximamente" />
    </p>
  );
}

/** A talk: where and when it was given. Only «Coming soon» for now (no talk is published yet) */
export function TalkCard({ talk }: { talk: Talk }) {
  const d = formatUpdated(talk.fecha);
  return (
    <SoonCard
      name={<KindName kind={TALK} nombre={talk.titulo} />}
      description={<T en={talk.descripcion.en} es={talk.descripcion.es} />}
      meta={<T en={`${talk.lugar.en} · ${d.en}`} es={`${talk.lugar.es} · ${d.es}`} />}
    />
  );
}

/** The latest classes across courses, compact */
export function RecentList({ items }: { items: { deck: ClassDeck; course: MaterialsCourse }[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-3">
      {items.map(({ deck, course }) => (
        <li key={deck.ruta} data-curso={courseHue(course.slug)}>
          <a href={verUrl(deck, getLang() === "en")} target="_blank" rel="noopener noreferrer" className="group flex gap-3 sm:flex-col">
            <span className="w-32 shrink-0 overflow-hidden rounded-imagen border border-accent/30 sm:w-full">
              <Thumb deck={deck} />
            </span>
            <span className="min-w-0">
              <span className="block text-[11px] uppercase tracking-wider text-accent">
                <T en={isWorkshop(course) ? "Workshop" : "Course"} es={isWorkshop(course) ? "Taller" : "Curso"} /> – {course.course.nombre}
              </span>
              <span className="block font-serif text-[15px] leading-snug text-foreground group-hover:text-accent"><DeckTitle deck={deck} /></span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** One row per tool, like ClassRow but with a single «Open tool» button (no PDF, slide count or citation) */
export function ToolRow({ tool }: { tool: Tool }) {
  const url = `${abs(tool.ruta)}/`;
  const u = formatUpdated(tool.actualizada);
  const enIngles = tool.idiomas?.includes("en");
  const boton = "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors bg-accent text-accent-foreground hover:opacity-90";
  return (
    <article id={tool.slug} className="group scroll-mt-20 flex flex-col gap-5 border-b border-border/40 py-5 last:border-b-0 sm:flex-row">
      <div className="shrink-0 sm:w-60">
        <a href={url} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-imagen border border-accent/25" tabIndex={-1}>
          <span className="relative block aspect-video overflow-hidden bg-surface">
            <ThumbImages claro={tool.miniatura} oscuro={tool.miniatura_oscura} alt={`Herramienta ${tool.titulo}`} />
          </span>
        </a>
      </div>
      <div className="flex-1 space-y-2">
        <h3 className="font-serif text-lg leading-snug text-foreground">
          <T en={tool.titulo_en || tool.titulo} es={tool.titulo} />
        </h3>
        <p className="text-[13px] text-muted leading-relaxed">
          <T en={tool.resumen_en || tool.resumen} es={tool.resumen} />
        </p>
        <p className="text-[11px] text-muted">
          <T en={`Interactive tool${enIngles ? "" : " · In Spanish"} · Updated ${u.en}`} es={`Herramienta interactiva · Actualizada en ${u.es}`} />
        </p>
        <div className="pt-1">
          <a href={url} target="_blank" rel="noopener noreferrer" className={boton}>
            <T en="Open tool" es="Abrir herramienta" /> <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </article>
  );
}

/** The course tools, after the units (none: nothing) */
function CourseTools({ course }: { course: MaterialsCourse }) {
  const tools = course.course.herramientas ?? [];
  if (tools.length === 0) return null;
  return (
    <section id={`${course.slug}-herramientas`} className="scroll-mt-20 space-y-4">
      <h2 className="border-b border-accent/15 pb-3 text-xs font-semibold uppercase tracking-[0.15em] text-accent">
        <T en="Tools" es="Herramientas" />
      </h2>
      <div>
        {tools.map((t) => (
          <ToolRow key={t.slug} tool={t} />
        ))}
      </div>
    </section>
  );
}

/** The units of one course (course page): heading per unit and its classes; workshops render their session directly.
 *  The course tools, if any, close the list. */
export function CourseUnits({ course }: { course: MaterialsCourse }) {
  if (isWorkshop(course)) {
    const decks = course.units.flatMap((u) => u.classes);
    return (
      <div className="space-y-12">
        <div className="border-t border-border/40">
          {decks.map((k) => (
            <ClassRow key={k.ruta} deck={k} course={course.course} />
          ))}
        </div>
        <CourseTools course={course} />
      </div>
    );
  }
  return (
    <div className="space-y-12">
      {course.units
        .filter((u) => u.classes.length > 0)
        .map(({ unit, classes }) => (
          <section key={unit.slug} id={`${course.slug}-${unit.slug}`} className="scroll-mt-20 space-y-4">
            <h2 className="border-b border-accent/15 pb-3 text-xs font-semibold uppercase tracking-[0.15em] text-accent">
              <T en={`Unit ${unit.numero} · ${unit.en}`} es={`Unidad ${unit.numero} · ${unit.es}`} />
            </h2>
            <div>
              {classes.map((k) => (
                <ClassRow key={k.ruta} deck={k} course={course.course} />
              ))}
            </div>
          </section>
        ))}
      <CourseTools course={course} />
    </div>
  );
}
