import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { absUrl, pageMetadata, PERSON_ID } from "@/lib/seo";
import { localePath, pick, type Lang } from "@/lib/i18n";
import { href, setLang } from "@/lib/lang-server";
import { breadcrumbs, jsonLd } from "@/lib/schema";
import { T } from "@/components/content/t";
import { CourseCover, CourseUnits, UnitTrack } from "@/components/content/materials";
import { COURSE_DOI, courseHue, formatUpdated, getCourse, getMaterials, isWorkshop, MATERIAL_DETAILS, materialTopic, SLIDES_URL } from "@/data/materials";

// One page per course that already has classes; courses without classes only show on /materials
export async function courseStaticParams() {
  return (await getMaterials()).filter((c) => c.total > 0).map((c) => ({ curso: c.slug }));
}

export async function courseMetadata(lang: Lang, curso: string): Promise<Metadata> {
  const c = await getCourse(curso);
  if (!c) return {};
  const workshop = isWorkshop(c);
  const detail = MATERIAL_DETAILS[c.slug];
  return pageMetadata({
    lang,
    title: detail
      ? pick(lang, detail.seoTitle.en, detail.seoTitle.es)
      : `${c.course.nombre} — ${pick(lang, "Materials", "Materiales")}`,
    description: detail
      ? pick(lang, detail.seoDescription.en, detail.seoDescription.es)
      : pick(
          lang,
          `${c.course.descripcion.en} ${workshop ? "Workshop" : "Class"} slides by Mateo Belalcazar, in Spanish and English: view them in the browser or download them as PDF.`,
          `${c.course.descripcion.es} Diapositivas de ${workshop ? "taller" : "clase"} de Mateo Belalcazar, en español y en inglés: se ven en el navegador o se bajan en PDF.`
        ),
    path: `/materials/${c.slug}`,
  });
}

const LICENSE_URL = "https://creativecommons.org/licenses/by/4.0/";

export async function CourseView({ lang, curso }: { lang: Lang; curso: string }) {
  setLang(lang);
  const c = await getCourse(curso);
  if (!c || c.total === 0) notFound();
  const workshop = isWorkshop(c);
  const topic = materialTopic(c.course.dominio);
  const detail = MATERIAL_DETAILS[c.slug];
  const counts = Object.fromEntries(c.units.map((u) => [u.unit.slug, u.classes.length]));
  const updated = formatUpdated(c.updated!);
  const k = c.total;
  const doi = COURSE_DOI[c.slug];

  const url = absUrl(localePath(lang, `/materials/${c.slug}`));
  const course = {
    "@type": "Course",
    "@id": url,
    name: c.course.nombre,
    description: detail ? pick(lang, detail.seoDescription.en, detail.seoDescription.es) : pick(lang, c.course.descripcion.en, c.course.descripcion.es),
    url,
    inLanguage: ["es", "en"],
    license: LICENSE_URL,
    educationalUse: "instruction",
    provider: { "@id": PERSON_ID },
    ...(detail && {
      teaches: detail.teaches,
      keywords: detail.keywords.join(", "),
      about: pick<string[]>(lang, detail.covers.en, detail.covers.es),
    }),
    ...(doi && {
      identifier: { "@type": "PropertyValue", propertyID: "DOI", value: doi },
      sameAs: `https://doi.org/${doi}`,
    }),
    hasPart: c.units.flatMap((u) =>
      u.classes.map((d) => ({
        "@type": "LearningResource",
        "@id": `${url}#${d.clase}`,
        name: lang === "en" && d.titulo_en ? d.titulo_en : d.titulo,
        alternateName: lang === "en" ? (d.titulo_en ? d.titulo : undefined) : d.titulo_en || undefined,
        description: lang === "en" && d.resumen_en ? d.resumen_en : d.resumen,
        url: `${SLIDES_URL}${d.ruta}/${lang === "en" && d.titulo_en ? "?en" : ""}`,
        inLanguage: d.titulo_en ? ["es", "en"] : "es",
        learningResourceType: "Presentation",
        educationalLevel: workshop ? "Graduate" : "Undergraduate",
        ...(detail && { keywords: detail.keywords.join(", "), teaches: detail.teaches }),
        license: LICENSE_URL,
        author: { "@id": PERSON_ID },
        dateModified: d.actualizada,
        image: `${SLIDES_URL}${d.miniatura}`,
        encoding: [
          { "@type": "MediaObject", contentUrl: `${SLIDES_URL}${d.pdf}`, encodingFormat: "application/pdf", inLanguage: "es" },
          ...(d.pdf_en ? [{ "@type": "MediaObject", contentUrl: `${SLIDES_URL}${d.pdf_en}`, encodingFormat: "application/pdf", inLanguage: "en" }] : []),
        ],
      }))
    ),
  };
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      course,
      breadcrumbs(lang, [
        { name: pick(lang, "Materials", "Materiales"), path: "/materials" },
        { name: c.course.nombre, path: `/materials/${c.slug}` },
      ]),
    ],
  };

  return (
    <div data-curso={courseHue(c.slug)} className="py-12 space-y-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />

      <Link href={href("/materials")} className="relative z-10 inline-flex items-center gap-1 text-xs text-muted transition-colors hover:text-accent">
        <T en="← All materials" es="← Todos los materiales" />
      </Link>

      <header className="curso-halo grid items-center gap-6 sm:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="order-2 space-y-3 sm:order-1">
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-accent">
            <T en={topic.en} es={topic.es} />
          </p>
          <h1 className="font-serif text-3xl font-bold text-accent md:text-4xl">{c.course.nombre}</h1>
          <p className="text-sm leading-relaxed text-muted">
            <T en={c.course.descripcion.en} es={c.course.descripcion.es} />
          </p>
          <p className="text-[11px] text-muted">
            {workshop ? (
              <T
                en={`${c.cover!.diapositivas} slides · Updated ${updated.en} · Spanish and English · CC BY 4.0`}
                es={`${c.cover!.diapositivas} diapositivas · Actualizado en ${updated.es} · En español e inglés · CC BY 4.0`}
              />
            ) : (
              <T
                en={`${k} ${k === 1 ? "class" : "classes"} · Updated ${updated.en} · Spanish and English · CC BY 4.0`}
                es={`${k} ${k === 1 ? "clase" : "clases"} · Actualizado en ${updated.es} · En español e inglés · CC BY 4.0`}
              />
            )}
          </p>
          {doi && (
            <p className="text-[11px] text-muted">
              <T en="Archived in Zenodo · DOI " es="Archivado en Zenodo · DOI " />
              <a
                href={`https://doi.org/${doi}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent underline decoration-accent/30 underline-offset-2 hover:decoration-accent"
              >
                {doi}
              </a>
            </p>
          )}
        </div>
        <CourseCover course={c} className="curso-brillo order-1 rounded-xl border border-accent sm:order-2" />
      </header>

      {!workshop && <UnitTrack slug={c.slug} units={c.course.unidades} counts={counts} />}

      <CourseUnits course={c} />

      {detail && (
        <details className="group border-t border-border/50 pt-6">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-medium text-muted transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
            <span>
              <T en="What this covers & how to cite" es="Qué cubre y cómo citar" />
            </span>
            <span aria-hidden="true" className="text-muted/70 transition-transform duration-200 group-open:rotate-180">
              ▾
            </span>
          </summary>
          <div className="mt-5 space-y-5 text-[13px] leading-relaxed text-muted">
            <div className="space-y-2">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.15em] text-accent">
                <T en="What it covers" es="Qué cubre" />
              </h2>
              <ul className="list-disc space-y-1.5 pl-5">
                {pick<string[]>(lang, detail.covers.en, detail.covers.es).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              {detail.software && (
                <p className="pt-1 text-xs">
                  <strong className="font-medium text-foreground">
                    <T en="Software: " es="Software: " />
                  </strong>
                  {detail.software}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.15em] text-accent">
                <T en="How to cite" es="Cómo citar" />
              </h2>
              <p className="rounded-lg border border-border/70 bg-surface px-4 py-3 text-xs text-foreground/90">
                {pick(lang, detail.citation.en, detail.citation.es)}
              </p>
            </div>
          </div>
        </details>
      )}
    </div>
  );
}
