document.addEventListener('DOMContentLoaded', function() {
    // === Элементы ===
    const jet = document.getElementById('jet');
    const board = document.getElementById('board');
    const timerDisplay = document.getElementById('timer');
    const scoreDisplay = document.getElementById('score');
    const gameOver = document.getElementById('game-over');
    const gameWin = document.getElementById('game-win');
    const restartBtn = document.getElementById('restart');
    const exitBtn = document.getElementById('exit');
    const winRestart = document.getElementById('win-restart');
    const winExit = document.getElementById('win-exit');

const gameData = document.getElementById('game-data');
const SAVE_SCORE_URL = gameData.dataset.saveScoreUrl;
const PLAYER_NAME = gameData.dataset.playerName || 'Гость';

    let isDragging = false, offsetX = 0;
    let gameActive = true, score = 0, gameTime = 60;
    let autoShootInterval, generateRocks;

    

    // === Перетаскивание ===
    jet.addEventListener("mousedown", e => {
        if (!gameActive) return;
        isDragging = true;
        const r = jet.getBoundingClientRect();
        offsetX = e.clientX - r.left - r.width/2;
    });
    window.addEventListener("mouseup", () => isDragging = false);
    window.addEventListener("mousemove", e => {
        if (!isDragging || !gameActive) return;
        const br = board.getBoundingClientRect();
        const w = jet.offsetWidth;
        let left = e.clientX - br.left - offsetX;
        if (left < 0) left = 0;
        if (left > br.width - w) left = br.width - w;
        jet.style.left = left + "px";
    });

    // === Выстрел ===
    function shoot() {
        if (!gameActive) return;
        const s = document.createElement("div");
        s.className = "shoot";
        const jr = jet.getBoundingClientRect();
        const br = board.getBoundingClientRect();
        s.style.left = (jr.left - br.left + jr.width/2 - 5) + "px";
        s.style.bottom = jr.height + "px";
        board.appendChild(s);

        const int = setInterval(() => {
            const cur = parseFloat(s.style.bottom) || 0;
            s.style.bottom = (cur + 12) + "px";

            if (cur > board.offsetHeight) { clearInterval(int); s.remove(); return; }

            document.querySelectorAll('.rock').forEach(r => {
                if (r.dataset.destroyed) return;
                const rr = r.getBoundingClientRect();
                const sr = s.getBoundingClientRect();

                if (sr.left < rr.right && sr.right > rr.left &&
                    sr.top < rr.bottom && sr.bottom > rr.top) {
                    r.dataset.destroyed = true;
                    r.remove(); s.remove(); clearInterval(int);
                    score += 10;
                    scoreDisplay.textContent = `Очки: ${score}`;
                }
            });
        }, 16);
    }

    // === Генерация врагов ===
    generateRocks = setInterval(() => {
        if (!gameActive) return;
        const rock = document.createElement("div");
        rock.className = "rock";
        rock.style.left = Math.random() * (board.offsetWidth - 50) + "px";
        board.appendChild(rock);

        let y = -50;
        const fall = setInterval(() => {
            if (!gameActive || rock.dataset.destroyed) { clearInterval(fall); return; }
            y += 5;
            rock.style.top = y + "px";
            if (y + 50 >= board.offsetHeight) {
                clearInterval(fall);
                rock.remove();
                endGame();
            }
        }, 20);
    }, 1500);

    autoShootInterval = setInterval(shoot, 300);

    // === Таймер ===
    const timerInterval = setInterval(() => {
        if (!gameActive) return;
        gameTime--;
        timerDisplay.textContent = `Время: ${gameTime.toString().padStart(2, '0')}`;
        if (gameTime <= 0) winGame();
    }, 1000);

    // === Поражение ===
    function endGame() {
        if (!gameActive) return;
        gameActive = false;
        clearInterval(autoShootInterval);
        clearInterval(generateRocks);
        clearInterval(timerInterval);
        gameOver.style.display = "block";
        saveScore(); // ← ВЫЗЫВАЕМ
    }

    // === Победа ===
    function winGame() {
        if (!gameActive) return;
        gameActive = false;
        clearInterval(autoShootInterval);
        clearInterval(generateRocks);
        clearInterval(timerInterval);
        gameWin.style.display = "block";
        saveScore(); // ← ВЫЗЫВАЕМ
    }

    // === СОХРАНЕНИЕ ===
  // static/js/game.js — В КОНЦЕ

function saveScore() {
    const csrfToken = document.querySelector('[name=csrfmiddlewaretoken]')?.value;

    console.log('Сохраняем:', { PLAYER_NAME, score, SAVE_SCORE_URL });

    if (!csrfToken) {
        console.error('CSRF токен не найден!');
        return;
    }

    fetch(SAVE_SCORE_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': csrfToken
        },
        body: JSON.stringify({ name: PLAYER_NAME, score: score })
    })
    .then(r => {
        console.log('Статус:', r.status);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
    })
    .then(data => {
        console.log('УСПЕХ:', data);
    })
    .catch(err => {
        console.error('ОШИБКА:', err);
    });
}

    // Кнопки
    restartBtn.onclick = () => location.reload();
    exitBtn.onclick = () => history.back();
    winRestart.onclick = () => location.reload();
    winExit.onclick = () => history.back();
});