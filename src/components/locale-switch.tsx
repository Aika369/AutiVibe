"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { changeLocale } from "@/actions/auth";
import type { Locale } from "@/db/schema";

const OPTIONS: { value: Locale; label: string; name: string }[] = [
  { value: "kk", label: "ҚАЗ", name: "Қазақша" },
  { value: "ru", label: "РУС", name: "Русский" },
  { value: "en", label: "ENG", name: "English" },
];

export function LocaleSwitch({ current }: { current: Locale }) {
  const path = usePathname();
  const params = useSearchParams();
  const back = path + (params.size ? `?${params}` : "");
  return (
    <form action={changeLocale} className="locale-switch" aria-label="Language / Тіл / Язык">
      <input type="hidden" name="back" value={back} />
      {OPTIONS.map((o) => (
        <button key={o.value} type="submit" name="locale" value={o.value} aria-pressed={current === o.value} title={o.name} lang={o.value}>
          {o.label}
        </button>
      ))}
    </form>
  );
}
