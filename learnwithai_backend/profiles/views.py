from rest_framework import generics, permissions, status
from rest_framework.response import Response
from .models import Profile
from .serializers import ProfileSerializer

class ProfileDetailView(generics.RetrieveUpdateAPIView):
    """
    Retrieve or update the profile of the currently authenticated user.
    """
    serializer_class = ProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        # Retrieve or create the profile for the logged-in user
        profile, created = Profile.objects.get_or_create(user=self.request.user)
        return profile

    def perform_update(self, serializer):
        # When updating, if avatar or cover_image is sent as an empty string,
        # it means the user wants to delete the image.
        
        # Check for avatar deletion
        if self.request.data.get('avatar') == '':
            serializer.instance.avatar.delete(save=False)
            serializer.validated_data['avatar'] = None

        # Check for cover_image deletion
        if self.request.data.get('cover_image') == '':
            serializer.instance.cover_image.delete(save=False)
            serializer.validated_data['cover_image'] = None
            
        serializer.save()