import type { Metadata } from "next";
import { absUrl, pageMetadata, PERSON_ID } from "@/lib/seo";
import { localePath, pick, type Lang } from "@/lib/i18n";
import { setLang } from "@/lib/lang-server";
import { breadcrumbs, jsonLd } from "@/lib/schema";
import { T } from "@/components/content/t";
import { ScrollReveal } from "@/components/content/scroll-reveal";
import { ComingSoonCard, Counts, CourseCard, EmptyTopic, RecentList, TalkCard } from "@/components/content/materials";
import { MaterialsExplorer, type MaterialSection } from "@/components/content/materials-explorer";
import { CurvedPanel } from "@/components/content/curved-panel";
import { getMaterials, getRecent, isWorkshop, materialTopic, TALKS, TOPICS } from "@/data/materials";
import { teachingDomains } from "@/data/teaching";

export function materialsMetadata(lang: Lang): Metadata {
  return pageMetadata({
    lang,
    title: pick(lang, "Materials", "Materiales"),
    description: pick(
      lang,
      "Slides by Mateo Belalcazar, organized by topic: view them in the browser, in Spanish or English, or download them as PDF. Licensed CC BY 4.0.",
      "Diapositivas de Mateo Belalcazar, organizadas por tema: se ven en el navegador, en español o en inglés, o se bajan en PDF. Licencia CC BY 4.0."
    ),
    path: "/materials",
  });
}

const LICENSE_URL = "https://creativecommons.org/licenses/by/4.0/";
const RECENT_MIN = 3; // «Recently published» shows up once there are at least this many classes

export async function MaterialsView({ lang }: { lang: Lang }) {
  setLang(lang);
  const courses = await getMaterials();
  const totalClasses = courses.reduce((a, c) => a + c.total, 0);
  const recent = totalClasses >= RECENT_MIN ? await getRecent(3) : [];
  const domains = teachingDomains
    .map((_, i) => ({ topic: materialTopic(i), courses: courses.filter((c) => c.course.dominio === i) }))
    .filter((d) => d.courses.length > 0);
  // Extra topics (not already covered by a domain), shown even while empty
  const domainSlugs = new Set(domains.map((d) => d.topic.slug));
  const extraTopics = TOPICS.filter((t) => !domainSlugs.has(t.slug));

  // Sections passed to the client filter: all cards stay server-rendered in the static HTML
  const sections: MaterialSection[] = [
    ...domains.map(({ topic, courses: group }) => ({
      slug: topic.slug,
      labelEn: topic.en,
      labelEs: topic.es,
      items: [
        ...group.map((c) => ({
          key: c.slug,
          kind: (isWorkshop(c) ? "workshops" : "courses") as "courses" | "workshops",
          node: c.total > 0 ? <CourseCard course={c} /> : <ComingSoonCard course={c} />,
        })),
        ...TALKS.filter((k) => k.tema === topic.slug).map((k) => ({
          key: k.slug,
          kind: "talks" as const,
          node: <TalkCard talk={k} />,
        })),
      ],
    })),
    ...extraTopics.map((topic) => ({
      slug: topic.slug,
      labelEn: topic.en,
      labelEs: topic.es,
      items: TALKS.filter((k) => k.tema === topic.slug).map((k) => ({
        key: k.slug,
        kind: "talks" as const,
        node: <TalkCard talk={k} />,
      })),
      emptyNode: <EmptyTopic />,
    })),
  ];

  const url = absUrl(localePath(lang, "/materials"));
  const title = pick(lang, "Materials", "Materiales");
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": url,
        name: `${title} — Mateo Belalcazar`,
        url,
        inLanguage: lang,
        author: { "@id": PERSON_ID },
        license: LICENSE_URL,
        hasPart: courses
          .filter((c) => c.total > 0)
          .map((c) => ({
            "@type": "Course",
            name: c.course.nombre,
            description: pick(lang, c.course.descripcion.en, c.course.descripcion.es),
            url: absUrl(localePath(lang, `/materials/${c.slug}`)),
            inLanguage: ["es", "en"],
            provider: { "@id": PERSON_ID },
          })),
      },
      breadcrumbs(lang, [{ name: title, path: "/materials" }]),
    ],
  };

  return (
    <div className="pt-12 space-y-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />

      <ScrollReveal direction="left">
        <header className="subpage-hero pl-8">
          <p className="uppercase tracking-wider text-accent text-xs font-semibold mb-2">
            <T en="Materials" es="Materiales" />
          </p>
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground">
            <T en="Materials" es="Materiales" />
          </h1>
        </header>
      </ScrollReveal>

      <ScrollReveal>
        <div className="space-y-4">
          <p className="text-sm text-muted leading-relaxed">
            <T
              en="Slides I build and use, organized by topic. Each deck opens in the browser, in Spanish or English, and can be downloaded as a PDF."
              es="Diapositivas que preparo y uso, organizadas por tema. Cada presentación se abre en el navegador, en español o en inglés, y se puede bajar en PDF."
            />
          </p>
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted">
            <a
              href={LICENSE_URL}
              target="_blank"
              rel="noopener noreferrer"
              title="Creative Commons Attribution 4.0"
              className="rounded-full border border-border px-2.5 py-0.5 transition-colors hover:border-accent/40 hover:text-accent"
            >
              CC BY 4.0
            </a>
            <span className="rounded-full border border-border px-2.5 py-0.5">
              <T en="Spanish · English" es="Español · inglés" />
            </span>
            <span className="ml-1">
              <Counts courses={courses} />
            </span>
          </div>
        </div>
      </ScrollReveal>

      {/* The courses panel: full width, with the curved top edge */}
      <CurvedPanel final labelledBy="cursos">
        <div className="space-y-14">
          <h2 id="cursos" className="sr-only">
            <T en="Materials by topic" es="Materiales por tema" />
          </h2>

          {recent.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-accent">
                <T en="Recently published" es="Recién publicadas" />
              </h3>
              <RecentList items={recent} />
            </div>
          )}

          <MaterialsExplorer lang={lang} sections={sections} />
        </div>
      </CurvedPanel>
    </div>
  );
}
