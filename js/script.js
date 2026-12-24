// Password check (1365)
const CORRECT_PASSWORD = '1365';
const pwInput = document.getElementById('pw-input');
const unlockBtn = document.getElementById('unlock-btn');
const errorMsg = document.getElementById('error-msg');
const lockCard = document.getElementById('lock-card');
const lockScreen = document.getElementById('lock-screen');
const mainContent = document.getElementById('main-content');
const bgMusic = document.getElementById('bg-music');
const audioBtn = document.getElementById('audio-btn');

// متغيرات التحكم في السكرول التلقائي وإعادة التشغيل
let isUserScrolling = false;
let resumeTimer = null;
let tourRunning = false;
let currentAbort = 0; // لقطع الحركة الحالية لو المستخدم لمس الشاشة

function handleUserInteraction() {
  if (!mainContent.classList.contains('visible')) return;
  isUserScrolling = true;
  currentAbort++; // أوقف أي أنيميشن سكرول شغال حالياً

  // امسح التايمر القديم وابدأ عد ثانية من جديد
  clearTimeout(resumeTimer);
  resumeTimer = setTimeout(() => {
    isUserScrolling = false;
    resumeAutoTourFromCurrentPosition();
  }, 1000); // بعد ثانية واحدة من التوقف هيكمل لوحده
}

window.addEventListener('wheel', handleUserInteraction, { passive: true });
window.addEventListener('touchstart', handleUserInteraction, { passive: true });
window.addEventListener('touchmove', handleUserInteraction, { passive: true });

// دالة الانتقال السلس لجزء معين
function smoothScrollTo(element, duration = 1200, abortId) {
  return new Promise((resolve) => {
    if (isUserScrolling || abortId !== currentAbort || !element) return resolve();

    const targetY = element.getBoundingClientRect().top + window.pageYOffset - 30;
    const startY = window.pageYOffset;
    const distance = targetY - startY;
    let startTime = null;

    function animation(currentTime) {
      if (isUserScrolling || abortId !== currentAbort) return resolve();
      if (startTime === null) startTime = currentTime;
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);

      const ease = progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;

      window.scrollTo(0, startY + distance * ease);

      if (timeElapsed < duration) {
        requestAnimationFrame(animation);
      } else {
        resolve();
      }
    }

    requestAnimationFrame(animation);
  });
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// معرفة القسم الأقرب لمكان الشاشة الحالي وتكملة الرحلة منه
function resumeAutoTourFromCurrentPosition() {
  const sections = document.querySelectorAll('#main-content .section');
  let startIndex = 0;

  for (let i = 0; i < sections.length; i++) {
    const rect = sections[i].getBoundingClientRect();
    if (rect.top >= -150) {
      startIndex = i;
      break;
    }
  }

  // لو المستخدم واقف عند قسم، كمل من القسم اللي بعده
  if (startIndex < sections.length - 1) {
    runTourFrom(startIndex + 1);
  }
}

async function runTourFrom(startIndex, initialDelay = 0) {
  const abortId = ++currentAbort;
  tourRunning = true;

  if (initialDelay > 0) {
    await wait(initialDelay);
    if (abortId !== currentAbort || isUserScrolling) return;
  }

  const sections = document.querySelectorAll('#main-content .section');

  for (let i = startIndex; i < sections.length; i++) {
    if (abortId !== currentAbort || isUserScrolling) return;

    await smoothScrollTo(sections[i], 1400, abortId);
    if (abortId !== currentAbort || isUserScrolling) return;

    // لو ده قسم الشجرة، ركب الزينة لوحدها لو لسه مش متزينة
    if (sections[i].id === 'tree-section') {
      const trayItems = document.querySelectorAll('.tray-ornament:not(.used)');
      for (let j = 0; j < trayItems.length; j++) {
        if (abortId !== currentAbort || isUserScrolling) return;
        await wait(600);
        if (abortId !== currentAbort || isUserScrolling) return;
        const idx = trayItems[j].getAttribute('data-index');
        trayItems[j].classList.add('used');
        const orn = document.getElementById('orn-' + idx);
        if (orn) orn.classList.add('hung');
      }
      if (trayItems.length > 0) {
        await wait(1200);
        const giftBox = document.getElementById('gift-box');
        if (giftBox) {
          giftBox.style.opacity = '0';
          giftBox.style.transform = 'scale(0.8)';
          setTimeout(() => (giftBox.style.display = 'none'), 500);
        }
      }
    }

    // اقف ثانية وشوية عند كل قسم وبعدين كمل
    await wait(1200);
  }
  tourRunning = false;
}

function tryUnlock() {
  if (pwInput.value.trim() === CORRECT_PASSWORD) {
    lockScreen.style.display = 'none';
    mainContent.classList.add('visible');
    startTypewriter();
    bgMusic.play().then(() => audioBtn.classList.add('playing')).catch(() => {});
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // ابدأ الرحلة التلقائية بعد وقت كتابة الرسالة (12 ثانية)
    runTourFrom(1, 12000);
  } else {
    errorMsg.textContent = 'الباسورد غلط، جربي تاني ❤️';
    lockCard.classList.remove('shake');
    void lockCard.offsetWidth;
    lockCard.classList.add('shake');
  }
}

unlockBtn.addEventListener('click', tryUnlock);
pwInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') tryUnlock();
});

// Audio Toggle
audioBtn.addEventListener('click', () => {
  if (bgMusic.paused) {
    bgMusic.play().then(() => audioBtn.classList.add('playing')).catch(() => {});
  } else {
    bgMusic.pause();
    audioBtn.classList.remove('playing');
  }
});

// Typewriter Message
const messageText = `سنة جديدة بتبدأ وبجد عايز أقولك ان انا مبسوط اننا سوا وبوجودك دايما ونفضل نعيش مع بعض تفاصيل كتير حلوة ونعمل ذكريات أحلى من كل اللي فات. ❤️

يمكن مش عارف السنة دي مخبيالنا إيه بس عارف إني عايز أعيشها معاكي، وأكون سبب دايما في ضحكتك ، وأفضل دايما معاكي.

كل سنة وانت احلى حاجه حصلتلي وكل سنة وإنت أقرب شخص ليا.

يا رب تكون سنة حلوة وتحققي كل اللي نفسك فيه ونكون فيها سوا و أقرب لبعض من أي وقت فات.

بحبك اوي ويا رب كل السنين الجاية نبدأها ديما واحنا سوا. ❤️`;

let typed = false;
function startTypewriter() {
  if (typed) return;
  typed = true;
  const el = document.getElementById('typewriter-text');
  let i = 0;
  const timer = setInterval(() => {
    el.textContent += messageText.charAt(i);
    i++;
    if (i >= messageText.length) clearInterval(timer);
  }, 30);
}

// Tree Ornaments Interaction
const memories = [
  'زي النهاردة السنه الي فاتت كانت اول سنه جديدة لينا سوا',
  'كل ضحكة معاكي بتساوي الدنيا عندي',
  'أحلى يوم في حياتي يوم ما عرفتك',
  'ربنا يخليكي ليا ويديمك في حياتي دايماً',
  'وجودك جنبي بيخلي كل حاجة أجمل'
];

const trayOrnaments = document.querySelectorAll('.tray-ornament');
const modal = document.getElementById('memory-modal');
const modalCaption = document.getElementById('modal-caption');
const modalClose = document.getElementById('modal-close');
const giftBox = document.getElementById('gift-box');
let placedCount = 0;

trayOrnaments.forEach((item) => {
  item.addEventListener('click', () => {
    const idx = item.getAttribute('data-index');
    if (item.classList.contains('used')) return;
    item.classList.add('used');
    document.getElementById('orn-' + idx).classList.add('hung');
    modalCaption.textContent = memories[idx];
    modal.classList.add('open');
    placedCount++;
    if (placedCount === trayOrnaments.length) {
      setTimeout(() => {
        giftBox.style.opacity = '0';
        giftBox.style.transform = 'scale(0.8)';
        setTimeout(() => (giftBox.style.display = 'none'), 500);
      }, 800);
    }
  });
});

modalClose.addEventListener('click', () => modal.classList.remove('open'));
modal.addEventListener('click', (e) => {
  if (e.target === modal) modal.classList.remove('open');
});

// Live Counter starting from 13/6/2025 (June 13, 2025)
const startDate = new Date('2025-06-13T00:00:00');
function updateCounter() {
  const now = new Date();
  let diff = Math.floor((now - startDate) / 1000);
  if (diff < 0) diff = 0;
  const days = Math.floor(diff / 86400);
  const hours = Math.floor((diff % 86400) / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  const seconds = diff % 60;

  document.getElementById('days').textContent = days;
  document.getElementById('hours').textContent = hours;
  document.getElementById('minutes').textContent = minutes;
  document.getElementById('seconds').textContent = seconds;
}
updateCounter();
setInterval(updateCounter, 1000);

// Falling Snow Animation
const canvas = document.getElementById('snow-canvas');
const ctx = canvas.getContext('2d');
let width, height, flakes = [];

function resize() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

for (let i = 0; i < 65; i++) {
  flakes.push({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 3 + 1.2,
    d: Math.random() * 1 + 0.4,
    s: Math.random() * 0.6 - 0.3
  });
}

function drawSnow() {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.beginPath();
  for (const f of flakes) {
    ctx.moveTo(f.x, f.y);
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2, true);
  }
  ctx.fill();
  for (const f of flakes) {
    f.y += f.d;
    f.x += f.s;
    if (f.y > height) { f.y = -5; f.x = Math.random() * width; }
    if (f.x > width) f.x = 0;
    if (f.x < 0) f.x = width;
  }
  requestAnimationFrame(drawSnow);
}
drawSnow();