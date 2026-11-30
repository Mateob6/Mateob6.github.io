// Materials: class slides built with Mateo's slide engine (repo Mateob6/diapositivas, served at /diapositivas/).
// The source of truth is that site: clases.json (one entry per class) and cursos.json (courses and their units).
// `clase.py publicar` and `clase.py cursos` write them and then trigger this site's deploy.
// Fetched once per build; if the fetch fails the build fails, so GitHub Pages keeps the previous version.
// Every course in cursos.json is listed (the ones Mateo teaches now); only courses with classes get their own page.

import { teachingDomains } from "./teaching";

export const SLIDES_URL = "https://mateob6.github.io/diapositivas/";

/** Zenodo archive of each course: the concept DOI, which always resolves to the latest version
 *  (one version per semester with the class PDFs and the offline .html). Record of 2026-2: 10.5281/zenodo.24450378 */
export const COURSE_DOI: Record<string, string> = {
  estadistica: "10.5281/zenodo.24450377",
};

/** Topic of /materials. Teaching domain 2 («Desarrollo Cognitivo y Aprendizaje») is merged into
 *  «Ciencias cognitivas» on /materials (2026-11-29) so courses and future talks share one topic. */
export type Topic = { slug: string; en: string; es: string };
const COGNITIVE_SCIENCE: Topic = { slug: "cognitive-science", en: "Cognitive Science", es: "Ciencias cognitivas" };

export function materialTopic(dominio: number): Topic {
  if (dominio === 2) return COGNITIVE_SCIENCE;
  const d = teachingDomains[dominio];
  return { slug: d.slug, en: d.nameEn, es: d.nameEs };
}

/** Extra topics of /materials beyond those that already hold courses (2026-11-26). */
export const TOPICS: Topic[] = [];

/** A talk or conference. Its title is not translated (like publication titles). None is listed yet: Mateo decided
 *  on 2026-11-26 to keep the topic empty for now (see CLAUDE.md, «Materials → Topics beyond the teaching areas») */
export type Talk = {
  slug: string;
  tema: string; // Topic slug
  titulo: string;
  descripcion: { es: string; en: string };
  evento: string;
  lugar: { es: string; en: string };
  fecha: string; // YYYY-MM-DD
};

export const TALKS: Talk[] = [];

export type Unit = { numero: number; slug: string; es: string; en: string };

export type Course = {
  tipo?: "curso" | "taller";
  nombre: string;
  perfil: string; // course name as it appears in teaching.ts (empty for standalone workshops)
  dominio: number; // index of the teaching domain
  descripcion: { es: string; en: string };
  unidades: Unit[];
};

export function isWorkshop(item: Course | MaterialsCourse): boolean {
  return ("course" in item ? item.course.tipo : item.tipo) === "taller";
}

export type ClassDeck = {
  curso: string;
  unidad: string;
  clase: string;
  ruta: string;
  titulo: string;
  resumen: string;
  resumen_en: string;
  orden: number;
  pdf: string;
  diapositivas: number;
  actualizada: string; // YYYY-MM-DD
  miniatura: string; // WebP 960 × 540 of the slide chosen in publicacion.json (light theme)
  miniatura_oscura?: string; // same slide in the deck's dark mode
  // English version (the decks are written in Spanish; ?en shows them in English, rule of 2026-11-22)
  titulo_en?: string;
  pdf_en?: string;
  miniatura_en?: string;
  miniatura_en_oscura?: string;
};

export type MaterialsCourse = {
  slug: string;
  course: Course;
  units: { unit: Unit; classes: ClassDeck[] }[]; // all units of the course, in order (some may be empty)
  total: number; // classes published
  updated: string | null; // most recent class date
  cover: ClassDeck | null; // most recent class: its thumbnail is the course cover
};

// One cache-busting value per build, so every page of the same build reads the same data
// (and the GitHub Pages CDN copy is skipped).
const VERSION = Date.now();

async function getJson<T>(file: string): Promise<T> {
  const res = await fetch(`${SLIDES_URL}${file}?v=${VERSION}`);
  if (!res.ok) throw new Error(`Materials: could not read ${SLIDES_URL}${file} (${res.status})`);
  return (await res.json()) as T;
}

const byDateDesc = (a: ClassDeck, b: ClassDeck) => b.actualizada.localeCompare(a.actualizada) || a.orden - b.orden;

export async function getMaterials(): Promise<MaterialsCourse[]> {
  const [courses, classes] = await Promise.all([
    getJson<Record<string, Course>>("cursos.json"),
    getJson<ClassDeck[]>("clases.json"),
  ]);
  const list = Object.entries(courses).map(([slug, course], i) => {
    const mine = classes.filter((c) => c.curso === slug);
    const recent = [...mine].sort(byDateDesc)[0] ?? null;
    return {
      i,
      slug,
      course,
      units: course.unidades.map((unit) => ({
        unit,
        classes: mine
          .filter((c) => c.unidad === unit.slug)
          .sort((a, b) => a.orden - b.orden || a.titulo.localeCompare(b.titulo, "es")),
      })),
      total: mine.length,
      updated: recent?.actualizada ?? null,
      cover: recent,
    };
  });
  // by teaching domain, then in cursos.json order
  return list.sort((a, b) => a.course.dominio - b.course.dominio || a.i - b.i).map(({ i: _i, ...c }) => c);
}

export async function getCourse(slug: string): Promise<MaterialsCourse | undefined> {
  return (await getMaterials()).find((c) => c.slug === slug);
}

/** Teaching course name → its page on /materials, for the courses that already have slides */
export async function getMaterialsLinks(): Promise<Record<string, string>> {
  const courses = await getMaterials();
  return Object.fromEntries(courses.filter((c) => c.total > 0 && c.course.perfil).map((c) => [c.course.perfil, `/materials/${c.slug}`]));
}

/** The latest classes published, across courses */
export async function getRecent(n: number): Promise<{ deck: ClassDeck; course: MaterialsCourse }[]> {
  const courses = await getMaterials();
  return courses
    .flatMap((course) => course.units.flatMap((u) => u.classes.map((deck) => ({ deck, course }))))
    .sort((a, b) => byDateDesc(a.deck, b.deck))
    .slice(0, n);
}

const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_ES = ["ene.", "feb.", "mar.", "abr.", "may.", "jun.", "jul.", "ago.", "sep.", "oct.", "nov.", "dic."];

export function formatUpdated(date: string): { en: string; es: string } {
  const [y, m] = date.split("-").map(Number);
  return { en: `${MONTHS_EN[m - 1]} ${y}`, es: `${MONTHS_ES[m - 1]} de ${y}` };
}
