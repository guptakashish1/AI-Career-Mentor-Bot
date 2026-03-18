// ── Auth helpers ──────────────────────────────────────────────
function show(panelId) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.getElementById(panelId).classList.add('active');
  clearAlert();
}

function showAlert(msg, type = 'error') {
  const el = document.getElementById('alert');
  el.textContent = msg;
  el.className = `alert ${type}`;
}

function clearAlert() {
  const el = document.getElementById('alert');
  el.className = 'alert';
  el.textContent = '';
}

function logout() {
  localStorage.removeItem('currentUser');
  sessionStorage.removeItem('currentUser');
  document.getElementById('app-screen').classList.add('hidden');
  document.getElementById('auth-screen').style.display = 'flex';
}

// ── Boot ──────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  const stored = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
  if (stored) {
    bootApp(JSON.parse(stored));
  }
});

function bootApp(user) {
  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('app-screen').classList.remove('hidden');
  document.getElementById('user-label').textContent = `👤 ${user.name} · ${user.role}`;

  // Pre-select role from profile
  const roleSelect = document.getElementById('role-select');
  if (user.role) {
    for (let opt of roleSelect.options) {
      if (opt.value === user.role) { opt.selected = true; break; }
    }
  }
}

// ── Login ─────────────────────────────────────────────────────
document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('l-email').value;
  const password = document.getElementById('l-pass').value;
  const remember = document.getElementById('remember').checked;

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (!res.ok) { showAlert(data.error); return; }

    const storage = remember ? localStorage : sessionStorage;
    storage.setItem('currentUser', JSON.stringify(data.user));
    showAlert('Login successful! Loading...', 'success');
    setTimeout(() => bootApp(data.user), 800);
  } catch {
    showAlert('Server error. Please try again.');
  }
});

// ── Signup ────────────────────────────────────────────────────
document.getElementById('signupForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('s-name').value;
  const email = document.getElementById('s-email').value;
  const role = document.getElementById('s-role').value;
  const password = document.getElementById('s-pass').value;
  const confirm = document.getElementById('s-confirm').value;

  if (password !== confirm) { showAlert('Passwords do not match!'); return; }

  try {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role })
    });
    const data = await res.json();

    if (!res.ok) { showAlert(data.error); return; }

    showAlert('Account created! Please login.', 'success');
    setTimeout(() => show('login-panel'), 1200);
  } catch {
    showAlert('Server error. Please try again.');
  }
});

// ── Forgot Password ───────────────────────────────────────────
document.getElementById('forgotForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('f-email').value;

  try {
    const res = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    const data = await res.json();

    if (!res.ok) { showAlert(data.error); return; }
    showAlert(data.message, 'success');
  } catch {
    showAlert('Server error. Please try again.');
  }
});

// ── Interview Logic ───────────────────────────────────────────
let questions = [];
let currentIndex = 0;

document.getElementById('start-btn').addEventListener('click', async () => {
  const apiKey = document.getElementById('api-key').value.trim();
  const role = document.getElementById('role-select').value;

  if (!apiKey) { alert('Please enter your OpenAI API key'); return; }
  if (!role)   { alert('Please select a role'); return; }

  // Store API key in session for evaluate calls
  sessionStorage.setItem('apiKey', apiKey);

  const btn = document.getElementById('start-btn');
  btn.textContent = 'Generating...';
  btn.disabled = true;

  try {
    const res = await fetch('/api/questions/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role })
    });
    const data = await res.json();

    if (!res.ok) { alert(data.error); return; }

    questions = data.questions;
    currentIndex = 0;

    document.getElementById('setup-screen').classList.add('hidden');
    document.getElementById('interview-screen').classList.remove('hidden');
    document.getElementById('role-badge').textContent = `🎯 ${role}`;

    renderQuestion();
  } catch (err) {
    alert('Failed to generate questions: ' + err.message);
  } finally {
    btn.textContent = 'Generate Questions';
    btn.disabled = false;
  }
});

function renderQuestion() {
  if (currentIndex >= questions.length) {
    alert('🎉 Interview complete! Great job!');
    endInterview();
    return;
  }

  const q = questions[currentIndex];

  // Progress
  const pct = ((currentIndex) / questions.length) * 100;
  document.getElementById('progress-fill').style.width = pct + '%';
  document.getElementById('progress-label').textContent = `${currentIndex + 1} / ${questions.length}`;

  // Type badge
  const typeBadge = document.getElementById('q-type-badge');
  typeBadge.textContent = q.type.replace('_', ' ');
  typeBadge.className = `type-badge ${q.type}`;

  // Difficulty badge
  const diffBadge = document.getElementById('q-difficulty');
  diffBadge.textContent = q.difficulty;
  diffBadge.className = `diff-badge ${q.difficulty}`;

  document.getElementById('q-number').textContent = `Q${currentIndex + 1} of ${questions.length}`;
  document.getElementById('question-text').textContent = q.question;

  // Hint
  const hintEl = document.getElementById('q-hint');
  hintEl.textContent = '💡 ' + (q.hint || '');
  hintEl.classList.add('hidden');

  // Reset
  document.getElementById('answer-input').value = '';
  document.getElementById('evaluation-box').classList.add('hidden');
}

// Show hint
document.getElementById('hint-btn').addEventListener('click', () => {
  document.getElementById('q-hint').classList.toggle('hidden');
});

// Evaluate
document.getElementById('evaluate-btn').addEventListener('click', async () => {
  const answer = document.getElementById('answer-input').value.trim();
  if (!answer) { alert('Please write your answer first'); return; }

  const q = questions[currentIndex];
  const stored = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
  const user = stored ? JSON.parse(stored) : {};

  const loading = document.getElementById('loading');
  const evalBox = document.getElementById('evaluation-box');
  loading.classList.remove('hidden');
  evalBox.classList.add('hidden');

  try {
    const res = await fetch('/api/questions/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: user.role || '', question: q.question, answer, type: q.type })
    });
    const data = await res.json();

    if (!res.ok) { alert(data.error); return; }

    renderEvaluation(data);
    evalBox.classList.remove('hidden');
  } catch (err) {
    alert('Evaluation failed: ' + err.message);
  } finally {
    loading.classList.add('hidden');
  }
});

function renderEvaluation(ev) {
  const scoreClass = ev.score >= 8 ? 'score-high' : ev.score >= 5 ? 'score-medium' : 'score-low';
  const toneClass  = `tone-${ev.tone}`;

  document.getElementById('eval-content').innerHTML = `
    <div class="score-row">
      <div class="score-circle ${scoreClass}">${ev.score}/10</div>
      <span class="tone-badge ${toneClass}">Tone: ${ev.tone || 'N/A'}</span>
    </div>
    <div class="eval-section">
      <h4>✅ Strengths</h4>
      <ul>${(ev.strengths || []).map(s => `<li>${s}</li>`).join('')}</ul>
    </div>
    <div class="eval-section">
      <h4>📈 Areas to Improve</h4>
      <ul>${(ev.improvements || []).map(i => `<li>${i}</li>`).join('')}</ul>
    </div>
    <div class="eval-section">
      <h4>💡 Suggested Answer</h4>
      <div class="suggested-answer">${ev.suggestedAnswer || ''}</div>
    </div>
    <div class="eval-section">
      <h4>📝 Overall Feedback</h4>
      <p style="color:#444;font-size:.92rem;line-height:1.6">${ev.overallFeedback || ''}</p>
    </div>`;
}

// Next question
document.getElementById('next-btn').addEventListener('click', () => {
  currentIndex++;
  renderQuestion();
});

// End interview
document.getElementById('end-btn').addEventListener('click', endInterview);

function endInterview() {
  if (confirm('End the interview session?')) {
    questions = [];
    currentIndex = 0;
    document.getElementById('interview-screen').classList.add('hidden');
    document.getElementById('setup-screen').classList.remove('hidden');
  }
}
