import { Button } from "./button";
import { MobileMenu } from "./mobile-menu";
import { SIGNUP_URLS, LOGIN_URLS } from "../lib/urls";

const navLinks = [
  { label: "How It Works", href: "#how-it-works" },
  { label: "Drivers", href: "#audiences" },
  { label: "Mechanics", href: "#audiences" },
  { label: "Fleet", href: "#audiences" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <a href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500">
            <span className="text-lg font-bold text-white">c</span>
          </div>
          <span className="text-xl font-bold text-brand-900">Clutch</span>
        </a>

        {/* Desktop nav */}
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-neutral-500 transition-colors hover:text-brand-900"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Desktop CTA */}
        <div className="hidden items-center gap-3 md:flex">
          <a
            href={LOGIN_URLS.driver}
            className="rounded-full px-4 py-2 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50"
          >
            Sign In
          </a>
          <Button href={SIGNUP_URLS.driver} size="sm">
            Get Started
          </Button>
        </div>

        {/* Mobile hamburger */}
        <MobileMenu links={navLinks} ctaHref={SIGNUP_URLS.driver} loginHref={LOGIN_URLS.driver} />
      </nav>
    </header>
  );
}
