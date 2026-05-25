/* ===========================
   CyberShield – script.js
   Multi-page safe version
   =========================== */

// ── API CONFIG ──────────────────────────────────────
const API_BASE = 'http://localhost:3000/api';

async function apiPost(endpoint, data) {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return await res.json();
  } catch (err) {
    return { success: false, message: 'Server unreachable – running in offline mode.' };
  }
}

async function apiGet(endpoint) {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`);
    return await res.json();
  } catch (err) {
    return { success: false, message: 'Server unreachable.' };
  }
}

// ── CHECK API HEALTH ────────────────────────────────
(async () => {
  const health = await apiGet('/health');
  const badge = document.querySelector('.hero-badge span:last-child, #api-status-text');
  if (health.success && badge) {
    badge.textContent = 'API Connected – Monitoring Active';
  }
})();

// ── NAVBAR ──────────────────────────────────────────
const navbar    = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('nav-links');

// Active link: match current filename
const currentFile = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-link').forEach(l => {
  const href = l.getAttribute('href');
  l.classList.toggle('active',
    href === currentFile || (currentFile === '' && href === 'index.html')
  );
});

window.addEventListener('scroll', () => {
  if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 40);
});

hamburger && hamburger.addEventListener('click', () => navLinks && navLinks.classList.toggle('open'));
navLinks && navLinks.querySelectorAll('.nav-link').forEach(l => {
  l.addEventListener('click', () => navLinks.classList.remove('open'));
});

// ── CLOCK (home page only) ──────────────────────────
const clockDisplay = document.getElementById('clock-display');
const clockDate    = document.getElementById('clock-date');
if (clockDisplay && clockDate) {
  const DAYS   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function updateClock() {
    const now = new Date();
    const h = String(now.getHours()).padStart(2,'0');
    const m = String(now.getMinutes()).padStart(2,'0');
    const s = String(now.getSeconds()).padStart(2,'0');
    clockDisplay.textContent = `${h}:${m}:${s}`;
    clockDate.textContent = `${DAYS[now.getDay()]}, ${MONTHS[now.getMonth()]} ${now.getDate()} ${now.getFullYear()}`;
  }
  updateClock();
  setInterval(updateClock, 1000);
}

// ── MATRIX CANVAS (home page only) ─────────────────
(function () {
  const canvas = document.getElementById('matrix-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, cols, drops;
  const chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホ';
  const fontSize = 14;
  function init() {
    w = canvas.width  = window.innerWidth;
    h = canvas.height = window.innerHeight;
    cols  = Math.floor(w / fontSize);
    drops = Array(cols).fill(1);
  }
  init();
  window.addEventListener('resize', init);
  function draw() {
    ctx.fillStyle = 'rgba(8,11,18,0.05)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#00f5d4';
    ctx.font = `${fontSize}px JetBrains Mono, monospace`;
    drops.forEach((y, i) => {
      const char = chars[Math.floor(Math.random() * chars.length)];
      ctx.fillText(char, i * fontSize, y * fontSize);
      if (y * fontSize > h && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    });
  }
  setInterval(draw, 60);
})();

// ── PASSWORD CHECKER (password.html only) ──────────
(function () {
  const passInput    = document.getElementById('password-input');
  if (!passInput) return; // not on this page — exit early

  const togglePass   = document.getElementById('toggle-password');
  const strengthFill = document.getElementById('strength-fill');
  const strengthLabel= document.getElementById('strength-label');
  const crackTimeEl  = document.getElementById('crack-time');
  const tipText      = document.getElementById('password-tip-text');

  const crits = {
    length: document.getElementById('crit-length'),
    upper:  document.getElementById('crit-upper'),
    lower:  document.getElementById('crit-lower'),
    number: document.getElementById('crit-number'),
    symbol: document.getElementById('crit-symbol'),
    long:   document.getElementById('crit-long'),
  };

  const CRACK_TIMES = [
    'Instantly','< 1 second','Seconds','Minutes',
    'Hours','Days','Weeks','Months','Years','Centuries','Millennia'
  ];

  function assessPassword(pwd) {
    const checks = {
      length: pwd.length >= 8,
      upper:  /[A-Z]/.test(pwd),
      lower:  /[a-z]/.test(pwd),
      number: /[0-9]/.test(pwd),
      symbol: /[^A-Za-z0-9]/.test(pwd),
      long:   pwd.length >= 12,
    };
    return { checks, score: Object.values(checks).filter(Boolean).length };
  }

  function getCrackTime(score) {
    const map = [0,0,1,3,5,6,7,8,9,10,10];
    return CRACK_TIMES[map[Math.min(score, 10)]];
  }

  const TIPS = [
    'Add uppercase letters to strengthen your password.',
    'Include numbers for extra security.',
    'Use special characters like !@#$ for maximum strength.',
    'Longer passwords are exponentially stronger.',
    'Great password! Remember to enable 2FA as well.',
    'Excellent! Consider using a password manager to store it safely.',
  ];

  passInput.addEventListener('input', () => {
    const pwd = passInput.value;

    if (!pwd) {
      if (strengthFill)  { strengthFill.style.width = '0'; strengthFill.style.background = ''; }
      if (strengthLabel) { strengthLabel.textContent = '—'; strengthLabel.style.color = ''; }
      if (crackTimeEl)   crackTimeEl.textContent = '—';
      if (tipText)       tipText.textContent = 'Start typing to see your password strength analysis.';
      Object.values(crits).forEach(el => el && el.classList.remove('met'));
      return;
    }

    const { checks, score } = assessPassword(pwd);

    // Criteria checkmarks
    Object.keys(crits).forEach(k => {
      if (crits[k]) crits[k].classList.toggle('met', checks[k]);
    });

    // Strength bar
    const pct = Math.min((score / 6) * 100, 100);
    if (strengthFill) strengthFill.style.width = pct + '%';

    const levels = [
      { label: 'Very Weak', color: '#ef4444' },
      { label: 'Weak',      color: '#f97316' },
      { label: 'Fair',      color: '#f59e0b' },
      { label: 'Good',      color: '#84cc16' },
      { label: 'Strong',    color: '#10b981' },
      { label: 'Excellent', color: '#00f5d4' },
    ];
    const lvl = levels[Math.min(Math.floor(score / 1.01), 5)];
    if (strengthFill)  strengthFill.style.background = lvl.color;
    if (strengthLabel) { strengthLabel.textContent = lvl.label; strengthLabel.style.color = lvl.color; }
    if (crackTimeEl)   crackTimeEl.textContent = getCrackTime(score);
    if (tipText)       tipText.textContent = TIPS[Math.min(score - 1, TIPS.length - 1)] || TIPS[0];
  });

  togglePass && togglePass.addEventListener('click', () => {
    const t = passInput.type === 'password' ? 'text' : 'password';
    passInput.type = t;
    togglePass.textContent = t === 'password' ? '👁' : '🙈';
  });
})();

// ── QUIZ (quiz.html only) ───────────────────────────
(function () {
  const startBtn = document.getElementById('start-quiz-btn');
  if (!startBtn) return; // not on this page — exit early

  const quizIntro    = document.getElementById('quiz-intro');
  const quizPanel    = document.getElementById('quiz-panel');
  const quizResult   = document.getElementById('quiz-result');
  const qCurrent     = document.getElementById('q-current');
  const qTotal       = document.getElementById('q-total');
  const quizQuestion = document.getElementById('quiz-question');
  const quizOptions  = document.getElementById('quiz-options');
  const quizFeedback = document.getElementById('quiz-feedback');
  const nextBtn      = document.getElementById('quiz-next-btn');
  const progressFill = document.getElementById('quiz-progress-fill');
  const scoreDisplay = document.getElementById('score-display');
  const resultGrade  = document.getElementById('result-grade');
  const resultMsg    = document.getElementById('result-message');
  const retryBtn     = document.getElementById('retry-quiz-btn');
  const ringFill     = document.getElementById('ring-fill');

  const questions = [
    { q: 'What is phishing?', options: ['A type of fishing sport','A cyber attack using deceptive emails or websites','A network monitoring tool','A type of encryption'], correct: 1, explanation: 'Phishing uses deceptive messages to steal sensitive information like passwords.' },
    { q: 'Which of these is the strongest password?', options: ['password123','MyDog2020','P@ssw0rd!','Tr0ub4dor&3#xKm'], correct: 3, explanation: 'Longer passwords with mixed characters are exponentially harder to crack.' },
    { q: 'What does VPN stand for?', options: ['Virtual Private Network','Verified Public Node','Virtual Protocol Number','Verified Private Network'], correct: 0, explanation: 'VPN encrypts internet traffic and hides your IP address for privacy.' },
    { q: 'Ransomware typically demands payment in:', options: ['Cash at a bank','Cryptocurrency','Credit card','Gift cards only'], correct: 1, explanation: 'Ransomware attackers prefer cryptocurrency because it is harder to trace.' },
    { q: 'What is two-factor authentication (2FA)?', options: ['Two passwords','A second form of verification beyond password','Two-step email confirmation','Double encryption'], correct: 1, explanation: '2FA adds a second verification layer, making accounts far harder to compromise.' },
    { q: 'Which action is MOST risky on public Wi-Fi?', options: ['Browsing news sites','Online banking without VPN','Watching YouTube','Reading emails via HTTPS'], correct: 1, explanation: 'Online banking on public Wi-Fi without a VPN exposes your financial data.' },
    { q: 'Social engineering attacks primarily exploit:', options: ['Software vulnerabilities','Human psychology and trust','Hardware flaws','Network protocols'], correct: 1, explanation: 'Social engineering manipulates people rather than systems.' },
    { q: 'A firewall is used to:', options: ['Speed up internet','Monitor and filter network traffic','Encrypt files','Back up data'], correct: 1, explanation: 'Firewalls filter incoming/outgoing traffic based on security rules.' },
    { q: 'Which is a sign of a phishing email?', options: ['Sent from a known colleague','Contains spelling errors and urgent calls to action','Arrives during business hours','Has a proper signature'], correct: 1, explanation: 'Poor spelling, urgency, and suspicious links are common phishing indicators.' },
    { q: 'How often should you update your passwords?', options: ['Never, once set is enough','Every 10 years','Regularly, especially after data breaches','Only when you forget them'], correct: 2, explanation: 'Updating passwords regularly and after breaches reduces your risk exposure.' },
  ];

  let currentQ = 0, score = 0, answered = false;
  if (qTotal) qTotal.textContent = questions.length;

  function loadQuestion() {
    answered = false;
    const q = questions[currentQ];
    if (qCurrent)     qCurrent.textContent = currentQ + 1;
    if (progressFill) progressFill.style.width = `${(currentQ / questions.length) * 100}%`;
    if (quizQuestion) quizQuestion.textContent = q.q;
    if (quizOptions)  quizOptions.innerHTML = '';
    if (quizFeedback) { quizFeedback.className = 'quiz-feedback hidden'; quizFeedback.textContent = ''; }
    if (nextBtn)      nextBtn.classList.add('hidden');

    q.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option';
      btn.textContent = opt;
      btn.id = `quiz-opt-${i}`;
      btn.addEventListener('click', () => selectAnswer(i, btn));
      quizOptions && quizOptions.appendChild(btn);
    });
  }

  function selectAnswer(idx, btn) {
    if (answered) return;
    answered = true;
    const q = questions[currentQ];
    document.querySelectorAll('.quiz-option').forEach(b => b.disabled = true);

    if (idx === q.correct) {
      score++;
      btn.classList.add('correct');
      if (quizFeedback) { quizFeedback.className = 'quiz-feedback correct-fb'; quizFeedback.textContent = '✅ Correct! ' + q.explanation; }
    } else {
      btn.classList.add('wrong');
      const correctBtn = document.querySelectorAll('.quiz-option')[q.correct];
      if (correctBtn) correctBtn.classList.add('correct');
      if (quizFeedback) { quizFeedback.className = 'quiz-feedback wrong-fb'; quizFeedback.textContent = '❌ Incorrect. ' + q.explanation; }
    }

    if (nextBtn) { nextBtn.classList.remove('hidden'); nextBtn.textContent = currentQ === questions.length - 1 ? 'See Results' : 'Next →'; }
  }

  nextBtn && nextBtn.addEventListener('click', () => {
    currentQ++;
    if (currentQ < questions.length) {
      loadQuestion();
    } else {
      showResults();
    }
  });

  async function showResults() {
    if (quizPanel)    quizPanel.classList.add('hidden');
    if (quizResult)   quizResult.classList.remove('hidden');
    if (scoreDisplay) scoreDisplay.textContent = score;

    if (ringFill) {
      const offset = 314 - ((score / questions.length) * 314);
      setTimeout(() => { ringFill.style.strokeDashoffset = offset; }, 100);
    }

    const grades = [
      { min: 9, grade: 'Expert 🏆',       msg: 'Outstanding! You have excellent cyber security knowledge.' },
      { min: 7, grade: 'Advanced 🥈',     msg: "Great work! You're well-prepared against most cyber threats." },
      { min: 5, grade: 'Intermediate 🥉', msg: 'Good effort! Review the threat types to strengthen your knowledge.' },
      { min: 0, grade: 'Beginner 📚',     msg: 'Keep learning! Explore our Threats and Tools sections to improve.' },
    ];
    const g = grades.find(gr => score >= gr.min);
    if (resultGrade) resultGrade.textContent = g.grade;
    if (resultMsg)   resultMsg.textContent   = g.msg;

    // Save score to backend
    const saveRes = await apiPost('/quiz/submit', { score, totalQuestions: questions.length, guestName: 'Guest' });
    if (saveRes.success) console.log('✅ Score saved:', saveRes.data?.quizScore?.grade);

    // Show leaderboard
    const lbRes = await apiGet('/quiz/leaderboard?limit=5');
    if (lbRes.success && lbRes.data?.leaderboard?.length > 0 && quizResult) {
      const lb = lbRes.data.leaderboard;
      let html = '<div class="leaderboard-mini"><h4>🏆 Top Scores</h4><ol>';
      lb.forEach(e => { html += `<li><span class="lb-name">${e.name}</span><span class="lb-score">${e.score}/${e.total}</span></li>`; });
      html += '</ol></div>';
      const existing = quizResult.querySelector('.leaderboard-mini');
      if (existing) existing.remove();
      const retryBtnEl = document.getElementById('retry-quiz-btn');
      if (retryBtnEl) retryBtnEl.insertAdjacentHTML('beforebegin', html);
    }
  }

  startBtn.addEventListener('click', () => {
    if (quizIntro) quizIntro.classList.add('hidden');
    if (quizPanel) quizPanel.classList.remove('hidden');
    currentQ = 0; score = 0;
    loadQuestion();
  });

  retryBtn && retryBtn.addEventListener('click', () => {
    if (quizResult) quizResult.classList.add('hidden');
    if (quizPanel)  quizPanel.classList.remove('hidden');
    if (ringFill)   ringFill.style.strokeDashoffset = 314;
    currentQ = 0; score = 0;
    loadQuestion();
  });
})();

// ── CONTACT FORM (contact.html only) ───────────────
(function () {
  const feedbackForm = document.getElementById('feedback-form');
  if (!feedbackForm) return; // not on this page — exit early

  const formSuccess  = document.getElementById('form-success');
  const resetFormBtn = document.getElementById('reset-form-btn');

  function showError(id, msg) {
    const el = document.getElementById(id);
    if (el) el.textContent = msg;
  }
  function clearErrors() {
    ['err-name','err-email','err-message'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = '';
    });
  }

  feedbackForm.addEventListener('submit', async e => {
    e.preventDefault();
    clearErrors();
    const name    = document.getElementById('contact-name')?.value.trim() || '';
    const email   = document.getElementById('contact-email')?.value.trim() || '';
    const subject = document.getElementById('contact-subject')?.value || 'feedback';
    const message = document.getElementById('contact-message')?.value.trim() || '';
    let valid = true;

    if (!name)    { showError('err-name', 'Please enter your name.'); valid = false; }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError('err-email', 'Please enter a valid email.'); valid = false; }
    if (!message || message.length < 10) { showError('err-message', 'Message must be at least 10 characters.'); valid = false; }
    if (!valid) return;

    const submitBtn = document.getElementById('submit-feedback-btn');
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending…'; }

    const result = await apiPost('/feedback', { name, email, subject, message });

    if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Send Message'; }

    const isOffline = result.message?.includes('unreachable');
    if (result.success || isOffline) {
      feedbackForm.classList.add('hidden');
      if (formSuccess) formSuccess.classList.remove('hidden');
    } else {
      showError('err-message', result.message || 'Submission failed. Please try again.');
    }
  });

  resetFormBtn && resetFormBtn.addEventListener('click', () => {
    feedbackForm.reset();
    clearErrors();
    feedbackForm.classList.remove('hidden');
    if (formSuccess) formSuccess.classList.add('hidden');
  });
})();

// ── SCROLL ANIMATIONS ───────────────────────────────
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.opacity = '1';
      e.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll(
  '.threat-card, .tool-card, .password-card, .password-info-panel, .contact-form-card, .contact-info-panel, .feature-card, .home-stat-card'
).forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(24px)';
  el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  observer.observe(el);
});
