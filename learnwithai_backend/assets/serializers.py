import os
from rest_framework import serializers
from .models import Asset

class AssetSerializer(serializers.ModelSerializer):
    owner_username = serializers.CharField(source='owner.username', read_only=True)
    file_url = serializers.FileField(source='file', read_only=True) # Expose file URL

    class Meta:
        model = Asset
        fields = ['id', 'owner', 'owner_username', 'file', 'file_url', 'name', 'file_type', 'file_size', 'uploaded_at']
        read_only_fields = ['owner', 'owner_username', 'file_type', 'file_size', 'uploaded_at', 'file_url']
        # 'file' is write-only for uploads
        extra_kwargs = {
            'file': {'write_only': True, 'required': True},
            'name': {'required': False, 'allow_blank': True},
        }
        
    def validate_file(self, value):
        max_size = 10 * 1024 * 1024
        if value.size > max_size:
            raise serializers.ValidationError(f"File size cannot exceed {max_size / 1024 / 1024} MB.")

        allowed_extensions = ['.pdf', '.txt', '.md', '.png', '.jpg', '.jpeg', '.webp']
        ext = os.path.splitext(value.name)[1].lower()
        if ext not in allowed_extensions:
            raise serializers.ValidationError(f"File type not allowed. Allowed types are: {', '.join(allowed_extensions)}")
            
        return value
    def create(self, validated_data):
        user = self.context['request'].user
        file_obj = validated_data['file']
        
        # Determine the name: use provided 'name' from form, otherwise use original filename
        custom_name = validated_data.get('name', '').strip()
        final_name = custom_name or os.path.basename(file_obj.name)
        
        # Create the asset instance with the correct name
        asset = Asset.objects.create(owner=user, file=file_obj, name=final_name)
        
        # Update file_size
        asset.file_size = file_obj.size
        asset.save()
        
        return asset