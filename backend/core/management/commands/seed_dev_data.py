from datetime import timedelta
from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.utils import timezone
from accounts.models import StaffRole, User
from editorial.models import (
    Article,
    ArticleSource,
    ArticleStatus,
    ContentLanguage,
    EditorialSection,
    Geography,
    InsightTopic,
    InsightType,
    StoryJourneyType,
)
from people.models import PersonProfile, PersonRoleType
from volunteers.models import ProgramBatch, VolunteerRole


class Command(BaseCommand):
    help = "Seed clearly labelled development-only data with visuals for FrontQuil (never run in production)."

    def handle(self, *args, **options):
        if not settings.DEBUG:
            raise CommandError("seed_dev_data is strictly for local development (DEBUG=True).")

        for role, username in [
            (StaffRole.ADMINISTRATOR, "dev_admin"),
            (StaffRole.EDITOR, "dev_editor"),
            (StaffRole.VOLUNTEER_COORDINATOR, "dev_volcoord"),
            (StaffRole.PROJECT_MANAGER, "dev_pm"),
        ]:
            user, created = User.objects.get_or_create(
                username=username,
                defaults={"email": f"{username}@example.invalid", "role": role, "is_staff": True},
            )
            if created:
                user.set_password("DevPass!2026")
                user.save()

        now = timezone.now()

        # Consented Demo Contributors & Volunteers (with local /seed/ visuals)
        desk_author, _ = PersonProfile.objects.update_or_create(
            slug="dev-editorial-desk",
            defaults={
                "display_name": "FrontQuil Editorial Desk (Dev Seed)",
                "private_email": "desk-private@example.invalid",
                "bio": "Development seed contributor profile for local testing.",
                "avatar_url": "/seed/avatar-1.svg",
                "role_type": PersonRoleType.CONTRIBUTOR,
                "role_label": "Editorial Contributor",
                "public_consent_granted": True,
                "consent_timestamp": now,
                "consent_withdrawn_at": None,
            },
        )
        mentor_author, _ = PersonProfile.objects.update_or_create(
            slug="dev-mentor-rafiq",
            defaults={
                "display_name": "Rafiqul Hasan (Dev Seed)",
                "private_email": "rafiq-private@example.invalid",
                "bio": "Engineering Lead & Volunteer Mentor (Development Seed).",
                "avatar_url": "/seed/avatar-2.svg",
                "role_type": PersonRoleType.CONTRIBUTOR,
                "role_label": "Industry Contributor",
                "public_consent_granted": True,
                "consent_timestamp": now,
                "consent_withdrawn_at": None,
            },
        )
        PersonProfile.objects.update_or_create(
            slug="dev-vol-tasnim",
            defaults={
                "display_name": "Tasnim Akter (Dev Seed)",
                "private_email": "tasnim-private@example.invalid",
                "bio": "Content Research Team Volunteer (Development Seed).",
                "avatar_url": "/seed/avatar-1.svg",
                "role_type": PersonRoleType.VOLUNTEER,
                "role_label": "Content Research Team",
                "public_consent_granted": True,
                "consent_timestamp": now,
                "consent_withdrawn_at": None,
            },
        )
        PersonProfile.objects.update_or_create(
            slug="dev-vol-farhan",
            defaults={
                "display_name": "Farhan Chowdhury (Dev Seed)",
                "private_email": "farhan-private@example.invalid",
                "bio": "Graphics Design Team Volunteer (Development Seed).",
                "avatar_url": "/seed/avatar-2.svg",
                "role_type": PersonRoleType.VOLUNTEER,
                "role_label": "Graphics Design Team",
                "public_consent_granted": True,
                "consent_timestamp": now,
                "consent_withdrawn_at": None,
            },
        )

        # 1 Lead + 4 Featured Insights with Visuals
        lead, _ = Article.objects.update_or_create(
            slug="dev-seed-skills-economy-bangladesh",
            defaults={
                "section": EditorialSection.INSIGHTS,
                "content_type": InsightType.INSIGHT,
                "topic": InsightTopic.SKILLS_LEARNING,
                "geography": Geography.BANGLADESH,
                "language": ContentLanguage.ENGLISH,
                "title": "[DEV SEED] How practical skill pathways are reshaping early-career hiring",
                "summary": "Development seed analysis exploring portfolio-based hiring, internships, and structured mentorship for university graduates.",
                "body_html": (
                    "<p>This is development seed content for local testing only. Replace with approved FrontQuil reporting before launch.</p>"
                    "<h2>Why practical evidence matters</h2>"
                    "<p>Employers increasingly look for demonstrable project work alongside academic degrees, making structured volunteer and mentorship programs valuable bridges.</p>"
                ),
                "image_url": "/seed/lead-skills.svg",
                "image_alt": "Editorial chart illustrating skill pathways and career progression",
                "image_credit": "FrontQuil Dev Seed Illustration",
                "author": desk_author,
                "read_time_minutes": 4,
                "status": ArticleStatus.PUBLISHED,
                "published_at": now,
                "is_lead": True,
                "is_featured": True,
            },
        )
        ArticleSource.objects.get_or_create(
            article=lead,
            label="Sample Reference Source",
            defaults={"url": "https://frontquil.com"},
        )

        featured_items = [
            {
                "slug": "dev-seed-ai-workflows-students",
                "content_type": InsightType.TREND,
                "topic": InsightTopic.TECHNOLOGY_AI,
                "geography": Geography.GLOBAL,
                "language": ContentLanguage.ENGLISH,
                "title": "[DEV SEED] AI literacy for graduates: moving beyond prompt tricks",
                "summary": "Why critical thinking, verification, and domain fundamentals remain essential as AI tools enter entry-level workflows.",
                "image_url": "/seed/tech-ai.svg",
                "image_alt": "Abstract network diagram representing technology and AI systems",
                "author": mentor_author,
                "days_ago": 1,
                "is_sponsored": False,
                "sponsor_label": "",
            },
            {
                "slug": "dev-seed-youth-employment-policy",
                "content_type": InsightType.NEWS,
                "topic": InsightTopic.ECONOMY_POLICY,
                "geography": Geography.BANGLADESH,
                "language": ContentLanguage.ENGLISH,
                "title": "[DEV SEED] Regional skills initiatives expand remote-work readiness",
                "summary": "A look at how university career clubs and community hubs are bridging digital communication gaps outside major metros.",
                "image_url": "/seed/economy-policy.svg",
                "image_alt": "Editorial line graph illustrating regional economic policy growth",
                "author": desk_author,
                "days_ago": 2,
                "is_sponsored": False,
                "sponsor_label": "",
            },
            {
                "slug": "dev-seed-founder-resilience-dhaka",
                "content_type": InsightType.INSIGHT,
                "topic": InsightTopic.BUSINESS_ENTREPRENEURSHIP,
                "geography": Geography.BANGLADESH,
                "language": ContentLanguage.ENGLISH,
                "title": "[DEV SEED] Building lean service startups with university talent",
                "summary": "Lessons from early-stage founders on structured onboarding, feedback loops, and sustainable client delivery.",
                "image_url": "/seed/business-founders.svg",
                "image_alt": "Geometric editorial graphic representing founders and regional markets",
                "author": mentor_author,
                "days_ago": 3,
                "is_sponsored": True,
                "sponsor_label": "Sponsored (Dev Seed)",
            },
            {
                "slug": "dev-seed-career-portfolios-guide",
                "content_type": InsightType.INSIGHT,
                "topic": InsightTopic.WORK_CAREERS,
                "geography": Geography.GLOBAL,
                "language": ContentLanguage.ENGLISH,
                "title": "[DEV SEED] Structuring a clear CV and work portfolio for your first role",
                "summary": "Practical formatting and storytelling principles that help reviewers understand your real contributions.",
                "image_url": "/seed/lead-skills.svg",
                "image_alt": "Editorial graphic highlighting career portfolio structure",
                "author": desk_author,
                "days_ago": 4,
                "is_sponsored": False,
                "sponsor_label": "",
            },
        ]

        for item in featured_items:
            Article.objects.update_or_create(
                slug=item["slug"],
                defaults={
                    "section": EditorialSection.INSIGHTS,
                    "content_type": item["content_type"],
                    "topic": item["topic"],
                    "geography": item["geography"],
                    "language": item["language"],
                    "title": item["title"],
                    "summary": item["summary"],
                    "body_html": f"<p>{item['summary']}</p><p>Development seed body text for layout and filter testing.</p>",
                    "image_url": item["image_url"],
                    "image_alt": item["image_alt"],
                    "image_credit": "FrontQuil Dev Seed",
                    "author": item["author"],
                    "read_time_minutes": 5,
                    "status": ArticleStatus.PUBLISHED,
                    "published_at": now - timedelta(days=item["days_ago"]),
                    "is_lead": False,
                    "is_featured": True,
                    "is_sponsored": item["is_sponsored"],
                    "sponsor_label": item["sponsor_label"],
                },
            )

        # 3 Stories (Bangla + English, Personal Story + Organisation Journey)
        Article.objects.update_or_create(
            slug="dev-seed-bangla-story",
            defaults={
                "section": EditorialSection.STORIES,
                "journey_type": StoryJourneyType.PERSONAL,
                "geography": Geography.BANGLADESH,
                "language": ContentLanguage.BANGLA,
                "title": "[ডেভ সিড] প্রথম কর্মজীবনের অভিজ্ঞতা ও শেখার গল্প",
                "summary": "বাংলা ফন্ট ও লেআউট যাচাইয়ের জন্য ডেভেলপমেন্ট সিড স্টোরি।",
                "body_html": "<p>এটি শুধুমাত্র ডেভেলপমেন্ট পরীক্ষার জন্য ব্যবহৃত একটি নমুনা লেখা।</p>",
                "image_url": "/seed/story-journey.svg",
                "image_alt": "Illustration representing a personal career story",
                "image_credit": "FrontQuil Dev Seed",
                "author": desk_author,
                "read_time_minutes": 3,
                "status": ArticleStatus.PUBLISHED,
                "published_at": now - timedelta(days=1),
            },
        )
        Article.objects.update_or_create(
            slug="dev-seed-org-journey-campus",
            defaults={
                "section": EditorialSection.STORIES,
                "journey_type": StoryJourneyType.ORGANISATION,
                "geography": Geography.BANGLADESH,
                "language": ContentLanguage.ENGLISH,
                "title": "[DEV SEED] How a student-led research circle grew into a national peer network",
                "summary": "An organisation journey sharing what worked—and what failed—when coordinating remote student volunteers.",
                "body_html": "<p>Development seed organisation journey for testing Stories filters and cards.</p>",
                "image_url": "/seed/business-founders.svg",
                "image_alt": "Illustration representing an organisation journey",
                "image_credit": "FrontQuil Dev Seed",
                "author": mentor_author,
                "read_time_minutes": 4,
                "status": ArticleStatus.PUBLISHED,
                "published_at": now - timedelta(days=2),
            },
        )
        Article.objects.update_or_create(
            slug="dev-seed-personal-career-switch",
            defaults={
                "section": EditorialSection.STORIES,
                "journey_type": StoryJourneyType.PERSONAL,
                "geography": Geography.GLOBAL,
                "language": ContentLanguage.ENGLISH,
                "title": "[DEV SEED] Transitioning from campus journalism to product research",
                "summary": "How interviewing practitioners and verifying sources built transferable research habits.",
                "body_html": "<p>Development seed personal story for testing Stories listing.</p>",
                "image_url": "/seed/story-journey.svg",
                "image_alt": "Illustration representing a personal career transition",
                "image_credit": "FrontQuil Dev Seed",
                "author": desk_author,
                "read_time_minutes": 4,
                "status": ArticleStatus.PUBLISHED,
                "published_at": now - timedelta(days=3),
            },
        )

        # Volunteer Roles + Cohort Batch
        ProgramBatch.objects.get_or_create(
            name="Cohort 1 — 2026 (Dev Seed)",
            defaults={"is_active": True},
        )

        VolunteerRole.objects.update_or_create(
            slug="dev-seed-research-volunteer",
            defaults={
                "title": "[DEV SEED] Editorial Research Volunteer",
                "short_description": "Support fact-checking and source verification for upcoming Insights.",
                "duties": "Verify public sources, summarise policy briefs, and maintain citation notes.",
                "expected_output": "1–2 verified research briefs per month.",
                "required_skills": "Strong reading comprehension in English or Bangla; attention to detail.",
                "hours_per_week": "3–5 hours/week",
                "duration": "3 months",
                "work_mode": "Remote",
                "payment_status": "Unpaid / Voluntary",
                "is_open": True,
            },
        )

        self.stdout.write(self.style.SUCCESS("Expanded development seed data with visuals ready."))
