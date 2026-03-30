"use client";

import { useState } from "react";
import { MenuIcon, XIcon } from "./icons";
import { Button } from "./button";

type MobileMenuProps = {
  links: { label: string; href: string }[];
  ctaHref: string;
};

export function MobileMenu({ links, ctaHref }: MobileMenuProps) {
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
            <div className="pt-2">
              <Button href={ctaHref} size="sm">
                Get Started
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
