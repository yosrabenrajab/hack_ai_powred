from rest_framework import serializers
from .models import Course, Unit, Lesson
from assets.models import Asset


class LessonSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lesson
        fields = [
            "id",
            "title",
            "description",
            "lesson_type",
            "order",
            "content",
            "content_status",
        ]
        read_only_fields = ["content_status"]  # Status is managed by the backend


class UnitSerializer(serializers.ModelSerializer):
    lessons = LessonSerializer(many=True, read_only=True)

    class Meta:
        model = Unit
        fields = ["id", "title", "description", "order", "lessons"]


class CourseSerializer(serializers.ModelSerializer):
    units = UnitSerializer(many=True, read_only=True)
    # Use PrimaryKeyRelatedField for writing, which is more efficient.
    assets = serializers.PrimaryKeyRelatedField(
        queryset=Asset.objects.all(), many=True, required=False
    )
    owner_username = serializers.CharField(source="owner.username", read_only=True)
    # status = serializers.CharField(source='status', read_only=True)

    class Meta:
        model = Course
        fields = [
            "id",
            "title",
            "description",
            "objectives",
            "owner",
            "owner_username",
            "target_audience",
            "learner_context",
            "restrictions",
            "difficulty",
            "user_notes",
            "language",
            "assets",
            "units",
            "status",
            "created_at",
            "updated_at",
        ]
        # Make owner field read-only as it will be set automatically.
        read_only_fields = ["owner"]

    def create(self, validated_data):
        # We need to handle the many-to-many relationship for assets manually.
        assets_data = validated_data.pop("assets", [])
        course = Course.objects.create(**validated_data)
        if assets_data:
            course.assets.set(assets_data)
        return course
