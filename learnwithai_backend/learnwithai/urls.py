from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

urlpatterns = [
    path('admin/', admin.site.urls),
    
    # API v1 endpoints
    path('api/v1/', include([
        # Auth endpoints
        path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
        path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
        
        # User app endpoints
        path('users/', include('users.urls')),
        # Assets app endpoints
        path('assets/', include('assets.urls')),
        # Profiles app endpoints
        path('profiles/', include('profiles.urls')),
        # Courses app endpoints
        path('courses/', include('courses.urls')),
        # AI Integration endpoints
        path('ai/', include('ai_integration.urls')),
        # Reviews endpoints (NEW)
        path('reviews/', include('reviews.urls')),
    ])),
]

# Add this line to serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)