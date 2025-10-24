let score = 0;
let level = 1;
const ship = document.getElementById('ship');
const game = document.getElementById('game');
const scoreEl = document.getElementById('score');

function spawnEnemy() {
  const enemy = document.createElement('div');
  enemy.className = 'enemy';
  enemy.innerHTML = 'Alien';
  enemy.style.left = Math.random() * 90 + '%';
  enemy.style.top = '0px';
  game.appendChild(enemy);

  let pos = 0;
  const fall = setInterval(() => {
    pos += 5;
    enemy.style.top = pos + 'px';
    if (pos > window.innerHeight) {
      clearInterval(fall);
      enemy.remove();
    }
  }, 20);

  enemy.onclick = () => {
    score += 10;
    if (score % 100 === 0) level++;
    scoreEl.innerText = `Очки: ${score} | Уровень: ${level}`;
    enemy.remove();
  };
}

setInterval(spawnEnemy, 1000);