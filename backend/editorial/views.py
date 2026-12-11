import secrets
from django.utils import timezone
from django.utils.text import slugify
from rest_framework import serializers, status, viewsets
from rest_framework.decorators import action
from rest_framework.generics import ListAPIView, RetrieveAPIView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from accounts.permissions import IsEditorOrAdmin
from core.services import record_audit
from editorial.models import Article, ArticleSource, ArticleStatus, EditorialSection
from people.models import PersonProfile, PersonRoleType
from people.views import PublicPersonSerializer


class ArticleSourceSerializer(serializers.ModelSerializer):
    class Meta:
        model = ArticleSource
        fields = ("id", "label", "url")


class PublicArticleCardSerializer(serializers.ModelSerializer):
    author = serializers.SerializerMethodField()

    class Meta:
        model = Article
        fields = (
            "id",
            "slug",
            "section",
            "content_type",
            "topic",
            "journey_type",
            "geography",
            "language",
            "title",
            "summary",
            "image_url",
            "image_alt",
            "image_credit",
            "published_at",
            "read_time_minutes",
            "is_sponsored",
            "sponsor_label",
            "author",
        )

    def get_author(self, obj):
        if obj.author and obj.author.public_consent_granted and obj.author.consent_withdrawn_at is None:
            return PublicPersonSerializer(obj.author).data
        return None


class PublicArticleDetailSerializer(PublicArticleCardSerializer):
    sources = ArticleSourceSerializer(many=True, read_only=True)
    related_articles = serializers.SerializerMethodField()
    translations = serializers.SerializerMethodField()

    class Meta(PublicArticleCardSerializer.Meta):
        fields = PublicArticleCardSerializer.Meta.fields + (
            "body_html",
            "correction_note",
            "sources",
            "related_articles",
            "translations",
        )

    def get_related_articles(self, obj):
        qs = obj.related_articles.filter(status=ArticleStatus.PUBLISHED)[:3]
        return PublicArticleCardSerializer(qs, many=True).data

    def get_translations(self, obj):
        qs = obj.translations.filter(status=ArticleStatus.PUBLISHED)
        return [{"slug": t.slug, "section": t.section, "language": t.language, "title": t.title} for t in qs]


class AdminArticleSerializer(serializers.ModelSerializer):
    sources = ArticleSourceSerializer(many=True, required=False)
    slug = serializers.SlugField(required=False, allow_blank=True)

    class Meta:
        model = Article
        fields = "__all__"
        read_only_fields = ("id", "created_by", "created_at", "updated_at")

    def validate(self, attrs):
        if not attrs.get("slug") and not self.instance:
            base = slugify(attrs.get("title", ""))[:170] or "post"
            candidate = base
            if Article.objects.filter(slug=candidate).exists():
                candidate = f"{base}-{secrets.token_hex(2)}"
            attrs["slug"] = candidate
        return attrs


class HomepageView(APIView):
    permission_classes = (AllowAny,)

    def get(self, request):
        published = Article.objects.published().select_related("author")
        lead = published.filter(is_lead=True).first() or published.first()
        featured_qs = published.filter(section=EditorialSection.INSIGHTS, is_featured=True)
        if lead:
            featured_qs = featured_qs.exclude(pk=lead.pk)
        featured = featured_qs[:4]
        stories = published.filter(section=EditorialSection.STORIES)[:4]
        volunteers = PersonProfile.objects.public_consented().filter(role_type=PersonRoleType.VOLUNTEER)[:4]
        contributors = PersonProfile.objects.public_consented().filter(role_type=PersonRoleType.CONTRIBUTOR)[:4]

        return Response({
            "lead": PublicArticleCardSerializer(lead).data if lead else None,
            "featured_articles": PublicArticleCardSerializer(featured, many=True).data,
            "stories": PublicArticleCardSerializer(stories, many=True).data,
            "volunteers": PublicPersonSerializer(volunteers, many=True).data,
            "contributors": PublicPersonSerializer(contributors, many=True).data,
        })


class PublicArticleListView(ListAPIView):
    permission_classes = (AllowAny,)
    serializer_class = PublicArticleCardSerializer
    filterset_fields = ("section", "content_type", "topic", "journey_type", "geography", "language")
    search_fields = ("title", "summary")

    def get_queryset(self):
        return Article.objects.published().select_related("author").order_by("-published_at", "-created_at")


class PublicArticleDetailView(RetrieveAPIView):
    permission_classes = (AllowAny,)
    serializer_class = PublicArticleDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return Article.objects.published().select_related("author").prefetch_related("sources", "related_articles")


class AdminArticleViewSet(viewsets.ModelViewSet):
    queryset = Article.objects.all().select_related("author").order_by("-updated_at")
    serializer_class = AdminArticleSerializer
    permission_classes = (IsEditorOrAdmin,)
    filterset_fields = ("section", "status", "content_type", "topic", "journey_type", "geography", "language")
    search_fields = ("title", "slug", "summary")

    def perform_create(self, serializer):
        article = serializer.save(created_by=self.request.user)
        record_audit(
            actor=self.request.user,
            action="article.created",
            target_model="Article",
            target_id=str(article.id),
            summary=f"Created article '{article.title}'.",
        )

    @action(detail=True, methods=["post"])
    def transition(self, request, pk=None):
        article = self.get_object()
        new_status = request.data.get("status")
        if new_status not in ArticleStatus.values:
            return Response({"detail": "Invalid status."}, status=status.HTTP_400_BAD_REQUEST)
        old_status = article.status
        article.status = new_status
        if new_status == ArticleStatus.PUBLISHED and not article.published_at:
            article.published_at = timezone.now()
        article.save(update_fields=["status", "published_at", "updated_at"])
        record_audit(
            actor=request.user,
            action="article.status_changed",
            target_model="Article",
            target_id=str(article.id),
            summary=f"Changed '{article.title}' status from {old_status} to {new_status}.",
        )
        return Response(AdminArticleSerializer(article).data)
