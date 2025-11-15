from rest_framework import serializers
from .models import Profile

class ProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Profile
        fields = [
            'username', 'bio', 'avatar', 'cover_image', 
            'experience_levels', 'learning_preferences', 'updated_at'
        ]
        read_only_fields = ['username', 'updated_at']