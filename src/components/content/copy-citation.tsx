"use client";

import { useState } from "react";
import { pick, type Lang } from "@/lib/i18n";

/** Copies a reference as plain text (2026-12-08). The reference itself is in the HTML next to it,
 *  so without JavaScript or clipboard access it can still be selected and copied by hand */
export function CopyCitation({ text, lang }: { text: string; lang: Lang }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          // no clipboard (old browser or denied permission): the reference stays visible to copy by hand
        }
      }}
      className="shrink-0 rounded-full border border-border px-2.5 py-1 text-[11px] font-medium text-muted transition-colors hover:border-accent/40 hover:text-accent"
    >
      <span aria-live="polite">{copied ? pick(lang, "Copied", "Copiada") : pick(lang, "Copy", "Copiar")}</span>
    </button>
  );
}
