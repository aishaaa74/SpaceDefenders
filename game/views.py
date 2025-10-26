# game/views.py

from django.shortcuts import render, redirect
from django.contrib import messages
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .models import Player, GameSession
import json

def index(request):
    return render(request, 'game/index.html')

def start_game(request):
    if request.method == 'POST':
        name = request.POST.get('player_name', '').strip()
        if name:
            request.session['player_name'] = name  # ← ВАЖНО!
            player, created = Player.objects.get_or_create(name=name)
            if created:
                messages.success(request, f"Пилот {name} зарегистрирован!")
            else:
                messages.info(request, f"Добро пожаловать обратно, {name}!")
            return redirect('play_game')
        else:
            messages.error(request, "Введите имя пилота!")
    return redirect('index')

def play_game(request):
    return render(request, 'game/play.html')

@csrf_exempt
def save_score(request):
    if request.method != 'POST':
        return JsonResponse({'status': 'error', 'message': 'Method not allowed'})

    try:
        data = json.loads(request.body)
        name = data.get('name', 'Гость')[:50]
        score = int(data.get('score', 0))

        # Находим или создаём игрока
        player, created = Player.objects.get_or_create(name=name)
        
        # Обновляем high_score
        if score > player.high_score:
            player.high_score = score
            player.save()

        # Сохраняем сессию
        GameSession.objects.create(
            player=player,
            score=score,
            enemies_killed=score // 10,
            level_reached=(score // 100) + 1
        )

        return JsonResponse({
            'status': 'ok',
            'high_score': player.high_score,
            'saved_score': score
        })

    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)})
    # Лидерборд — топ-10 игроков
def leaderboard(request):
    players = Player.objects.order_by('-high_score')[:10]
    return render(request, 'game/leaderboard.html', {'players': players})