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
from submissions.models import (
    ContributorProgramApplication,
    ContributorProgramStatus,
    ContributorProgramStatusHistory,
)
from volunteers.models import (
    ProgramApplicationStatus,
    ProgramBatch,
    VolunteerProgramApplication,
    VolunteerProgramStatusHistory,
    VolunteerRole,
    VolunteerSessionAttendance,
)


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
        batch, _ = ProgramBatch.objects.get_or_create(
            name="Cohort 1 — 2026 (Dev Seed)",
            defaults={"is_active": True},
        )

        # Demo Volunteer Program Applications (3-Month Program Queue)
        vol_demos = [
            {
                "reference_number": "FQ-VPR-DEMO01",
                "status": ProgramApplicationStatus.NEW,
                "full_name": "Nadia Islam (Demo)",
                "email": "nadia-demo@example.invalid",
                "whatsapp_number": "+8801711000001",
                "current_location": "Dhaka",
                "age": 17,
                "gender": "Female",
                "educational_level": "College",
                "institution_name": "Viqarunnisa Noon College",
                "department_class_year": "HSC 2nd Year",
                "current_study_status": "Enrolled full-time",
                "preferred_team": "Content Research Team",
                "previous_experience": "Currently Learning",
                "current_skills": "Reading comprehension, note-taking, basic Canva",
                "skills_to_develop": "Fact-checking, structured research, teamwork",
                "motivation": "I want to build practical research habits and collaborate with peers.",
                "weekly_hours": "4–5 hours",
                "comfortable_online_teamwork": "Yes",
                "willing_weekly_sessions": "Yes",
                "expected_learnings": "Editorial research and professional communication",
                "decl_unpaid": True,
                "decl_guidelines": True,
                "decl_three_months": True,
                "decl_active_participation": True,
                "under_18_guardian_confirmed": True,
                "requires_guardian_followup": True,
            },
            {
                "reference_number": "FQ-VPR-DEMO02",
                "status": ProgramApplicationStatus.SHORTLISTED,
                "full_name": "Sabbir Ahmed (Demo)",
                "email": "sabbir-demo@example.invalid",
                "whatsapp_number": "+8801811000002",
                "current_location": "Chattogram",
                "age": 21,
                "gender": "Male",
                "educational_level": "University",
                "institution_name": "University of Chittagong",
                "department_class_year": "BBA 3rd Year",
                "current_study_status": "Undergraduate student",
                "preferred_team": "Graphics Design Team",
                "previous_experience": "Yes",
                "current_skills": "Figma, Canva, Adobe Illustrator, social media banners",
                "skills_to_develop": "Brand consistency and leadership",
                "motivation": "Looking to apply visual design skills to an editorial platform.",
                "weekly_hours": "6–8 hours",
                "comfortable_online_teamwork": "Yes",
                "willing_weekly_sessions": "Yes",
                "expected_learnings": "Design systems and team collaboration",
                "portfolio_url": "https://frontquil.com",
                "decl_unpaid": True,
                "decl_guidelines": True,
                "decl_three_months": True,
                "decl_active_participation": True,
                "under_18_guardian_confirmed": False,
                "requires_guardian_followup": False,
            },
            {
                "reference_number": "FQ-VPR-DEMO03",
                "status": ProgramApplicationStatus.ACCEPTED,
                "full_name": "Maliha Chowdhury (Demo)",
                "email": "maliha-demo@example.invalid",
                "whatsapp_number": "+8801911000003",
                "current_location": "Sylhet",
                "age": 20,
                "gender": "Prefer not to say",
                "educational_level": "University",
                "institution_name": "SUST",
                "department_class_year": "CSE 2nd Year",
                "current_study_status": "Undergraduate student",
                "preferred_team": "Video and Creative Media Team",
                "previous_experience": "Currently Learning",
                "current_skills": "Short-form video editing, CapCut, scripting",
                "skills_to_develop": "Educational storytelling and public speaking",
                "motivation": "Excited to produce educational reels and learn from mentors.",
                "weekly_hours": "4–5 hours",
                "comfortable_online_teamwork": "Yes",
                "willing_weekly_sessions": "Yes",
                "expected_learnings": "Creative media production and time management",
                "decl_unpaid": True,
                "decl_guidelines": True,
                "decl_three_months": True,
                "decl_active_participation": True,
                "under_18_guardian_confirmed": False,
                "requires_guardian_followup": False,
                "orientation_completed": True,
            },
        ]

        for v_data in vol_demos:
            v_app, v_created = VolunteerProgramApplication.objects.update_or_create(
                reference_number=v_data["reference_number"],
                defaults={**v_data, "batch": batch},
            )
            if v_created:
                VolunteerProgramStatusHistory.objects.create(
                    application=v_app,
                    from_status="",
                    to_status=v_app.status,
                    reason="Demo seed record",
                )
                VolunteerSessionAttendance.objects.bulk_create(
                    [
                        VolunteerSessionAttendance(
                            application=v_app,
                            session_number=n,
                            attended=(v_app.status == ProgramApplicationStatus.ACCEPTED and n <= 3),
                        )
                        for n in range(1, 13)
                    ]
                )

        # Demo Contributor Program Registrations (Contributor Queue)
        contrib_demos = [
            {
                "reference_number": "FQ-CPR-DEMO01",
                "status": ContributorProgramStatus.NEW,
                "full_name": "Dr. Farhana Kabir (Demo)",
                "email": "farhana-demo@example.invalid",
                "contact_number": "+8801722000001",
                "current_location": "Dhaka",
                "age": 38,
                "professional_position": "Associate Professor & Researcher",
                "organization_name": "Dhaka Institute of Economics",
                "educational_background": "PhD in Development Economics",
                "years_of_experience": 12,
                "linkedin_url": "https://www.linkedin.com/company/taskatm24/",
                "portfolio_url": "https://frontquil.com",
                "expertise_areas": ["Education and Research", "Career Development"],
                "experience_summary": "12 years teaching economics, mentoring thesis students, and publishing policy briefs.",
                "contribution_preferences": ["Online Knowledge-Sharing Sessions", "Student Mentorship"],
                "availability_frequency": "Once a month",
                "preferred_session_format": "Online",
                "mentoring_interest": "Yes",
                "why_contribute": "To help university students connect academic concepts to real career paths.",
                "knowledge_to_share": "Research methods, policy analysis, and scholarship preparation.",
                "decl_voluntary_unpaid": True,
                "contributor_category": "Educational Contributors",
            },
            {
                "reference_number": "FQ-CPR-DEMO02",
                "status": ContributorProgramStatus.ACCEPTED,
                "full_name": "Tanvir Hossain (Demo)",
                "email": "tanvir-demo@example.invalid",
                "contact_number": "+8801822000002",
                "current_location": "Dhaka",
                "age": 33,
                "professional_position": "Principal Product Engineer",
                "organization_name": "CloudScale Systems",
                "educational_background": "BSc in Computer Science & Engineering",
                "years_of_experience": 9,
                "linkedin_url": "https://www.linkedin.com/company/taskatm24/",
                "portfolio_url": "https://frontquil.com",
                "expertise_areas": ["Information Technology", "Business and Entrepreneurship"],
                "experience_summary": "9 years building SaaS platforms and interviewing early-career engineers.",
                "contribution_preferences": ["CV and Interview Guidance", "Industry Insights"],
                "availability_frequency": "Twice a month",
                "preferred_session_format": "Both",
                "mentoring_interest": "Maybe",
                "why_contribute": "Students often lack practical feedback on CVs and technical interviews.",
                "knowledge_to_share": "Software engineering portfolios, system design basics, and interview prep.",
                "decl_voluntary_unpaid": True,
                "contributor_category": "Industry Experts",
            },
        ]

        for c_data in contrib_demos:
            c_app, c_created = ContributorProgramApplication.objects.update_or_create(
                reference_number=c_data["reference_number"],
                defaults=c_data,
            )
            if c_created:
                ContributorProgramStatusHistory.objects.create(
                    application=c_app,
                    from_status="",
                    to_status=c_app.status,
                    reason="Demo seed record",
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
