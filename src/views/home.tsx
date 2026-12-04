import type { Metadata } from "next";
import Link from "next/link";
import { T } from "@/components/content/t";
import { SectionHeader } from "@/components/content/section-header";
import { ProfileLinks } from "@/components/content/profile-links";
import { EducationEntry } from "@/components/content/education-entry";
import { ScrollReveal } from "@/components/content/scroll-reveal";
import { CurvedPanel } from "@/components/content/curved-panel";
import { AwardsSection, SkillsSection } from "@/components/content/recognition";
import { bio, furtherInterestsSentence, researchLines } from "@/data/profile";
import { education } from "@/data/education";
import { publications } from "@/data/publications";
import { groups } from "@/data/groups";
import { GroupCard } from "@/components/content/group-card";
import type { ResearchLine, Publication } from "@/lib/types";
import { localePath, pick, type Lang } from "@/lib/i18n";
import { href, setLang } from "@/lib/lang-server";
import { jsonLd, personSchema } from "@/lib/schema";
import { absUrl, HOME_TITLE, pageMetadata, PERSON_ID, SITE_DESCRIPTION } from "@/lib/seo";

export function homeMetadata(lang: Lang): Metadata {
  return pageMetadata({ lang, title: HOME_TITLE[lang], description: SITE_DESCRIPTION[lang], path: "/", absoluteTitle: true });
}

/** ProfilePage (Google's profile structured data) whose main entity is the full Person */
function profileJsonLd(lang: Lang) {
  const url = absUrl(localePath(lang, "/"));
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${url}#profile`,
    url,
    name: HOME_TITLE[lang],
    inLanguage: lang,
    dateModified: new Date().toISOString().slice(0, 10),
    about: { "@id": PERSON_ID },
    mainEntity: personSchema(lang),
  };
}

export function HomeView({ lang }: { lang: Lang }) {
  setLang(lang);
  return (
    <div className="space-y-20 pt-12 relative">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(profileJsonLd(lang))} />
      {/* Decorative */}
      <div className="deco-dot" style={{ top: "6%", right: "6%" }} />
      <div className="deco-dot" style={{ top: "40%", left: "2%", animationDelay: "2s" }} />
      <div className="deco-ring" style={{ top: "12%", left: "-3%", width: 80, height: 80 }} />
      <div className="deco-ring" style={{ top: "60%", right: "-4%", width: 60, height: 60, animationDelay: "2s" }} />

      {/* ===== HERO: the dark band at the top (2026-12-04, after PsyArXiv's home; «Franja» in globals.css) ===== */}
      <section className="tema-noche franja -mt-12 py-16 text-center md:py-20">
        <div className="hero-photo w-28 h-28 md:w-36 md:h-36 rounded-full overflow-hidden mx-auto mb-5 border-2 border-border shadow-lg relative">
          <img src="/photo.jpg" alt={pick(lang, "Mateo Belalcazar — researcher in cognitive science and quantitative methods", "Mateo Belalcazar — investigador en ciencias cognitivas y métodos cuantitativos")} width={144} height={144} className="w-full h-full object-cover" />
          <div className="absolute inset-0 rounded-full ring-2 ring-accent/10 ring-offset-4 ring-offset-background" />
        </div>
        <h1 className="hero-name font-serif text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-4">
          Mateo Belalcazar
        </h1>
        <div className="hero-line w-16 h-0.5 bg-accent/30 mx-auto mb-6" />
        <div className="hero-links">
          <ProfileLinks />
        </div>
      </section>

      {/* ===== ABOUT ===== */}
      <ScrollReveal>
        <section id="about" className="scroll-mt-20">
          <SectionHeader en="About" es="Acerca de" />
          <div className="space-y-4">
            {pick<readonly string[]>(lang, bio.en, bio.es).map((p) => (
              <p key={p} className="text-muted leading-relaxed text-[15px]">{p}</p>
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* ===== EDUCATION (horizontal, chronological BSc → MSc → PhD) ===== */}
      <ScrollReveal>
        <section id="education" className="scroll-mt-20">
          <SectionHeader en="Education" es="Educación" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...education].reverse().map((entry) => (
              <EducationEntry
                key={entry.degreeEn}
                degreeEn={entry.degreeEn}
                degreeEs={entry.degreeEs}
                institution={entry.detail ? `${entry.institution} — ${entry.detail}` : entry.institution}
                period={pick(lang, entry.period, entry.period.replace("present", "presente"))}
              />
            ))}
          </div>
        </section>
      </ScrollReveal>

      <div className="section-divider" />

      {/* ===== RESEARCH LINES ===== */}
      <ScrollReveal>
        <section id="research" className="scroll-mt-20">
          <SectionHeader en="Research Lines" es="Líneas de Investigación" />
          <div className="space-y-5">
            {researchLines.map((line, i) => (
              <ScrollReveal key={line.titleEn} delay={i * 150}>
                <ResearchLineCard line={line} index={i} />
              </ScrollReveal>
            ))}
          </div>
          <p className="text-[13px] text-muted mt-5 leading-relaxed px-1">{furtherInterestsSentence(lang)}</p>
        </section>
      </ScrollReveal>

      {/* ===== RESEARCH GROUPS ===== */}
      <ScrollReveal>
        <section id="groups" className="scroll-mt-20">
          <SectionHeader en="Research Groups" es="Grupos de Investigación" />
          <div className="space-y-3">
            {groups.map((group, i) => (
              <ScrollReveal key={group.name} delay={i * 120}>
                <GroupCard
                  name={group.name}
                  institution={group.institution}
                  periodEn={group.period}
                  periodEs={group.period.replace("present", "presente")}
                  rank={group.rank}
                />
              </ScrollReveal>
            ))}
          </div>
        </section>
      </ScrollReveal>

      <div className="section-divider" />

      {/* ===== SELECTED PUBLICATIONS ===== */}
      <ScrollReveal>
        <section id="publications" className="scroll-mt-20">
          <SectionHeader en="Selected Publications" es="Publicaciones Destacadas" />
          <div className="pl-4 border-l-2 border-accent/20">
            {publications
              .filter((p) => p.type !== "chapter")
              .map((pub, i) => (
                <ScrollReveal key={pub.doi} delay={i * 100}>
                  <SelectedPublication pub={pub} />
                </ScrollReveal>
              ))}
          </div>
          <div className="mt-6">
            <Link
              href={href("/publications")}
              className="text-sm text-accent hover:text-accent/80 transition-colors link-hover"
            >
              <T
                en="View all publications →"
                es="Ver todas las publicaciones →"
              />
            </Link>
          </div>
        </section>
      </ScrollReveal>

      <div className="section-divider" />

      {/* ===== AWARDS & SKILLS (their own page, /more, until 2026-11-26) ===== */}
      <AwardsSection />
      <SkillsSection />

      {/* ===== EXPLORE: the doors to the rest of the site, on the curved panel ===== */}
      <CurvedPanel final ancho="max-w-3xl" labelledBy="explore">
        <ScrollReveal>
          <SectionHeader id="explore" en="Explore" es="Explorar" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { href: "/publications", en: "Publications & Presentations", es: "Publicaciones y Presentaciones" },
              { href: "/teaching", en: "Teaching", es: "Docencia" },
              { href: "/materials", en: "Materials", es: "Materiales" },
            ].map((link) => (
              <Link
                key={link.href}
                href={href(link.href)}
                className="rounded-xl border border-border bg-background p-4 text-center text-sm text-muted hover:text-accent hover:border-accent/30 transition-colors"
              >
                <T en={link.en} es={link.es} />
              </Link>
            ))}
          </div>
        </ScrollReveal>
      </CurvedPanel>
    </div>
  );
}

function renderAuthors(authors: string) {
  const parts = authors.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i} className="text-foreground">{part.slice(2, -2)}</strong>;
    }
    return <span key={i}>{part}</span>;
  });
}

function SelectedPublication({ pub }: { pub: Publication }) {
  return (
    <div className="py-3 border-b border-border/40 last:border-b-0">
      <p className="text-[13px] text-muted leading-relaxed">
        {renderAuthors(pub.authors)}{" "}
        <span>({pub.year}).</span>{" "}
        {pub.doi ? (
          <a
            href={`https://doi.org/${pub.doi}`}
            target="_blank"
            rel="noopener noreferrer"
            className="italic text-foreground hover:text-accent transition-colors"
          >
            {pub.title}
          </a>
        ) : (
          <span className="italic text-foreground">{pub.title}</span>
        )}
        {pub.type === "preprint" && " [Preprint]"}
        . <span className="text-foreground">{pub.journal}</span>

        {pub.doi && (
          <>
            .{" "}
            <a
              href={`https://doi.org/${pub.doi}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline decoration-accent/30 underline-offset-2 hover:decoration-accent transition-colors break-all"
            >
              https://doi.org/{pub.doi}
            </a>
          </>
        )}
      </p>
    </div>
  );
}

function ResearchLineCard({ line, index }: { line: ResearchLine; index: number }) {
  const accent = index === 0
    ? { dot: "bg-accent", top: "bg-accent/20 group-hover:bg-accent/50" }
    : { dot: "bg-emerald-600 dark:bg-emerald-400", top: "bg-emerald-500/20 group-hover:bg-emerald-500/50" };

  return (
    <div className="group rounded-2xl border border-border bg-surface p-6 card-lift relative overflow-hidden">
      <div className={`absolute top-0 left-0 right-0 h-[3px] ${accent.top} transition-colors`} />
      <div className="flex items-start gap-3">
        <div className={`mt-1.5 h-2.5 w-2.5 rounded-full ${accent.dot} shrink-0`} />
        <div>
          <h3 className="font-serif text-base font-bold text-foreground leading-snug">
            <T en={line.titleEn} es={line.titleEs} />
          </h3>
          <p className="text-[13px] text-muted mt-2 leading-relaxed">
            <T en={line.descriptionEn} es={line.descriptionEs} />
          </p>
        </div>
      </div>
    </div>
  );
}
