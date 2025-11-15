from rest_framework import viewsets, permissions
from rest_framework.parsers import MultiPartParser, FormParser # Import parsers
from .models import Asset
from .serializers import AssetSerializer

class AssetViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows users to view, create, and delete their assets.
    """
    serializer_class = AssetSerializer
    permission_classes = [permissions.IsAuthenticated]
    # Add this line to handle file uploads
    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        """
        This view should return a list of all the assets
        for the currently authenticated user.
        """
        return self.request.user.assets.all()

    # We don't need perform_create anymore because the serializer now gets the
    # user from the context passed by the view by default.
    # Let's simplify and rely on the serializer's create method.
    # We will pass the context to the serializer.
    def get_serializer_context(self):
        context = super().get_serializer_context()
        context.update({"request": self.request})
        return context