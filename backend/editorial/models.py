import uuid
import nh3
from django.conf import settings
from django.db import models
from people.models import PersonProfile


class EditorialSection(models.TextChoices):
    INSIGHTS = "insights", "Insights"
    STORIES = "stories", "Stories"


class InsightType(models.TextChoices):
    NEWS = "News", "News"
    TREND = "Trend", "Trend"
    INSIGHT = "Insight", "Insight"


class InsightTopic(models.TextChoices):
    WORK_CAREERS = "Work & Careers", "Work & Careers"
    BUSINESS_ENTREPRENEURSHIP = "Business & Entrepreneurship", "Business & Entrepreneurship"
    SKILLS_LEARNING = "Skills & Learning", "Skills & Learning"
    TECHNOLOGY_AI = "Technology & AI", "Technology & AI"
    ECONOMY_POLICY = "Economy & Policy", "Economy & Policy"


class StoryJourneyType(models.TextChoices):
    PERSONAL = "Personal Story", "Personal Story"
    ORGANISATION = "Organisation Journey", "Organisation Journey"


class Geography(models.TextChoices):
    BANGLADESH = "Bangladesh", "Bangladesh"
    GLOBAL = "Global", "Global"


class ContentLanguage(models.TextChoices):
    ENGLISH = "en", "English"
    BANGLA = "bn", "Bangla"


class ArticleStatus(models.TextChoices):
    DRAFT = "draft", "Draft"
    IN_REVIEW = "in_review", "In Review"
    APPROVED = "approved", "Approved / Scheduled"
    PUBLISHED = "published", "Published"
    WITHDRAWN = "withdrawn", "Withdrawn"


ALLOWED_HTML_TAGS = {
    "p", "br", "strong", "em", "u", "s", "blockquote", "ul", "ol", "li",
    "h2", "h3", "h4", "a", "code", "pre", "hr",
}


class ArticleQuerySet(models.QuerySet):
    def published(self):
        return self.filter(status=ArticleStatus.PUBLISHED)


class Article(models.Model):
    """Single permanent editorial record for both Insights and Stories."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    slug = models.SlugField(max_length=200, unique=True)
    section = models.CharField(max_length=16, choices=EditorialSection.choices, db_index=True)

    # Insights classification
    content_type = models.CharField(max_length=24, choices=InsightType.choices, blank=True, default="", db_index=True)
    topic = models.CharField(max_length=64, choices=InsightTopic.choices, blank=True, default="", db_index=True)

    # Stories classification
    journey_type = models.CharField(max_length=32, choices=StoryJourneyType.choices, blank=True, default="", db_index=True)

    geography = models.CharField(max_length=24, choices=Geography.choices, default=Geography.BANGLADESH, db_index=True)
    language = models.CharField(max_length=8, choices=ContentLanguage.choices, default=ContentLanguage.ENGLISH, db_index=True)

    title = models.CharField(max_length=255)
    summary = models.TextField()
    body_html = models.TextField()

    image_url = models.CharField(max_length=500, blank=True, default="")
    image_alt = models.CharField(max_length=255, blank=True, default="")
    image_credit = models.CharField(max_length=255, blank=True, default="")

    author = models.ForeignKey(
        PersonProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="articles",
    )
    read_time_minutes = models.PositiveSmallIntegerField(null=True, blank=True)

    # Workflow & curation
    status = models.CharField(max_length=20, choices=ArticleStatus.choices, default=ArticleStatus.DRAFT, db_index=True)
    published_at = models.DateTimeField(null=True, blank=True, db_index=True)
    is_lead = models.BooleanField(default=False, db_index=True)
    is_featured = models.BooleanField(default=False, db_index=True)

    # Commercial disclosure
    is_sponsored = models.BooleanField(default=False, db_index=True)
    sponsor_label = models.CharField(max_length=64, blank=True, default="")

    # Private staff-only governance fields (never exposed publicly)
    rights_evidence = models.TextField(blank=True, default="")
    correction_note = models.TextField(blank=True, default="")
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_articles",
    )

    related_articles = models.ManyToManyField("self", symmetrical=False, blank=True)
    translation_of = models.ForeignKey(
        "self",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="translations",
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = ArticleQuerySet.as_manager()

    class Meta:
        ordering = ["-published_at", "-created_at"]

    def save(self, *args, **kwargs):
        if self.body_html:
            self.body_html = nh3.clean(self.body_html, tags=ALLOWED_HTML_TAGS)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.title


class ArticleSource(models.Model):
    article = models.ForeignKey(Article, on_delete=models.CASCADE, related_name="sources")
    label = models.CharField(max_length=200)
    url = models.URLField()

    def __str__(self) -> str:
        return self.label
