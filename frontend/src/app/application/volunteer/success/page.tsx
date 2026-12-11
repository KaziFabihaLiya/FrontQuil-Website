import React from "react";
import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageContainer } from "@/components/ui/PageContainer";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { getPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "Volunteer Application Received",
  robots: { index: false, follow: false },
};

export default async function VolunteerSuccessPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const ref = typeof sp.ref === "string" ? sp.ref : "";
  const emailStatus = typeof sp.emailStatus === "string" ? sp.emailStatus : "sent";
  const under18 = sp.under18 === "1";
  const settings = await getPublicSettings();

  return (
    <SiteShell
      footerDescription={settings?.description}
      socialLinks={settings?.socialLinks}
    >
      <PageContainer className="py-12 sm:py-16">
        <div className="mx-auto max-w-2xl space-y-6 rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-6 sm:p-10">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-6 w-6 text-[#15803D]" aria-hidden="true" />
            <Badge variant="success">New — Awaiting Review</Badge>
          </div>

          <h1 className="font-serif text-3xl font-bold text-ink">
            Volunteer Application Received
          </h1>

          <p className="text-sm leading-relaxed text-ink">
            Your application to the{" "}
            <strong>FrontQuil Volunteer Recruitment – Three-Month Program</strong>{" "}
            has been saved. Please keep your reference number:
          </p>

          {ref ? (
            <p className="inline-block rounded-lg border border-border bg-white px-5 py-3 font-mono text-lg font-bold text-ink">
              {ref}
            </p>
          ) : null}

          <div className="space-y-2 text-sm text-muted">
            <p>
              <strong className="text-ink">Next steps:</strong> Our volunteer
              coordinators will screen your application and may invite shortlisted
              applicants for a short online interview before final selection and
              orientation.
            </p>
            {under18 ? (
              <p className="rounded-md border border-[#FED7AA] bg-[#FFEDD5] p-3 text-xs text-[#9A3412]">
                <strong>Under-18 follow-up:</strong> Your application has been
                flagged for manual staff follow-up regarding parental/guardian
                consent prior to acceptance.
              </p>
            ) : null}
            {emailStatus === "failed" ? (
              <p className="rounded-md border border-[#FED7AA] bg-[#FFEDD5] p-3 text-xs text-[#9A3412]">
                Your application is safely stored, though the confirmation email
                could not be sent automatically. Our team has been flagged to retry —
                please do not resubmit.
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button href="/" variant="primary">
              Return to FrontQuil
            </Button>
            <Button href="/volunteers" variant="outline">
              Back to Volunteer Program
            </Button>
          </div>
        </div>
      </PageContainer>
    </SiteShell>
  );
}
