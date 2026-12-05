import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { de as dateFnsDe, enGB as dateFnsEn, type Locale } from "date-fns/locale";
import { en } from "./en";
import { de } from "./de";
import type { Widen } from "./types";

export type Lang = "en" | "de";
export type Dict = Widen<typeof en>;

const DICTS: Record<Lang, Dict> = { en, de };
const STORAGE_KEY = "kittynails-lang";

interface I18n {
  lang: Lang;
  t: Dict;
  /** date-fns locale for formatting dates in the current language. */
  dateLocale: Locale;
  /** Path of the homepage in the current language. */
  home: string;
  /** Path of the homepage in the other language. */
  otherHome: string;
}

const I18nContext = createContext<I18n | null>(null);

function storedLang(): Lang {
  try {
    return localStorage.getItem(STORAGE_KEY) === "de" ? "de" : "en";
  } catch {
    return "en";
  }
}

/** The homepage path decides the language: "/de" is German, "/" is English.
 * Other pages such as the Stripe return pages keep the last language used. */
function langFromPath(pathname: string): Lang | null {
  if (pathname === "/de" || pathname.startsWith("/de/")) return "de";
  if (pathname === "/") return "en";
  return null;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const fromPath = langFromPath(pathname);
  const lang = fromPath ?? storedLang();

  useEffect(() => {
    if (fromPath) {
      try {
        localStorage.setItem(STORAGE_KEY, fromPath);
      } catch {
        /* private mode: language just won't be remembered */
      }
    }
    document.documentElement.lang = lang;
    document.title = DICTS[lang].meta.title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", DICTS[lang].meta.description);
  }, [fromPath, lang]);

  const value = useMemo<I18n>(
    () => ({
      lang,
      t: DICTS[lang],
      dateLocale: lang === "de" ? dateFnsDe : dateFnsEn,
      home: lang === "de" ? "/de/" : "/",
      otherHome: lang === "de" ? "/" : "/de/",
    }),
    [lang]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
