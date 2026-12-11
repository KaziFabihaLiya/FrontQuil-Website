import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Staff Workspace",
    template: "%s | FrontQuil Admin",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
