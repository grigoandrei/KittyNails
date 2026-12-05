import { META } from "./meta";
import { bookingDe } from "./booking.de";
import type { en } from "./en";
import type { Widen } from "./types";

export const de: Widen<typeof en> = {
  meta: META.de,
  nav: {
    services: "Leistungen",
    monthlySets: "Monthly Sets",
    gallery: "Galerie",
    bookNow: "Jetzt buchen",
    switchLanguage: "English",
  },
  hero: {
    badge: "Koreanisches Nagelstudio in Berlin Mitte",
    titleStart: "Nägel, die",
    titleAccent: "deinen Stil zeigen",
    subtitle:
      "Erlebe die Kunst des koreanischen Nageldesigns. Von minimalistisch bis aufwendig verziert setzen wir deine Idee um.",
    bookButton: "Termin buchen",
  },
  services: {
    title: "Unsere Leistungen",
    subtitle:
      "Von klassischer Maniküre bis zu aufwendiger Nail Art. Lade ein Foto hoch und unsere KI empfiehlt dir die passende Option.",
    loading: "Leistungen werden geladen...",
    error: "Leistungen konnten nicht geladen werden. Bitte versuche es erneut.",
    retry: "Erneut versuchen",
    nailTypes: "Nageltypen",
    designComplexity: "Designaufwand",
    footnote:
      "Gesamtpreis = Nageltyp + Designstufe. Lade beim Buchen ein Foto hoch und unsere KI empfiehlt dir die beste Kombination.",
  },
  monthlySets: {
    eyebrow: "Die Wahl der Künstlerin",
    title: "Monthly Sets",
    subtitle: "Sets, die meine Kreativität und meinen Stil zeigen, dazu ein paar Rabatte für dich 🤭",
    oneOfAKind: "Jedes Set gibt es nur einmal. Sobald es gebucht ist, ist es weg.",
    available: (n: number) => `${n} verfügbar`,
    loading: "Designs werden geladen...",
    viewFullScreen: (title: string) => `${title} im Vollbild ansehen`,
    closeFullScreen: "Vollbild schließen",
    bookDesign: "Dieses Design buchen",
    emptyTitle: "Neue Ideen sind in Arbeit",
    emptyText: "Alle aktuellen Designs haben ihre Person gefunden. Folge uns für den nächsten Drop.",
  },
  gallery: {
    title: "Unsere Arbeiten",
    subtitle: "Ein Einblick in die Nail Art, die wir jeden Tag für unsere Kundinnen gestalten.",
    alt: "Nageldesign von KittyNails",
  },
  footer: {
    about:
      "Koreanisches Nagelstudio für minimalistische, elegante Designs, die deinen eigenen Stil zeigen.",
    services: "Leistungen",
    loading: "Wird geladen...",
    visitUs: "Besuch uns",
    rights: "Alle Rechte vorbehalten.",
  },
  booking: bookingDe,
};
