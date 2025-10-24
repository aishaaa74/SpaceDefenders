from django.db import models

class Player(models.Model):
    name = models.CharField(max_length=50)
    ship_type  = models.CharField(max_length=20, choices=[('light', 'Легкий'), ('medium', 'Средний'), ('heavy', 'Тяжелый')])
    high_score = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name
    
class GameSession(models.Model):
    player = models.ForeignKey(Player, on_delete=models.CASCADE)
    score = models.IntegerField(default=0)
    enemies_killed = models.IntegerField(default=0)
    level_reached = models.IntegerField(default=1)
    date_played = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Сессия {self.player.name} - Очки: {self.score}"
