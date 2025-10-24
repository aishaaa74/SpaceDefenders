from django.contrib import admin
from .models import Player, GameSession

# Показывать Player в админке
admin.site.register(Player)

# Показывать GameSession в админке
admin.site.register(GameSession)

# Register your models here.
