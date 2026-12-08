// Awards & Grants and Skills, the last two sections of the home (before Explore).
// Until 2026-11-26 they were their own page (/more, «Recognition»); the old URLs now redirect to these anchors.
// Anchors: #awards (and one per award: #<year>-<slug>), #skills, #statistical-analysis, #tools-and-methods.
import { slugify } from "@/lib/i18n";
import { T } from "@/components/content/t";
import { AwardCard } from "@/components/content/award-card";
import { ScrollReveal } from "@/components/content/scroll-reveal";
import { SectionHeader } from "@/components/content/section-header";
import { awards } from "@/data/awards";
import { skillGroups } from "@/data/skills";

const iconMap: Record<string, "trophy" | "money" | "medal"> = {
  trophy: "trophy",
  grant: "money",
  medal: "medal",
};

/** Skills in one line, separated by dots. A skill never breaks across lines and a line never starts with a dot */
function InlineSkills({ items }: { items: readonly string[] }) {
  return (
    <ul className="inline">
      {items.map((item, i) => (
        <li key={item} className="inline">
          <span className="whitespace-nowrap">{item}</span>
          {i < items.length - 1 && (
            <>
              <span aria-hidden="true" className="text-accent/60">{" ·"}</span>{" "}
            </>
          )}
        </li>
      ))}
    </ul>
  );
}

const subheading = "font-serif text-xl font-bold text-foreground mb-6 pb-3 border-b border-accent/15";

export function AwardsSection() {
  return (
    <section id="awards" className="scroll-mt-20">
      <ScrollReveal>
        <SectionHeader en="Awards & Grants" es="Premios y Becas" />
      </ScrollReveal>
      <div className="space-y-3">
        {awards.map((award, i) => (
          <ScrollReveal key={`${award.titleEn}-${award.year}`} delay={i * 100}>
            <AwardCard
              id={`${award.year}-${slugify(award.titleEn)}`}
              titleEn={award.titleEn}
              titleEs={award.titleEs}
              institution={award.institution}
              year={award.year}
              icon={iconMap[award.icon] || "trophy"}
            />
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}

/** Skills (2026-12-08): no grids of equal columns. Statistical Analysis is a ruled list, one row per subgroup
 *  (its name on the left, the methods in a line); Tools & Methods is a short paragraph per group with its name run in */
export function SkillsSection() {
  const statsGroup = skillGroups.find((g) => g.subgroups);
  const complementary = skillGroups.filter((g) => !g.subgroups);

  return (
    <section id="skills" className="scroll-mt-20">
      <ScrollReveal>
        <SectionHeader en="Skills" es="Habilidades" />
      </ScrollReveal>
      <div className="space-y-12">
        {statsGroup && (
          <ScrollReveal>
            <section id={slugify(statsGroup.categoryEn)} className="scroll-mt-20">
              <h3 className={subheading}>
                <T en={statsGroup.categoryEn} es={statsGroup.categoryEs} />
              </h3>
              <dl className="divide-y divide-border/70">
                {statsGroup.subgroups!.map((sub) => (
                  <div key={sub.labelEn} className="grid gap-x-8 gap-y-1 py-3.5 first:pt-0 sm:grid-cols-[13rem_1fr]">
                    <dt className="font-serif text-[15px] font-bold leading-snug text-foreground">
                      <T en={sub.labelEn} es={sub.labelEs} />
                    </dt>
                    <dd className="text-[13px] leading-relaxed text-muted">
                      <InlineSkills items={sub.items} />
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          </ScrollReveal>
        )}

        <ScrollReveal>
          <section id="tools-and-methods" className="scroll-mt-20">
            <h3 className={subheading}>
              <T en="Tools & Methods" es="Herramientas y Métodos" />
            </h3>
            <div className="space-y-3">
              {complementary.map((group) => (
                <div key={group.categoryEn} className="text-[14px] leading-relaxed text-muted">
                  <span className="mr-2 font-serif text-[15px] font-bold text-foreground">
                    <T en={group.categoryEn} es={group.categoryEs} />
                  </span>
                  <InlineSkills items={group.items ?? []} />
                </div>
              ))}
            </div>
          </section>
        </ScrollReveal>
      </div>
    </section>
  );
}
