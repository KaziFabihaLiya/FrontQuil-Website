"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { PageContainer } from "@/components/ui/PageContainer";

const NAV_ITEMS = [
  { label: "Insights", href: "/insights" },
  { label: "Stories", href: "/stories" },
  { label: "Volunteers", href: "/volunteers" },
  { label: "Contributors", href: "/contributors" },
  { label: "About Us", href: "/about" },
] as const;

export function Header() {
  const pathname = usePathname();
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const mobileOpen = openForPath === pathname;

  useEffect(() => {
    if (!mobileOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenForPath(null);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur-xs">
      <PageContainer>
        <div className="flex h-16 items-center justify-between gap-4">
          <Link
            href="/"
            aria-label="FrontQuil home"
            className="inline-flex shrink-0 items-center rounded-sm py-1"
          >
            <BrandLogo />
          </Link>

          <div className="flex items-center gap-3">
            <nav aria-label="Primary navigation" className="hidden md:flex md:items-center md:gap-1">
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-md px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                      active
                        ? "bg-[#EBF2FE] text-brand-deep"
                        : "text-ink hover:bg-surface-soft hover:text-brand-primary"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <Link
              href="/admin/login"
              className="hidden rounded-md border border-border px-3 py-2 text-xs font-medium text-ink transition-colors duration-150 hover:bg-surface-soft hover:text-brand-primary sm:inline-flex"
            >
              Login
            </Link>

            <Link
              href="/#join"
              className="hidden rounded-md bg-brand-primary px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-brand-deep sm:inline-flex"
            >
              Join us
            </Link>

            <button
              type="button"
              className="inline-flex items-center justify-center rounded-md border border-border p-2 text-ink hover:bg-surface-soft md:hidden"
              aria-expanded={mobileOpen}
              aria-controls="mobile-primary-nav"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setOpenForPath((prev) => (prev === pathname ? null : pathname))}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileOpen ? (
          <nav
            id="mobile-primary-nav"
            aria-label="Mobile navigation"
            className="border-t border-border py-3 md:hidden"
          >
            <ul className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setOpenForPath(null)}
                      className={`block rounded-md px-3 py-2.5 text-base font-medium transition-colors ${
                        active
                          ? "bg-[#EBF2FE] text-brand-deep"
                          : "text-ink hover:bg-surface-soft hover:text-brand-primary"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
              <li className="mt-2 border-t border-border pt-2">
                <Link
                  href="/admin/login"
                  onClick={() => setOpenForPath(null)}
                  className="block rounded-md px-3 py-2.5 text-base font-medium text-ink hover:bg-surface-soft hover:text-brand-primary"
                >
                  Login
                </Link>
              </li>
            </ul>
          </nav>
        ) : null}
      </PageContainer>
    </header>
  );
}
