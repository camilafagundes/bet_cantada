const SYMBOLS = ['💖', '🔥', '💎', '🍒', '⭐', '💘', '🎰', '💕', '🌹'];
const SPIN_DURATION = [1200, 1600, 2000];

const btnSpin = document.getElementById('btnSpin');
const cantadaText = document.getElementById('cantadaText');
const displayScreen = document.getElementById('displayScreen');
const responseArea = document.getElementById('responseArea');
const respostaFinal = document.getElementById('respostaFinal');
const machine = document.querySelector('.machine');

const reels = [
  document.querySelector('#reel1 .reel-strip'),
  document.querySelector('#reel2 .reel-strip'),
  document.querySelector('#reel3 .reel-strip'),
];

let isSpinning = false;

function shuffleSymbols() {
  const shuffled = [...SYMBOLS].sort(() => Math.random() - 0.5);
  return shuffled;
}

function populateReel(strip) {
  const symbols = shuffleSymbols();
  strip.innerHTML = '';
  symbols.forEach(s => {
    const span = document.createElement('span');
    span.textContent = s;
    strip.appendChild(span);
  });
}

function spinReel(strip, duration) {
  return new Promise(resolve => {
    strip.classList.add('spinning');

    let elapsed = 0;
    const interval = 80;
    const swapTimer = setInterval(() => {
      const symbols = shuffleSymbols();
      const spans = strip.querySelectorAll('span');
      spans.forEach((span, i) => {
        span.textContent = symbols[i % symbols.length];
      });
      elapsed += interval;
    }, interval);

    setTimeout(() => {
      clearInterval(swapTimer);
      strip.classList.remove('spinning');

      const finalSymbols = shuffleSymbols();
      const spans = strip.querySelectorAll('span');
      spans.forEach((span, i) => {
        span.textContent = finalSymbols[i % finalSymbols.length];
      });

      strip.style.transform = 'translateY(0)';
      resolve(finalSymbols[0]);
    }, duration);
  });
}

function typeText(text) {
  return new Promise(resolve => {
    cantadaText.textContent = '';
    cantadaText.classList.add('typing');
    displayScreen.classList.add('active');
    let i = 0;

    function type() {
      if (i < text.length) {
        cantadaText.textContent += text.charAt(i);
        i++;
        setTimeout(type, 40);
      } else {
        cantadaText.classList.remove('typing');
        resolve();
      }
    }
    type();
  });
}

async function girar() {
  if (isSpinning) return;
  isSpinning = true;
  btnSpin.disabled = true;

  responseArea.classList.remove('visible');
  respostaFinal.textContent = '';
  respostaFinal.className = 'resposta-final';
  machine.classList.remove('jackpot');
  displayScreen.classList.remove('active');
  cantadaText.textContent = '';
  cantadaText.classList.remove('typing');

  reels.forEach(populateReel);

  const fetchPromise = fetch('/api/cantadas')
    .then(res => res.json())
    .then(data => data.cantada)
    .catch(() => "Erro 500 no coração... mas meu amor por você nunca dá crash!");

  const spinPromises = reels.map((strip, i) => spinReel(strip, SPIN_DURATION[i]));

  const [result1, result2, result3, cantada] = await Promise.all([
    ...spinPromises,
    fetchPromise
  ]);

  const isJackpot = result1 === result2 && result2 === result3;
  if (isJackpot) {
    machine.classList.add('jackpot');
  }

  await typeText(cantada);

  responseArea.classList.add('visible');
  isSpinning = false;
  btnSpin.disabled = false;
}

function responder(sim) {
  responseArea.classList.remove('visible');
  respostaFinal.classList.add('show');

  if (sim) {
    respostaFinal.classList.add('positiva');
    respostaFinal.textContent = "Eu sabia! 💘 Vamos compilar esse amor!";
  } else {
    respostaFinal.classList.add('negativa');
    respostaFinal.textContent = "Tudo bem... ainda posso usar 'else if você mudar de ideia'. 😢";
  }

  setTimeout(() => {
    respostaFinal.textContent = '';
    respostaFinal.className = 'resposta-final';
  }, 4000);
}

reels.forEach(populateReel);
