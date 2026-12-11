import React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { PageContainer } from "@/components/ui/PageContainer";
import type { SocialLinks } from "@/types/editorial";

const DEFAULT_SOCIAL_LINKS: SocialLinks = {
  facebook: "https://www.facebook.com/share/1Dio1hjhdz/",
  instagram: "https://www.instagram.com/frontquil?xtok=MTdyd3RiczM0bDE2YQ==",
  linkedin: "https://www.linkedin.com/company/taskatm24/",
};

const UTILITY_LINKS = [
  { label: "Contact", href: "/contact" },
  { label: "Guidelines", href: "/guidelines" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Copyright & Permissions", href: "/copyright-permissions" },
  { label: "Partner with us", href: "/partner-with-us" },
  { label: "Corrections", href: "/corrections" },
  { label: "Staff Login", href: "/admin/login" },
] as const;

interface FooterProps {
  description?: string;
  socialLinks?: SocialLinks;
}

export function Footer({
  description = "FrontQuil is an independent editorial and participation platform published by ASCEND International Limited, covering work, business, skills, technology, and economy.",
  socialLinks = DEFAULT_SOCIAL_LINKS,
}: FooterProps) {
  const activeSocials = [
    { name: "Facebook", href: socialLinks.facebook },
    { name: "Instagram", href: socialLinks.instagram },
    { name: "LinkedIn", href: socialLinks.linkedin },
  ].filter((item): item is { name: string; href: string } => Boolean(item.href?.trim()));

  return (
    <footer className="border-t border-border bg-surface-soft">
      <PageContainer className="py-12">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5 space-y-3">
            <Link href="/" aria-label="FrontQuil home" className="inline-flex">
              <BrandLogo />
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-muted">{description}</p>
            {activeSocials.length > 0 ? (
              <div className="flex flex-wrap items-center gap-4 pt-2">
                {activeSocials.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-ink underline-offset-4 hover:text-brand-primary hover:underline"
                  >
                    {social.name}
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Participate
            </h2>
            <ul className="space-y-2.5">
              <li>
                <Link
                  href="/volunteers/apply"
                  className="text-sm font-semibold text-brand-primary underline-offset-4 hover:text-brand-deep hover:underline"
                >
                  Join as a Volunteer
                </Link>
              </li>
              <li>
                <Link
                  href="/contributors/apply"
                  className="text-sm font-semibold text-brand-primary underline-offset-4 hover:text-brand-deep hover:underline"
                >
                  Join as a Contributor
                </Link>
              </li>
              <li>
                <Link
                  href="/volunteers"
                  className="text-sm text-ink underline-offset-4 hover:text-brand-primary hover:underline"
                >
                  3-Month Volunteer Program
                </Link>
              </li>
              <li>
                <Link
                  href="/contributors"
                  className="text-sm text-ink underline-offset-4 hover:text-brand-primary hover:underline"
                >
                  Contributor Program
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Platform & Governance
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5">
              {UTILITY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-ink underline-offset-4 hover:text-brand-primary hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 FrontQuil · ASCEND International Limited. All rights reserved.</p>
          <p>Independent insights & first-hand stories.</p>
        </div>
      </PageContainer>
    </footer>
  );
}
