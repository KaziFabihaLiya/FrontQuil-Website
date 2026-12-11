import React from "react";
import { ArrowRight, Award, BookOpen, Users } from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";
import { PageContainer } from "@/components/ui/PageContainer";
import { FeaturedLead } from "@/components/editorial/FeaturedLead";
import { SectionHeader } from "@/components/editorial/SectionHeader";
import { ArticleCard } from "@/components/editorial/ArticleCard";
import { AuthorBlock } from "@/components/editorial/AuthorBlock";
import { EmptyState } from "@/components/editorial/EmptyState";
import { Button } from "@/components/ui/Button";
import { VolunteerTeamsShowcase } from "@/components/programs/VolunteerTeamsShowcase";
import { ContributorActivitiesPanel } from "@/components/programs/ContributorActivitiesPanel";
import { getHomepageData, getPublicSettings } from "@/lib/api";

export default async function HomePage() {
  const [homepage, settings] = await Promise.all([
    getHomepageData(),
    getPublicSettings(),
  ]);

  return (
    <SiteShell
      footerDescription={settings?.description}
      socialLinks={settings?.socialLinks}
    >
      <PageContainer className="space-y-16 py-8 sm:py-12">
        {/* 1. Featured editorial update */}
        <FeaturedLead item={homepage.lead} />

        {/* 2. Featured Articles */}
        <section aria-labelledby="featured-articles-heading" className="space-y-6">
          <SectionHeader
            title="Featured Articles"
            subtitle="Independent reporting and analysis on work, business, skills, technology, and policy."
            actionLabel="See all Insights"
            actionHref="/insights"
          />
          {homepage.featuredArticles.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {homepage.featuredArticles.map((article) => (
                <ArticleCard key={article.id} item={article} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Editorial articles are being prepared"
              description="Once editors publish Insights in the CMS, featured reporting will appear here automatically."
              actionLabel="Explore Insights"
              actionHref="/insights"
            />
          )}
        </section>

        {/* 3. Stories */}
        <section aria-labelledby="stories-heading" className="space-y-6">
          <SectionHeader
            title="Stories"
            subtitle="First-hand Personal Stories and Organisation Journeys."
            actionLabel="See all Stories"
            actionHref="/stories"
          />
          {homepage.stories.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {homepage.stories.map((story) => (
                <ArticleCard key={story.id} item={story} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="First-hand stories coming soon"
              description="Read career journeys and organisational lessons, or register as a Contributor to share your experience."
              actionLabel="Browse Stories"
              actionHref="/stories"
            />
          )}
        </section>

        {/* 4. Volunteers & Community Section (Interactive 7-Team Showcase) */}
        <section aria-labelledby="volunteers-heading" className="space-y-6">
          <SectionHeader
            title="Volunteer Teams — 3-Month Program"
            subtitle="A free, 12-week online learning and teamwork program for students across seven specialised teams."
            actionLabel="Explore Volunteer Program"
            actionHref="/volunteers"
          />

          <VolunteerTeamsShowcase />

          {homepage.volunteers.length > 0 ? (
            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                Active Volunteers
              </h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {homepage.volunteers.map((vol) => (
                  <AuthorBlock key={vol.id} author={vol} />
                ))}
              </div>
            </div>
          ) : null}
        </section>

        {/* 5. Contributors & Professionals Section (Interactive Activities) */}
        <section aria-labelledby="contributors-heading" className="space-y-6">
          <SectionHeader
            title="Contributors & Industry Mentors"
            subtitle="Professionals, educators, entrepreneurs, and experts sharing practical knowledge with students."
            actionLabel="Explore Contributor Program"
            actionHref="/contributors"
          />

          <ContributorActivitiesPanel />

          {homepage.contributors.length > 0 ? (
            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                Featured Contributors
              </h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {homepage.contributors.map((con) => (
                  <AuthorBlock key={con.id} author={con} workHref="/insights" />
                ))}
              </div>
            </div>
          ) : null}
        </section>

        {/* 6. Distinctive Participation Section — Two Separate Paths */}
        <section
          id="join"
          aria-label="Join FrontQuil"
          className="rounded-2xl border border-border bg-surface-soft p-6 sm:p-10"
        >
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-primary">
              Get Involved
            </span>
            <h2 className="font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Two ways to participate in FrontQuil
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              Choose the pathway that fits your stage—whether you are a student
              seeking hands-on teamwork and skill sessions, or an experienced
              professional ready to guide students.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {/* Path A: Volunteer */}
            <div className="flex flex-col justify-between rounded-xl border border-border bg-surface p-6 sm:p-7">
              <div className="space-y-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#EBF2FE] text-brand-primary">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-serif text-xl font-bold text-ink">
                  Become a Volunteer
                </h3>
                <p className="text-sm leading-relaxed text-muted">
                  For school, college, and university students. Join a 3-month
                  (12-week) free, unpaid online program across 7 teams with weekly
                  60–90 minute skill-development sessions.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3 pt-4 border-t border-border">
                <Button href="/volunteers/apply" variant="primary">
                  Apply to the 3-Month Program
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button href="/volunteers" variant="ghost" size="sm">
                  Program details
                </Button>
              </div>
            </div>

            {/* Path B: Contributor */}
            <div className="flex flex-col justify-between rounded-xl border border-[#C5DBFC] bg-[#F7FAFF] p-6 sm:p-7">
              <div className="space-y-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-primary text-white">
                  <Award className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-serif text-xl font-bold text-ink">
                  Become a Contributor
                </h3>
                <p className="text-sm leading-relaxed text-muted">
                  For professionals, educators, entrepreneurs, researchers, and
                  skilled individuals. Share knowledge voluntarily through talks,
                  mentorship, CV guidance, and insights.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3 pt-4 border-t border-[#D9E6FC]">
                <Button href="/contributors/apply" variant="primary">
                  Register as a Contributor
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button href="/contributors" variant="ghost" size="sm">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  Program details
                </Button>
              </div>
            </div>
          </div>
        </section>
      </PageContainer>
    </SiteShell>
  );
}
