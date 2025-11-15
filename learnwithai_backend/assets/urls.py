from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AssetViewSet

# Create a router and register our viewset with it.
router = DefaultRouter()
router.register(r'', AssetViewSet, basename='asset')

# The API URLs are now determined automatically by the router.
urlpatterns = [
    path('', include(router.urls)),
]