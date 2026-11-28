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
from volunteers.models import VolunteerRole


class Command(BaseCommand):
    help = "Seed clearly labelled development-only data for FrontQuil (never run in production)."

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

        author, _ = PersonProfile.objects.get_or_create(
            slug="dev-editorial-desk",
            defaults={
                "display_name": "FrontQuil Editorial Desk (Dev Seed)",
                "private_email": "desk-private@example.invalid",
                "bio": "Development seed profile for local testing only.",
                "role_type": PersonRoleType.CONTRIBUTOR,
                "role_label": "Editorial Contributor",
                "public_consent_granted": True,
                "consent_timestamp": timezone.now(),
            },
        )

        lead, _ = Article.objects.get_or_create(
            slug="dev-seed-skills-economy-bangladesh",
            defaults={
                "section": EditorialSection.INSIGHTS,
                "content_type": InsightType.INSIGHT,
                "topic": InsightTopic.SKILLS_LEARNING,
                "geography": Geography.BANGLADESH,
                "language": ContentLanguage.ENGLISH,
                "title": "[DEV SEED] How practical skill pathways are reshaping early-career hiring",
                "summary": "Development seed article for testing homepage lead curation and filters.",
                "body_html": "<p>This is development seed content for local testing only. Replace with approved FrontQuil reporting before launch.</p>",
                "author": author,
                "read_time_minutes": 4,
                "status": ArticleStatus.PUBLISHED,
                "published_at": timezone.now(),
                "is_lead": True,
                "is_featured": True,
            },
        )
        ArticleSource.objects.get_or_create(
            article=lead,
            label="Sample Reference Source",
            defaults={"url": "https://frontquil.com"},
        )

        Article.objects.get_or_create(
            slug="dev-seed-bangla-story",
            defaults={
                "section": EditorialSection.STORIES,
                "journey_type": StoryJourneyType.PERSONAL,
                "geography": Geography.BANGLADESH,
                "language": ContentLanguage.BANGLA,
                "title": "[ডেভ সিড] প্রথম কর্মজীবনের অভিজ্ঞতা ও শেখার গল্প",
                "summary": "বাংলা ফন্ট ও লেআউট যাচাইয়ের জন্য ডেভেলপমেন্ট সিড স্টোরি।",
                "body_html": "<p>এটি শুধুমাত্র ডেভেলপমেন্ট পরীক্ষার জন্য ব্যবহৃত একটি নমুনা লেখা।</p>",
                "author": author,
                "read_time_minutes": 3,
                "status": ArticleStatus.PUBLISHED,
                "published_at": timezone.now(),
            },
        )

        VolunteerRole.objects.get_or_create(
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

        self.stdout.write(self.style.SUCCESS("Development seed data ready."))
