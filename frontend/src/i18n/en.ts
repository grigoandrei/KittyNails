import { META } from "./meta";
import { bookingEn } from "./booking.en";

export const en = {
  meta: META.en,
  nav: {
    services: "Services",
    monthlySets: "Monthly sets",
    gallery: "Gallery",
    bookNow: "Book Now",
    switchLanguage: "Deutsch",
  },
  hero: {
    badge: "Korean Nail Art Studio in Berlin Mitte",
    titleStart: "Nails that speak",
    titleAccent: "your style",
    subtitle:
      "Experience the artistry of Korean nail design. From minimalist chic to intricate art, we bring your vision to life.",
    bookButton: "Book Your Appointment",
  },
  services: {
    title: "Our Services",
    subtitle:
      "From classic manicures to intricate nail art. Upload a photo and our AI will recommend the best option for you.",
    loading: "Loading services...",
    error: "Unable to load services. Please try again.",
    retry: "Try again",
    nailTypes: "Nail Types",
    designComplexity: "Design Complexity",
    footnote:
      "Total price = nail type + design tier. Upload a photo when booking and our AI will recommend the best combination.",
  },
  monthlySets: {
    eyebrow: "Artist's pick",
    title: "Monthly sets",
    subtitle: "Sets that show off my creativity, my style and some discounts for you 🤭",
    oneOfAKind: "Each set is one of a kind. Once it's booked, it's gone.",
    available: (n: number) => `${n} available`,
    loading: "Loading designs...",
    viewFullScreen: (title: string) => `View ${title} full screen`,
    closeFullScreen: "Close full screen photo",
    bookDesign: "Book this design",
    emptyTitle: "Fresh ideas are blooming",
    emptyText: "All current designs have found their person. Follow along for the next drop.",
  },
  gallery: {
    title: "Our Work",
    subtitle: "A glimpse into the artistry we create for our clients every day.",
    alt: "Nail design by KittyNails",
  },
  footer: {
    about:
      "Korean nail art studio specializing in minimalist, elegant designs that express your unique style.",
    services: "Services",
    loading: "Loading...",
    visitUs: "Visit Us",
    rights: "All rights reserved.",
  },
  booking: bookingEn,
};
