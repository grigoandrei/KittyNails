import type { Widen } from "./types";
import type { bookingEn } from "./booking.en";

export const bookingDe: Widen<typeof bookingEn> = {
  common: {
    back: "Zurück",
    retry: "Erneut versuchen",
    continue: "Weiter",
    chooseDateTime: "Datum & Uhrzeit wählen",
    min: "Min.",
  },
  formats: {
    month: "MMMM yyyy",
    day: "d. MMM",
    time: "HH:mm",
    dateTime: "d. MMM yyyy 'um' HH:mm 'Uhr'",
    weekdays: ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"],
  },
  modal: {
    titleConfirmed: "Buchung bestätigt",
    title: "Termin buchen",
    descriptionConfirmed: "Dein Termin ist eingetragen.",
    stepsMonthlySet: ["Dein Design", "Datum & Uhrzeit", "Bestätigen"],
    steps: ["Foto hochladen", "Schätzung", "Datum & Uhrzeit", "Bestätigen"],
    close: "Schließen",
  },
  errors: {
    notImage: "Bitte wähle eine Bilddatei aus",
    tooLarge: "Das Bild muss kleiner als 5 MB sein",
    analysisFailed: "Die Analyse hat nicht geklappt. Bitte versuche es erneut.",
    serviceUnavailable: (name: string) => `${name} ist gerade nicht verfügbar.`,
    serviceLoadFailed: "Die Leistung konnte nicht geladen werden. Bitte versuche es erneut.",
    datesFailed: "Freie Termine konnten nicht geladen werden.",
    slotsFailed: "Uhrzeiten konnten nicht geladen werden.",
    slotTaken: "Diese Uhrzeit ist leider nicht mehr frei. Bitte wähle eine andere.",
    checkoutFailed: "Die Zahlung konnte nicht gestartet werden.",
  },
  confirmed: {
    heading: "Alles erledigt!",
    emailSent: "Eine Bestätigung schicken wir an",
    service: "Leistung:",
    price: "Preis:",
    dateTime: "Datum & Uhrzeit:",
    reachOut: "Wenn du die Nail Artistin erreichen möchtest, schreib ihr eine DM an:",
    done: "Fertig",
  },
  strip: {
    title: "Monthly Sets",
    subtitle: "Sets, die meine Kreativität und meinen Stil zeigen, dazu ein paar Rabatte für dich 🤭",
    available: (n: number) => `${n} verfügbar`,
    seeAll: (n: number) => `Alle ${n} Designs ansehen`,
  },
  design: {
    eyebrow: "Dein gewähltes Design",
    unique: "Dieses Design gibt es nur einmal. Nach der Buchung ist es weg.",
  },
  taken: {
    heading: "Da war jemand schneller",
    text: "Eine andere Kundin hat dieses Design gerade gebucht. Dir wurde nichts berechnet.",
    seeOthers: "Andere Designs ansehen",
  },
  photo: {
    ownIdea: "Oder lass dir einen Preis für deine eigene Idee schätzen",
    previewAlt: "Vorschau deines Nagelfotos",
    uploadHint: "Lade ein Foto deiner Nägel oder eines Wunschdesigns hoch",
    fileTypes: "JPG, PNG, GIF oder WebP · Max. 5 MB",
    changePhoto: "Anderes Foto wählen",
    selectPhoto: "Foto auswählen",
    analyzing: "Wird analysiert...",
    getEstimate: "KI-Schätzung erhalten",
    fixedPrice: "Oder wähle eine Leistung zum Festpreis",
    japaneseTitle: "Japanische Maniküre",
    japaneseText:
      "Eine traditionelle Nagelpflege ganz ohne Chemie, die auf ein jahrhundertealtes Ritual zurückgeht. Sie pflegt und stärkt deine Naturnägel und gibt ihnen einen natürlichen, perlmuttartigen Glanz. Ganz ohne Gel, Acryl oder Nagellack.",
    removalTitle: "Nur Ablösen",
    removalMeta: (minutes: number, deposit: number) =>
      `${minutes} Min. · durch deine Anzahlung von €${deposit} abgedeckt`,
    removalText:
      "Du möchtest nur dein altes Gel oder deine Verlängerungen entfernen lassen? Zahl die Anzahlung online und im Studio nichts mehr.",
  },
  estimate: {
    heading: "KI-Schätzung",
    nailType: "Nageltyp",
    designTier: "Designstufe",
    price: "Geschätzter Preis",
    duration: "Dauer",
    disclaimer:
      "Das ist eine Schätzung unserer KI. Der endgültige Preis kann sich nach der Beratung mit deiner Nail Artistin noch ändern.",
  },
  datetime: {
    prevMonth: "Vorheriger Monat",
    nextMonth: "Nächster Monat",
    loadingDates: "Termine werden geladen...",
    availableTimes: (day: string) => `Freie Uhrzeiten am ${day}`,
    loadingTimes: "Uhrzeiten werden geladen...",
    noSlots: "An diesem Tag sind keine Termine frei.",
  },
  confirm: {
    monthlySet: "Monthly Set",
    service: "Leistung",
    duration: "Dauer",
    price: "Preis",
    removal: "Ablösen",
    total: "Gesamt",
    dateTime: "Datum & Uhrzeit",
    depositNow: "Anzahlung jetzt",
    dueAtStudio: "Im Studio zu zahlen",
    removalLabel: "Ich brauche zusätzlich ein Ablösen, weil meine Nägel noch von einer anderen Artistin gemacht sind.",
    removalAdds: (amount: string) => `Erhöht den Gesamtpreis um €${amount}.`,
    depositRemovalOnly: (deposit: number) =>
      `Deine Anzahlung von €${deposit} deckt das komplette Ablösen ab. Im Studio zahlst du nichts mehr. Du wirst zu unserer sicheren Zahlungsseite weitergeleitet.`,
    depositNote: (deposit: number) =>
      `Mit einer Anzahlung von €${deposit} sicherst du dir deinen Termin. Sie wird vom Endpreis abgezogen. Du wirst zu unserer sicheren Zahlungsseite weitergeleitet. Den Rest zahlst du im Studio.`,
    email: "E-Mail",
    emailRequired: "Bitte gib deine E-Mail an",
    emailInvalid: "Bitte gib eine gültige E-Mail an",
    emailPlaceholder: "anna@beispiel.de",
    phone: "Telefon",
    redirecting: "Weiterleitung zur Zahlung...",
    pay: "Anzahlung zahlen & buchen",
  },
  result: {
    monthlySetTitle: "Es gehört dir!",
    successTitle: "Zahlung erfolgreich!",
    monthlySetText:
      "Wir haben deine Anzahlung erhalten. Dieses einzigartige Design ist jetzt nur für dich reserviert. ",
    successText: "Wir haben deine Anzahlung erhalten und dein Termin ist bestätigt. ",
    emailOnWay: "Eine Bestätigung mit allen Details ist per E-Mail unterwegs.",
    reachArtist: "Du möchtest die Nail Artistin erreichen? Schreib eine DM an",
    backHome: "Zur Startseite",
    cancelledTitle: "Zahlung abgebrochen",
    cancelledText:
      "Deine Zahlung wurde abgebrochen und dir wurde nichts berechnet. Dein Termin wurde nicht reserviert. Du kannst jederzeit neu buchen.",
  },
  unsubscribe: {
    doneTitle: "Du bist abgemeldet",
    doneText:
      "Wir schicken dir keine E-Mails dieser Art mehr. Buchungsbestätigungen und Erinnerungen bekommst du weiterhin.",
    errorTitle: "Dieser Link funktioniert nicht",
    errorText:
      "Schreib uns bitte eine DM auf Instagram an @kittynails_berlin und wir tragen dich von Hand aus.",
    title: "Abmelden?",
    text: "Du bekommst dann keine E-Mails mehr, die dich an dein nächstes Set erinnern. Buchungsbestätigungen und Erinnerungen bekommst du weiterhin.",
    button: "Abmelden",
  },
};
