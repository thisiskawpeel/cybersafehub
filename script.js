/* ════════════════════════════════════════
   CYBERSAFE HUB — SCRIPTS
   Password Checker · Phishing Quiz · Hash Generator
════════════════════════════════════════ */
'use strict';

/* ══════════════════════════════
   CANVAS ANIMATED GRID
══════════════════════════════ */
(function() {
  const canvas = document.getElementById('gridCanvas');
  const ctx    = canvas.getContext('2d');
  let W, H;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const COLS = 40, ROWS = 24;
  const nodes = [];

  function init() {
    nodes.length = 0;
    const cx = W / COLS, cy = H / ROWS;
    for (let r = 0; r <= ROWS; r++) {
      for (let c = 0; c <= COLS; c++) {
        nodes.push({
          x: c * cx, y: r * cy,
          a: Math.random(),
          s: 0.003 + Math.random() * 0.005,
          active: Math.random() < 0.05
        });
      }
    }
  }
  init();

  let raf;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    // Grid lines
    ctx.strokeStyle = 'rgba(0,180,255,0.04)';
    ctx.lineWidth   = 0.5;
    const cx = W / COLS, cy = H / ROWS;
    for (let c = 0; c <= COLS; c++) {
      ctx.beginPath(); ctx.moveTo(c * cx, 0); ctx.lineTo(c * cx, H); ctx.stroke();
    }
    for (let r = 0; r <= ROWS; r++) {
      ctx.beginPath(); ctx.moveTo(0, r * cy); ctx.lineTo(W, r * cy); ctx.stroke();
    }
    // Pulsing nodes
    nodes.forEach(n => {
      n.a += n.s;
      if (n.a > 1 || n.a < 0) n.s *= -1;
      if (!n.active) return;
      const alpha = Math.sin(n.a * Math.PI);
      ctx.beginPath();
      ctx.arc(n.x, n.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,255,170,${alpha * 0.6})`;
      ctx.fill();
    });
    raf = requestAnimationFrame(draw);
  }
  draw();
})();


/* ══════════════════════════════
   NAVBAR: SCROLL + HAMBURGER + ACTIVE
══════════════════════════════ */
const navbar    = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');
const scrollTopBtn = document.getElementById('scrollTop');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
  scrollTopBtn.classList.toggle('visible', window.scrollY > 300);
  highlightNav();
}, { passive: true });

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
});

navLinks.querySelectorAll('.nav-link').forEach(l => {
  l.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
  });
});

scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

function highlightNav() {
  const sections  = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-link');
  let current = '';
  sections.forEach(s => { if (window.scrollY >= s.offsetTop - 120) current = s.id; });
  navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
}

/* ══════════════════════════════
   REVEAL ON SCROLL
══════════════════════════════ */
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const siblings = [...entry.target.parentElement.children];
    const delay    = siblings.indexOf(entry.target) * 75;
    setTimeout(() => entry.target.classList.add('visible'), delay);
    observer.unobserve(entry.target);
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));


/* ══════════════════════════════
   TOOL TABS
══════════════════════════════ */
const tabBtns  = document.querySelectorAll('.tab-btn');
const panels   = document.querySelectorAll('.tool-panel');

function activateTab(tab) {
  tabBtns.forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  panels.forEach(p => {
    const active = p.id === tab + '-tool';
    p.classList.toggle('active', active);
    if (active) {
      // re-trigger reveals inside the panel
      p.querySelectorAll('.reveal').forEach(el => {
        el.classList.remove('visible');
        setTimeout(() => el.classList.add('visible'), 80);
      });
    }
  });
}

tabBtns.forEach(btn => btn.addEventListener('click', () => activateTab(btn.dataset.tab)));

// Hero CTA deep-links open correct tab
document.getElementById('heroPwBtn').addEventListener('click', () => activateTab('password'));
document.getElementById('heroQuizBtn').addEventListener('click', () => activateTab('quiz'));


/* ══════════════════════════════
   A. PASSWORD STRENGTH CHECKER
══════════════════════════════ */
const pwInput       = document.getElementById('pwInput');
const pwToggle      = document.getElementById('pwToggle');
const pwEyeIcon     = document.getElementById('pwEyeIcon');
const strengthSec   = document.getElementById('strengthSection');
const strengthBar   = document.getElementById('strengthBar');
const strengthLabel = document.getElementById('strengthLabel');
const pwTips        = document.getElementById('pwTips');

pwToggle.addEventListener('click', () => {
  const isPass = pwInput.type === 'password';
  pwInput.type  = isPass ? 'text' : 'password';
  pwEyeIcon.className = isPass ? 'fas fa-eye-slash' : 'fas fa-eye';
});

pwInput.addEventListener('input', analysePassword);

function analysePassword() {
  const pw = pwInput.value;
  if (!pw) { strengthSec.style.display = 'none'; return; }
  strengthSec.style.display = 'block';

  const len     = pw.length;
  const hasUpper = /[A-Z]/.test(pw);
  const hasLower = /[a-z]/.test(pw);
  const hasNum   = /[0-9]/.test(pw);
  const hasSym   = /[^A-Za-z0-9]/.test(pw);

  // Score 0–5
  let score = 0;
  if (len >= 8)  score++;
  if (len >= 12) score++;
  if (len >= 16) score++;
  if (hasUpper && hasLower) score++;
  if (hasNum)  score++;
  if (hasSym)  score++;

  // Clamp to 5
  score = Math.min(score, 5);

  // Visual
  const pct   = (score / 5) * 100;
  const colors = ['#ff3b3b','#ff7a3b','#ffb400','#8be04e','#00ffaa'];
  const labels = ['Very Weak','Weak','Fair','Strong','Very Strong'];
  const color  = colors[Math.min(score - 1, 4)] || colors[0];

  strengthBar.style.width      = pct + '%';
  strengthBar.style.background = color;
  strengthLabel.textContent    = score === 0 ? 'Very Weak' : labels[Math.min(score - 1, 4)];
  strengthLabel.style.color    = color;

  // Criteria
  setCriterion('cLen',    len >= 8, len >= 12 ? `${len} chars ✓` : `${len} chars — aim for 12+`, 'cLenNote');
  setCriterion('cUpper',  hasUpper, hasUpper ? 'Found ✓' : 'Missing', 'cUpperNote');
  setCriterion('cLower',  hasLower, hasLower ? 'Found ✓' : 'Missing', 'cLowerNote');
  setCriterion('cNum',    hasNum,   hasNum   ? 'Found ✓' : 'Missing', 'cNumNote');
  setCriterion('cSym',    hasSym,   hasSym   ? 'Found ✓' : 'Missing', 'cSymNote');

  // Crack time
  const crackTime = estimateCrackTime(pw, hasUpper, hasLower, hasNum, hasSym);
  document.getElementById('cCrackNote').textContent = crackTime;
  document.getElementById('cCrack').className = 'criterion ' + (score >= 4 ? 'pass' : score <= 1 ? 'fail' : '');

  // Tips
  const tips = [];
  if (len < 12)   tips.push('Use at least 12 characters — longer is better.');
  if (!hasUpper)  tips.push('Add at least one uppercase letter (A–Z).');
  if (!hasLower)  tips.push('Add at least one lowercase letter (a–z).');
  if (!hasNum)    tips.push('Include numbers (0–9).');
  if (!hasSym)    tips.push('Add symbols like @, #, $, !, % for a big strength boost.');
  if (score === 5) tips.push('Excellent! Your password is very strong.');

  pwTips.innerHTML = `
    <div class="pw-tips-title"><i class="fas fa-lightbulb"></i> Suggestions</div>
    <ul>${tips.map(t => `<li>${t}</li>`).join('')}</ul>
  `;
}

function setCriterion(id, pass, note, noteId) {
  const el = document.getElementById(id);
  el.className = 'criterion ' + (pass ? 'pass' : 'fail');
  document.getElementById(noteId).textContent = note;
}

function estimateCrackTime(pw, upper, lower, num, sym) {
  let charset = 0;
  if (lower) charset += 26;
  if (upper) charset += 26;
  if (num)   charset += 10;
  if (sym)   charset += 32;
  if (!charset) charset = 26;

  const combinations = Math.pow(charset, pw.length);
  const guessesPerSec = 1e10; // Modern GPU
  const seconds = combinations / guessesPerSec;

  if (seconds < 1)         return 'Instantly';
  if (seconds < 60)        return `~${Math.round(seconds)}s`;
  if (seconds < 3600)      return `~${Math.round(seconds/60)} minutes`;
  if (seconds < 86400)     return `~${Math.round(seconds/3600)} hours`;
  if (seconds < 2592000)   return `~${Math.round(seconds/86400)} days`;
  if (seconds < 31536000)  return `~${Math.round(seconds/2592000)} months`;
  if (seconds < 3.15e9)    return `~${Math.round(seconds/31536000)} years`;
  if (seconds < 3.15e12)   return `~${Math.round(seconds/3.15e9)} thousand years`;
  return 'Centuries+';
}


/* ══════════════════════════════
   B. PHISHING QUIZ
══════════════════════════════ */
const QUIZ_QUESTIONS = [
  {
    type: 'EMAIL',
    display: `From: security-alert@paypa1.com\nSubject: ACTION REQUIRED: Your account will be suspended\n\n"Click here immediately to verify your account or lose access."`,
    question: 'Is this email safe or phishing?',
    answer: 'phishing',
    explanation: 'The sender uses "paypa1.com" (with the number 1 instead of L) — a classic typosquatting trick. Legitimate companies never demand urgent action via email.'
  },
  {
    type: 'URL',
    display: 'https://www.google.com/accounts/login',
    question: 'Is this URL safe to click?',
    answer: 'safe',
    explanation: 'This is a legitimate Google URL. The domain is google.com and uses HTTPS. The path /accounts/login is a real Google sign-in page.'
  },
  {
    type: 'URL',
    display: 'http://secure-netflix-login.xyz/verify-account',
    question: 'Is this URL safe to click?',
    answer: 'phishing',
    explanation: 'The real Netflix domain is netflix.com. This uses a completely different domain (.xyz) designed to look official. Also notice it uses HTTP, not HTTPS.'
  },
  {
    type: 'EMAIL',
    display: `From: noreply@amazon.com\nSubject: Your order #112-8734521 has shipped\n\n"Track your package: amazon.com/track"`,
    question: 'Is this email safe or phishing?',
    answer: 'safe',
    explanation: 'This appears to be a legitimate Amazon shipping notification. The sender domain is amazon.com and the link goes to amazon.com — no red flags here.'
  },
  {
    type: 'EMAIL',
    display: `From: it-support@yourcompany-helpdesk.net\nSubject: Your password expires TODAY\n\n"Reset your company password immediately to avoid being locked out: [Click Here]"`,
    question: 'Is this email safe or phishing?',
    answer: 'phishing',
    explanation: 'Real IT departments use the company\'s own domain, not generic third-party domains. Urgency tactics ("TODAY", "locked out") are hallmarks of phishing attacks.'
  },
  {
    type: 'URL',
    display: 'https://github.com/login',
    question: 'Is this URL safe to click?',
    answer: 'safe',
    explanation: 'This is GitHub\'s actual login page. The domain is github.com with HTTPS. This is a legitimate URL.'
  },
  {
    type: 'MESSAGE',
    display: `"Congratulations! You've been selected as today's lucky winner. Claim your $500 gift card by providing your credit card details to verify your identity."`,
    question: 'Is this message safe or a scam?',
    answer: 'phishing',
    explanation: 'You can\'t win something you didn\'t enter. Legitimate prizes never require credit card verification. This is a classic advance-fee or credential-harvesting scam.'
  },
  {
    type: 'URL',
    display: 'https://accounts.google.com-secure-login.info/auth',
    question: 'Is this URL safe to click?',
    answer: 'phishing',
    explanation: 'The actual domain here is google.com-secure-login.info — NOT google.com. Attackers add trusted brand names before the real (malicious) domain to deceive users.'
  },
  {
    type: 'EMAIL',
    display: `From: no-reply@dropbox.com\nSubject: Your teammate shared a file with you\n\n"View shared file: dropbox.com/sh/xxxxx"`,
    question: 'Is this email safe or phishing?',
    answer: 'safe',
    explanation: 'The sender is dropbox.com and the link goes to dropbox.com — both are legitimate. This is a standard file-sharing notification from Dropbox.'
  },
  {
    type: 'MESSAGE',
    display: `"Hi, this is Microsoft Support. We detected a virus on your PC. Call us at +1-800-XXX-XXXX immediately to fix it before your data is destroyed."`,
    question: 'Is this message safe or a scam?',
    answer: 'phishing',
    explanation: 'Microsoft never proactively calls users about viruses. This is a tech support scam designed to get you to call a fake number where scammers will try to steal money or install malware.'
  }
];

let quizState = { current: 0, score: 0, answered: false };

document.getElementById('startQuiz').addEventListener('click', startQuiz);
document.getElementById('quizNextBtn').addEventListener('click', nextQuestion);
document.getElementById('retryQuiz').addEventListener('click', () => {
  document.getElementById('quizResult').style.display = 'none';
  document.getElementById('quizIntro').style.display = 'block';
});

function startQuiz() {
  quizState = { current: 0, score: 0, answered: false };
  document.getElementById('quizIntro').style.display = 'none';
  document.getElementById('quizPlay').style.display  = 'block';
  document.getElementById('quizResult').style.display = 'none';
  renderQuestion();
}

function renderQuestion() {
  const q     = QUIZ_QUESTIONS[quizState.current];
  const total = QUIZ_QUESTIONS.length;
  const idx   = quizState.current;

  document.getElementById('quizProgressLabel').textContent = `Question ${idx + 1} / ${total}`;
  document.getElementById('quizScoreLabel').textContent    = `Score: ${quizState.score}`;
  document.getElementById('quizProgressFill').style.width = ((idx / total) * 100) + '%';

  document.getElementById('quizQType').textContent    = q.type;
  document.getElementById('quizQDisplay').textContent = q.display;
  document.getElementById('quizQText').textContent    = q.question;

  const choices = document.getElementById('quizChoices');
  choices.innerHTML = `
    <button class="choice-btn" data-answer="safe"><i class="fas fa-check-circle"></i> Safe</button>
    <button class="choice-btn" data-answer="phishing"><i class="fas fa-skull-crossbones"></i> Phishing / Scam</button>
  `;

  document.getElementById('quizFeedback').style.display = 'none';
  document.getElementById('quizNextBtn').style.display  = 'none';
  quizState.answered = false;

  choices.querySelectorAll('.choice-btn').forEach(btn => {
    btn.addEventListener('click', () => handleAnswer(btn.dataset.answer));
  });
}

function handleAnswer(selected) {
  if (quizState.answered) return;
  quizState.answered = true;

  const q       = QUIZ_QUESTIONS[quizState.current];
  const correct = selected === q.answer;
  if (correct) quizState.score++;

  // Style buttons
  document.querySelectorAll('.choice-btn').forEach(btn => {
    btn.disabled = true;
    if (btn.dataset.answer === q.answer) btn.classList.add('correct');
    else if (btn.dataset.answer === selected && !correct) btn.classList.add('wrong');
  });

  // Feedback
  const fb = document.getElementById('quizFeedback');
  fb.className  = 'quiz-feedback ' + (correct ? 'correct' : 'wrong');
  fb.innerHTML  = `<strong>${correct ? '✓ Correct!' : '✗ Incorrect'}</strong><p>${q.explanation}</p>`;
  fb.style.display = 'block';

  document.getElementById('quizNextBtn').style.display = 'block';
}

function nextQuestion() {
  quizState.current++;
  if (quizState.current >= QUIZ_QUESTIONS.length) {
    showResult();
  } else {
    renderQuestion();
  }
}

function showResult() {
  document.getElementById('quizPlay').style.display   = 'none';
  document.getElementById('quizResult').style.display = 'block';

  const score = quizState.score;
  const total = QUIZ_QUESTIONS.length;
  const pct   = Math.round((score / total) * 100);

  let icon, title, desc;
  if (score <= 4)       { icon = '😅'; title = 'Beginner';     desc = 'Keep practising — phishing attackers rely on exactly these gaps. Review the tips in our Learn section!'; }
  else if (score <= 7)  { icon = '🧠'; title = 'Intermediate'; desc = 'Good instincts! You caught most of the scams but a few slipped past. Practice makes perfect.'; }
  else                  { icon = '🛡️'; title = 'Expert';       desc = 'Outstanding! You can spot even subtle phishing attempts. Share this quiz with your friends!'; }

  document.getElementById('resultIcon').textContent  = icon;
  document.getElementById('resultTitle').textContent = title;
  document.getElementById('resultDesc').textContent  = `You scored ${score}/${total} (${pct}%). ${desc}`;

  const bar = document.getElementById('resultScoreBar');
  bar.innerHTML = `<div class="result-score-fill" style="width:0%"></div>`;
  setTimeout(() => { bar.querySelector('.result-score-fill').style.width = pct + '%'; }, 100);
}


/* ══════════════════════════════
   C. HASH GENERATOR
══════════════════════════════ */
const hashInput = document.getElementById('hashInput');

hashInput.addEventListener('input', generateHashes);

function generateHashes() {
  const text = hashInput.value;
  if (!text) {
    document.getElementById('md5Out').textContent    = '—';
    document.getElementById('sha1Out').textContent   = '—';
    document.getElementById('sha256Out').textContent = '—';
    return;
  }
  document.getElementById('md5Out').textContent    = CryptoJS.MD5(text).toString();
  document.getElementById('sha1Out').textContent   = CryptoJS.SHA1(text).toString();
  document.getElementById('sha256Out').textContent = CryptoJS.SHA256(text).toString();
}

// Copy buttons
document.querySelectorAll('.copy-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = document.getElementById(btn.dataset.target);
    const text   = target.textContent;
    if (text === '—') return;
    navigator.clipboard.writeText(text).then(() => {
      btn.classList.add('copied');
      btn.innerHTML = '<i class="fas fa-check"></i>';
      setTimeout(() => {
        btn.classList.remove('copied');
        btn.innerHTML = '<i class="fas fa-copy"></i>';
      }, 1800);
    });
  });
});


/* ══════════════════════════════
   SUBSCRIBE FORM
══════════════════════════════ */
document.getElementById('subscribeForm').addEventListener('submit', e => {
  e.preventDefault();
  const email = document.getElementById('subEmail').value.trim();
  const note  = document.getElementById('subNote');
  if (!email) return;
  note.textContent = `✓ ${email} subscribed! Thanks for joining.`;
  note.style.color = 'var(--accent-g)';
  document.getElementById('subEmail').value = '';
  setTimeout(() => { note.textContent = ''; }, 5000);
});


/* ══════════════════════════════
   SMOOTH SCROLL FOR ANCHOR LINKS
══════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
  });
});
