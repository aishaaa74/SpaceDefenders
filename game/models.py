# game/models.py

from django.db import models

class Player(models.Model):
    name = models.CharField(max_length=50, unique=True)
    high_score = models.IntegerField(default=0)

    def __str__(self):
        return self.name

    class Meta:
        verbose_name = 'Игрок'
        verbose_name_plural = 'Игроки'


class GameSession(models.Model):
    player = models.ForeignKey(Player, on_delete=models.CASCADE, related_name='sessions')
    score = models.IntegerField()
    enemies_killed = models.IntegerField(default=0)
    level_reached = models.IntegerField(default=1)
    date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.player.name} — {self.score} очков"

    class Meta:
        verbose_name = 'Игровая сессия'
        verbose_name_plural = 'Игровые сессии'