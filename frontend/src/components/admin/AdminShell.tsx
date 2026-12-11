"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Briefcase,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { adminApi, type StaffRole, type StaffUser } from "@/lib/adminApi";

interface NavItem {
  label: string;
  href: string;
  roles: StaffRole[];
  group: "Overview" | "Editorial" | "Recruitment" | "Operations";
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_LINKS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/admin",
    roles: ["administrator", "editor", "volunteer_coordinator", "project_manager"],
    group: "Overview",
    icon: LayoutDashboard,
  },
  {
    label: "Insights (Articles)",
    href: "/admin/articles",
    roles: ["administrator", "editor", "project_manager"],
    group: "Editorial",
    icon: FileText,
  },
  {
    label: "Stories",
    href: "/admin/stories",
    roles: ["administrator", "editor", "project_manager"],
    group: "Editorial",
    icon: BookOpen,
  },
  {
    label: "People & Consent",
    href: "/admin/people",
    roles: ["administrator", "editor"],
    group: "Editorial",
    icon: UserCheck,
  },
  {
    label: "Volunteer Queue",
    href: "/admin/volunteers",
    roles: ["administrator", "volunteer_coordinator", "project_manager"],
    group: "Recruitment",
    icon: Users,
  },
  {
    label: "Contributor Queue",
    href: "/admin/contributors",
    roles: ["administrator", "editor"],
    group: "Recruitment",
    icon: Users,
  },
  {
    label: "Partner Enquiries",
    href: "/admin/partners",
    roles: ["administrator", "project_manager"],
    group: "Operations",
    icon: Briefcase,
  },
  {
    label: "Site Settings & Logs",
    href: "/admin/settings",
    roles: ["administrator"],
    group: "Operations",
    icon: Settings,
  },
];

const ROLE_LABELS: Record<StaffRole, string> = {
  administrator: "Administrator",
  editor: "Editor",
  volunteer_coordinator: "Volunteer Coordinator",
  project_manager: "Project Manager",
};

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<StaffUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function verify() {
      const res = await adminApi.me();
      if (!active) return;
      if (!res.ok || !res.data) {
        router.replace("/admin/login");
        return;
      }
      setUser(res.data);
      setChecking(false);
    }
    verify();
    return () => {
      active = false;
    };
  }, [router]);

  async function handleLogout() {
    await adminApi.logout();
    router.replace("/admin/login");
  }

  if (checking || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-soft text-sm text-muted">
        Verifying staff session...
      </div>
    );
  }

  const visibleLinks = NAV_LINKS.filter((l) => l.roles.includes(user.role));
  const groups = ["Overview", "Editorial", "Recruitment", "Operations"] as const;

  const renderNav = (onClickItem?: () => void) => (
    <div className="space-y-5">
      {groups.map((grp) => {
        const items = visibleLinks.filter((l) => l.group === grp);
        if (items.length === 0) return null;
        return (
          <div key={grp} className="space-y-1">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-muted">
              {grp}
            </p>
            {items.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClickItem}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                    active
                      ? "bg-[#EBF2FE] text-brand-deep"
                      : "text-ink hover:bg-surface-soft"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? "text-brand-primary" : "text-muted"
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen bg-surface-soft text-ink">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((p) => !p)}
              aria-label="Toggle admin menu"
              className="inline-flex rounded-md border border-border p-1.5 text-ink hover:bg-surface-soft lg:hidden"
            >
              {mobileNavOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
            <Link href="/admin" className="inline-flex items-center">
              <BrandLogo size="sm" />
            </Link>
            <Badge variant="brand" className="hidden sm:inline-flex">
              Staff Workspace
            </Badge>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold text-ink">{user.username}</p>
              <p className="text-[11px] text-muted">
                {ROLE_LABELS[user.role] ?? user.role}
              </p>
            </div>
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-surface-soft"
            >
              <span>Public site</span>
              <ExternalLink className="h-3 w-3 text-muted" />
            </Link>
            <Button type="button" variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </div>

        {mobileNavOpen ? (
          <div className="border-t border-border bg-surface p-4 lg:hidden">
            {renderNav(() => setMobileNavOpen(false))}
          </div>
        ) : null}
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:px-8">
        <aside className="hidden lg:col-span-3 lg:block">
          <nav
            aria-label="Admin navigation"
            className="sticky top-22 rounded-xl border border-border bg-surface p-4"
          >
            {renderNav()}
          </nav>
        </aside>

        <main className="lg:col-span-9">{children}</main>
      </div>
    </div>
  );
}
