import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import logoImg from "../assets/logo.jpeg";
import { Link } from "react-router-dom";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, InstagramIcon } from "./Instagram";
import { useI18n } from "../i18n";

interface NavbarProps {
  onBookNow: () => void;
}

export function Navbar({ onBookNow }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t, home, otherHome } = useI18n();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-card/95 backdrop-blur-md shadow-sm border-b border-border"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <Link to={home} className="flex items-center gap-2 group">
            <img src={logoImg} alt="KittyNails" className="w-8 h-8 rounded-full object-cover group-hover:scale-110 transition-transform" />
            <span className="font-[family-name:var(--font-serif)] text-xl sm:text-2xl font-semibold tracking-tight">
              KittyNails
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <a
              href="#services"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {t.nav.services}
            </a>
            <a
              href="#monthly-sets"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {t.nav.monthlySets}
            </a>
            <a
              href="#gallery"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {t.nav.gallery}
            </a>
            <Link
              to={otherHome}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {t.nav.switchLanguage}
            </Link>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram ${INSTAGRAM_HANDLE}`}
              className="flex items-center justify-center w-10 h-10 rounded-full border border-primary text-primary-dark hover:bg-primary-light transition-colors"
            >
              <InstagramIcon className="w-5 h-5" />
            </a>
            <button
              onClick={onBookNow}
              className="bg-primary text-primary-foreground px-5 py-2.5 rounded-full text-sm font-medium hover:bg-primary-dark transition-colors shadow-sm"
            >
              {t.nav.bookNow}
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-foreground"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border bg-card/95 backdrop-blur-md">
            <div className="flex flex-col gap-3">
              <a
                href="#services"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground"
              >
                {t.nav.services}
              </a>
              <a
                href="#monthly-sets"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground"
              >
                {t.nav.monthlySets}
              </a>
              <a
                href="#gallery"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground"
              >
                {t.nav.gallery}
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground flex items-center gap-2"
              >
                <InstagramIcon className="w-4 h-4 text-primary-dark" />
                {INSTAGRAM_HANDLE}
              </a>
              <Link
                to={otherHome}
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground"
              >
                {t.nav.switchLanguage}
              </Link>
              <div className="px-4 pt-2">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onBookNow();
                  }}
                  className="w-full bg-primary text-primary-foreground px-5 py-2.5 rounded-full text-sm font-medium hover:bg-primary-dark transition-colors"
                >
                  {t.nav.bookNow}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
