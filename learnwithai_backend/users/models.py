from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    """
    Custom User Model.
    Ready for future extension with profile-related fields.
    """
    pass