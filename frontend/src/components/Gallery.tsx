import gallery1 from "../assets/kitty.jpeg";
import gallery2 from "../assets/gibly.jpeg";
import gallery3 from "../assets/gallery-3.jpeg";
import gallery4 from "../assets/gallery-4.jpeg";
import gallery5 from "../assets/purple.jpeg";
import gallery6 from "../assets/gallery-6.jpeg";

import { useI18n } from "../i18n";

export function Gallery() {
  const { t } = useI18n();
  const images = [
    { src: gallery1, alt: t.gallery.alt },
    { src: gallery2, alt: t.gallery.alt },
    { src: gallery3, alt: t.gallery.alt },
    { src: gallery4, alt: t.gallery.alt },
    { src: gallery5, alt: t.gallery.alt },
    { src: gallery6, alt: t.gallery.alt },
  ];

  return (
    <section id="gallery" className="py-20 sm:py-28 px-4 bg-secondary">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="font-[family-name:var(--font-serif)] text-3xl sm:text-4xl font-semibold mb-4">
            {t.gallery.title}
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            {t.gallery.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {images.map((image, index) => (
            <div
              key={index}
              className="rounded-2xl aspect-square overflow-hidden border border-border/50"
            >
              <img
                src={image.src}
                alt={image.alt}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
