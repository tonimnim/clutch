"use client";

import { useState } from "react";
import { MenuIcon, XIcon } from "./icons";
import { Button } from "./button";

type MobileMenuProps = {
  links: { label: string; href: string }[];
  ctaHref: string;
  loginHref: string;
};

export function MobileMenu({ links, ctaHref, loginHref }: MobileMenuProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        onClick={() => setOpen(!open)}
        className="rounded-md p-2 text-brand-900 hover:bg-brand-50"
        aria-label={open ? "Close menu" : "Open menu"}
      >
        {open ? <XIcon /> : <MenuIcon />}
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full border-b border-gray-100 bg-white px-4 py-6 shadow-lg">
          <div className="flex flex-col gap-4">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="text-base font-medium text-neutral-500 hover:text-brand-900"
              >
                {link.label}
              </a>
            ))}
            <div className="flex flex-col gap-2 pt-2">
              <Button href={ctaHref} size="sm">
                Get Started
              </Button>
              <a
                href={loginHref}
                onClick={() => setOpen(false)}
                className="block rounded-full border border-gray-200 px-4 py-2 text-center text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50"
              >
                Sign In
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
