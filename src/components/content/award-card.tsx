import { T } from "./t";

interface AwardCardProps {
  /** anchor on the home: /#<id> */
  id?: string;
  titleEn: string;
  titleEs: string;
  institution: string;
  year: number;
  icon: "trophy" | "money" | "medal";
}

const icons: Record<string, React.ReactNode> = {
  trophy: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-4.5A3.375 3.375 0 0019.875 10.875 3.375 3.375 0 0016.5 7.5h0V3.75m-9 15v-4.5A3.375 3.375 0 014.125 10.875 3.375 3.375 0 017.5 7.5h0V3.75m0 0h9m-9 0H5.625A2.625 2.625 0 003 6.375v0A2.625 2.625 0 005.625 9H7.5m9-5.25h1.875A2.625 2.625 0 0121 6.375v0A2.625 2.625 0 0118.375 9H16.5" />
    </svg>
  ),
  money: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
    </svg>
  ),
  medal: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
    </svg>
  ),
};

export function AwardCard({ id, titleEn, titleEs, institution, year, icon }: AwardCardProps) {
  return (
    <div id={id} className="scroll-mt-24 flex items-start gap-4 rounded-caja border border-border bg-surface-raised p-4 card-lift badge-shimmer">
      <span className="mt-0.5 text-accent">{icons[icon]}</span>
      <div>
        <p className="text-sm font-medium text-foreground">
          <T en={titleEn} es={titleEs} />
        </p>
        <p className="text-xs text-muted">{institution} · {year}</p>
      </div>
    </div>
  );
}
