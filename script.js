'use strict';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const letterToggle = document.getElementById('letterToggle');
const letterBody = document.getElementById('letterBody');
letterToggle.addEventListener('click', () => {
  const opening = letterBody.hidden;
  letterBody.hidden = !opening;
  letterToggle.setAttribute('aria-expanded', String(opening));
  letterToggle.innerHTML = opening ? 'Свернуть письмо <span aria-hidden="true">−</span>' : 'Открыть письмо <span aria-hidden="true">＋</span>';
  if (opening) celebrate();
});

const wishCards = [...document.querySelectorAll('.wish-card')];
for (const card of wishCards) {
  card.addEventListener('click', () => {
    const selected = card.getAttribute('aria-pressed') !== 'true';
    for (const other of wishCards) other.setAttribute('aria-pressed', String(other === card && selected));
  });
}

const candleContainer = document.getElementById('candles');
for (let i = 0; i < 17; i++) {
  const candle = document.createElement('span');
  candle.className = 'candle';
  candle.style.setProperty('--flicker-delay', `${-i * 0.17}s`);
  candleContainer.appendChild(candle);
}
const blowButton = document.getElementById('blowCandles');
const relightButton = document.getElementById('relightCandles');
const result = document.getElementById('wishResult');
const cakeDrawing = document.querySelector('.cake-drawing');
const blowGust = document.getElementById('blowGust');
let gustTimer;
let candleTimers = [];
blowButton.addEventListener('click', () => {
  blowButton.disabled = true;
  cakeDrawing.classList.add('blowing');
  blowGust.classList.remove('active');
  void blowGust.offsetWidth;
  blowGust.classList.add('active');
  clearTimeout(gustTimer);
  gustTimer = setTimeout(() => blowGust.classList.remove('active'), reducedMotion.matches ? 0 : 13300);
  [...candleContainer.children].forEach((candle, index) => {
    candleTimers.push(setTimeout(() => {
      candle.classList.add('extinguishing');
      setTimeout(() => {
        candle.classList.remove('extinguishing');
        candle.classList.add('out');
      }, reducedMotion.matches ? 0 : 1000);
    }, reducedMotion.matches ? 0 : 300 + index * 780));
  });
  candleTimers.push(setTimeout(() => {
    cakeDrawing.classList.remove('blowing');
    result.textContent = 'Пусть загаданное найдёт дорогу к тебе. С днём рождения! ♡';
    relightButton.hidden = false;
    celebrate();
  }, reducedMotion.matches ? 0 : 14200));
});relightButton.addEventListener('click', () => {
  candleTimers.forEach(clearTimeout);
  candleTimers = [];
  clearTimeout(gustTimer);
  blowGust.classList.remove('active');
  cakeDrawing.classList.remove('blowing');
  cakeDrawing.classList.add('reliting');
  [...candleContainer.children].forEach((candle, index) => {
    candle.classList.remove('out', 'extinguishing');
    candle.style.setProperty('--flicker-delay', `${-index * 0.17}s`);
  });
  blowButton.disabled = false;
  result.textContent = '';
  relightButton.hidden = true;
  setTimeout(() => cakeDrawing.classList.remove('reliting'), reducedMotion.matches ? 0 : 520);
  blowButton.focus({ preventScroll: true });
});

function celebrate() {
  if (reducedMotion.matches || document.hidden) return;
  const layer = document.getElementById('confettiLayer');
  layer.replaceChildren();
  for (let i = 0; i < 22; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti';
    piece.textContent = ['✳', '♡', '✦', '·'][i % 4];
    piece.style.left = `${Math.random() * 98}%`;
    piece.style.fontSize = `${15 + Math.random() * 18}px`;
    piece.style.color = ['#f07852', '#d8c9ef', '#91a77e', '#e6ad69'][i % 4];
    piece.style.setProperty('--duration', `${4 + Math.random() * 2}s`);
    layer.appendChild(piece);
    piece.addEventListener('animationend', () => piece.remove(), { once: true });
  }
}

const audio = document.getElementById('birthdayAudio');
const musicButton = document.getElementById('musicButton');
const musicLabel = document.getElementById('musicLabel');
audio.volume = 0.35;
let musicBusy = false;
musicButton.addEventListener('click', async () => {
  if (musicBusy) return;
  musicBusy = true;
  musicButton.disabled = true;
  try {
    if (audio.paused) {
      await audio.play();
      musicLabel.textContent = 'выключить музыку';
      musicButton.setAttribute('aria-pressed', 'true');
    } else {
      audio.pause();
      musicLabel.textContent = 'включить музыку';
      musicButton.setAttribute('aria-pressed', 'false');
    }
  } catch {
    musicLabel.textContent = 'не удалось включить';
    musicButton.setAttribute('aria-pressed', 'false');
  } finally {
    musicButton.disabled = false;
    musicBusy = false;
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && !audio.paused) {
    audio.pause();
    musicLabel.textContent = 'включить музыку';
    musicButton.setAttribute('aria-pressed', 'false');
  }
});
