// Materials: class slides built with Mateo's slide engine (repo Mateob6/diapositivas, served at /diapositivas/).
// The source of truth is that site: clases.json (one entry per class) and cursos.json (courses and their units).
// `clase.py publicar` and `clase.py cursos` write them and then trigger this site's deploy.
// Fetched once per build; if the fetch fails the build fails, so GitHub Pages keeps the previous version.
// Every course in cursos.json is listed (the ones Mateo teaches now); only courses with classes get their own page.

import { teachingDomains } from "./teaching";

// SLIDES_URL can point to a local copy of the slides repo to preview a change before publishing it
// (for example `SLIDES_URL=http://localhost:8766/ npm run build`); the deploy never sets it.
export const SLIDES_URL = process.env.SLIDES_URL || "https://mateob6.github.io/diapositivas/";

/** Zenodo archive of each course: the concept DOI, which always resolves to the latest version
 *  (one version per semester with the class PDFs and the offline .html). Record of 2026-2: 10.5281/zenodo.24450378.
 *  Secondary since 2026-12-08: each deck has its own DOI and citation (`deckCitation`); this one only cites the whole course */
export const COURSE_DOI: Record<string, string> = {
  estadistica: "10.5281/zenodo.24450377",
};

/** Each course or workshop has a color of its own (Mateo, 2026-12-04): the band on its cover, its card border and, on its
 *  page, the accent of everything (labels, unit track, buttons). The light and dark values live in globals.css
 *  («Course colors», all AA on the site backgrounds); `data-curso` sets `--accent` inside the card or the page.
 *  Courses not listed here get a stable color from their slug, so a new course in cursos.json is never left plain. */
export const COURSE_HUES = ["naranja", "turquesa", "violeta", "rosa", "oliva", "fucsia"] as const;
export type CourseHue = (typeof COURSE_HUES)[number];

const COURSE_HUE: Record<string, CourseHue> = {
  estadistica: "naranja", // the same family as its decks («naranja» in the slide engine)
  "analisis-integrado": "turquesa",
  "taller-afe": "violeta",
  aprendizaje: "rosa",
};

export function courseHue(slug: string): CourseHue {
  return COURSE_HUE[slug] ?? COURSE_HUES[[...slug].reduce((a, ch) => a + ch.charCodeAt(0), 0) % COURSE_HUES.length];
}

/** An APA 7 reference split in parts, so the title can go in italics and the DOI can be a link.
 *  `text` is the same reference as plain text (copy button, JSON-LD `creditText`, Markdown pages) */
export type Citation = { author: string; year: string; title: string; kind: string; publisher: string; url: string; text: string };

export const CITATION_AUTHOR = "Belalcazar, M.";

function citation(year: string, title: string, kind: string, doi: string): Citation {
  const url = `https://doi.org/${doi}`;
  return { author: CITATION_AUTHOR, year, title, kind, publisher: "Zenodo", url, text: `${CITATION_AUTHOR} (${year}). ${title} [${kind}]. Zenodo. ${url}` };
}

/** Search-intent metadata, syllabus highlights, and APA citation per published course/workshop (2026-11-29).
 *  Used in pageMetadata, JSON-LD (teaches/keywords/about), the «What it covers» / «How to cite» section on /materials/<slug>,
 *  and the Markdown copies (/materials.md, /llms-full.txt) to improve SEO and AI citability (GEO). */
export type MaterialDetail = {
  seoTitle: { en: string; es: string };
  seoDescription: { en: string; es: string };
  covers: { en: string[]; es: string[] };
  teaches: string[];
  keywords: string[];
  software?: string;
  /** Citation of the whole course (its Zenodo collection). Each deck carries its own (`deckCitation`) */
  courseCitation?: { en: Citation; es: Citation };
};

export const MATERIAL_DETAILS: Record<string, MaterialDetail> = {
  estadistica: {
    seoTitle: {
      en: "Estadística (Statistics for Psychology) — Open Course Slides",
      es: "Estadística para Psicología — Diapositivas de curso",
    },
    seoDescription: {
      en: "Open course slides on descriptive and inferential statistics for psychology (probability, normal distribution, hypothesis testing, p-value). View in browser in Spanish or English or download as PDF (CC BY 4.0).",
      es: "Diapositivas abiertas de estadística descriptiva e inferencial para psicología (probabilidad, distribución normal, prueba de hipótesis y valor p). En el navegador en español o inglés, o en PDF (CC BY 4.0).",
    },
    covers: {
      en: [
        "The measurement problem in psychology: constructs, scales, and data.",
        "Descriptive statistics: central tendency, dispersion, and data visualization.",
        "Probability and the normal distribution applied to psychological data.",
        "Statistical inference: from sample to population and sampling distributions.",
        "Hypothesis testing and an intuitive understanding of the p-value.",
      ],
      es: [
        "El problema de la medición en psicología: constructos, escalas y datos.",
        "Análisis descriptivo: medidas de tendencia central, dispersión y visualización.",
        "Probabilidad y distribución normal aplicada a datos psicológicos.",
        "Inferencia estadística: de la muestra a la población y distribución muestral.",
        "Prueba de hipótesis e intuición del valor p.",
      ],
    },
    teaches: [
      "Descriptive and inferential statistics for psychology",
      "Probability and the normal distribution",
      "Statistical inference, hypothesis testing, and p-values",
    ],
    keywords: [
      "statistics for psychology",
      "estadística para psicología",
      "descriptive statistics",
      "inferential statistics",
      "hypothesis testing",
      "prueba de hipótesis",
      "p-value",
      "open course slides",
      "CC BY 4.0",
    ],
    courseCitation: {
      en: citation("2026", "Estadística", "Course slides", "10.5281/zenodo.24450377"),
      es: citation("2026", "Estadística", "Diapositivas de curso", "10.5281/zenodo.24450377"),
    },
  },
  "taller-afe": {
    seoTitle: {
      en: "Exploratory Factor Analysis in jamovi — Open Workshop Slides",
      es: "Taller de Análisis Factorial Exploratorio en jamovi — Diapositivas",
    },
    seoDescription: {
      en: "Open workshop slides on exploratory factor analysis (EFA) in jamovi: common factor model, local independence, KMO, Bartlett, parallel analysis, minres, oblimin rotation, fit indices (RMSEA, TLI) and APA reporting. Spanish and English (CC BY 4.0).",
      es: "Diapositivas abiertas del taller de análisis factorial exploratorio (AFE) en jamovi: modelo de factor común, independencia local, KMO, Bartlett, análisis paralelo, residuos mínimos, rotación oblimin, ajuste (RMSEA, TLI) y reporte APA. Español e inglés (CC BY 4.0).",
    },
    covers: {
      en: [
        "Observed and latent variables, path diagrams (Wright), and the principle of local independence.",
        "Logic of the common factor model with real data (Holzinger & Swineford, 1939; 9 verbal and spatial tests).",
        "The seven steps of EFA in jamovi: descriptives (skewness and kurtosis), factorability (KMO and Bartlett), and number of factors (parallel analysis and scree plot).",
        "Minimum residual (minres) extraction and oblique (oblimin) vs. orthogonal (varimax) rotation.",
        "Interpreting factor loadings, uniqueness, and model fit indices (RMSEA, TLI, and RMSR).",
        "An 8-part guide to writing an APA-style results paragraph, illustrated with a published example.",
      ],
      es: [
        "Variables observadas y latentes, diagramas de senderos (Wright) y principio de independencia local.",
        "Lógica del modelo de factor común con datos reales (Holzinger y Swineford, 1939; 9 pruebas verbales y espaciales).",
        "Los siete pasos del AFE en jamovi: descriptivos (asimetría y curtosis), factorabilidad (KMO y Bartlett) y número de factores (análisis paralelo y gráfica de sedimentación).",
        "Extracción por residuos mínimos (minres) y rotación oblicua (oblimin) frente a ortogonal (varimax).",
        "Interpretación de cargas factoriales, unicidad y medidas de ajuste (RMSEA, TLI y RMSR).",
        "Guía de 8 partes para redactar el párrafo de resultados en formato APA con un ejemplo publicado.",
      ],
    },
    teaches: [
      "Common factor model and local independence",
      "Running exploratory factor analysis (EFA) in jamovi",
      "Factorability (KMO, Bartlett), parallel analysis, minres extraction, and oblimin rotation",
      "Evaluating EFA model fit (RMSEA, TLI) and reporting results in APA format",
    ],
    keywords: [
      "exploratory factor analysis",
      "análisis factorial exploratorio",
      "AFE",
      "EFA",
      "jamovi",
      "parallel analysis",
      "análisis paralelo",
      "oblimin",
      "KMO",
      "psychometrics",
      "psicometría",
      "Holzinger and Swineford",
      "CC BY 4.0",
    ],
    software: "jamovi",
  },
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
  antetitulo?: string; // workshops: the name on the slide cover («Taller de análisis factorial»)
  perfil: string; // course name as it appears in teaching.ts (empty for standalone workshops)
  dominio: number; // index of the teaching domain
  descripcion: { es: string; en: string };
  unidades: Unit[];
  herramientas?: Tool[]; // interactive tools of the course, listed after the units (since 2026-12-10)
};

/** An interactive tool of a course (since 2026-12-10, Mateo: «diapos tipo herramientas» at the end of the course):
 *  a single page in the slides repo, written in cursos.json under its course and shown in a last «Herramientas»
 *  section of the course page. No PDF, slide count or DOI. */
export type Tool = {
  slug: string; // anchor on the course page (/materials/<course>#<slug>)
  ruta: string; // folder in the slides repo, e.g. estadistica/herramientas/interpretar-resultados
  titulo: string;
  titulo_en?: string;
  resumen: string;
  resumen_en?: string;
  miniatura: string; // WebP 960 × 540, light
  miniatura_oscura?: string; // same, dark
  actualizada: string; // YYYY-MM-DD
  idiomas?: ("es" | "en")[]; // languages of the tool itself; Spanish only unless it says "en"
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
  // Zenodo, one record per deck (since 2026-11-30): written by `clase.py zenodo --publicar`
  doi?: string; // this version
  doi_concepto?: string; // all versions: always resolves to the latest (the one shown and cited)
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

/** The DOI to show and cite for a deck: the concept DOI (every version), or this version's if that is missing */
export const deckDoi = (deck: ClassDeck): string | undefined => deck.doi_concepto || deck.doi;

/** The Zenodo record of the deck's current version (for JSON-LD `archivedAt`) */
export const deckRecord = (deck: ClassDeck): string | undefined => {
  const id = deck.doi?.match(/zenodo\.(\d+)$/)?.[1];
  return id ? `https://zenodo.org/records/${id}` : undefined;
};

/** APA 7 reference of one deck, with its own DOI (Mateo, 2026-12-08: «el DOI debe ser por presentación»).
 *  The title is the deck's own title, as in its Zenodo record from version 2026-2.1 on (`titulo_registro` in
 *  diapositivas-web/herramientas/zenodo_admin.py); the kind goes only in brackets (Mateo, 2026-12-08: the old
 *  «Title: Diapositivas de clase (Course) [Diapositivas de clase]» repeated it). In English the bracket carries the
 *  translated title too, as APA 7 asks for a non-English work: «*Correlación y chi cuadrado* [Correlation and chi-square;
 *  Lecture slides]» (Mateo, 2026-12-08; the decks' final «How to cite» slide does the same). Null until the deck has a DOI */
export function deckCitation(deck: ClassDeck, course: Course): { en: Citation; es: Citation } | null {
  const doi = deckDoi(deck);
  if (!doi) return null;
  const workshop = course.tipo === "taller";
  const title = deck.titulo;
  const year = deck.actualizada.slice(0, 4);
  const kindEn = workshop ? "Workshop slides" : "Lecture slides";
  return {
    en: citation(year, title, deck.titulo_en && deck.titulo_en !== title ? `${deck.titulo_en}; ${kindEn}` : kindEn, doi),
    es: citation(year, title, workshop ? "Diapositivas de taller" : "Diapositivas de clase", doi),
  };
}

const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_ES = ["ene.", "feb.", "mar.", "abr.", "may.", "jun.", "jul.", "ago.", "sep.", "oct.", "nov.", "dic."];

export function formatUpdated(date: string): { en: string; es: string } {
  const [y, m] = date.split("-").map(Number);
  return { en: `${MONTHS_EN[m - 1]} ${y}`, es: `${MONTHS_ES[m - 1]} de ${y}` };
}
