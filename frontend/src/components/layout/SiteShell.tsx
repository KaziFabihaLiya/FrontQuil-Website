import React from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import type { SocialLinks } from "@/types/editorial";

interface SiteShellProps {
  children: React.ReactNode;
  footerDescription?: string;
  socialLinks?: SocialLinks;
}

export function SiteShell({
  children,
  footerDescription,
  socialLinks,
}: SiteShellProps) {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer description={footerDescription} socialLinks={socialLinks} />
    </>
  );
}
