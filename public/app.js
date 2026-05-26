'use strict';

// ── Constants ──────────────────────────────────────────────────────────────
const ARCHETYPES = [
  { icon: '🌑', name: '黑暗的自己',   label: '陰影 Shadow',         value: '陰影' },
  { icon: '🌙', name: '神秘女性',     label: '阿尼瑪 Anima',        value: '阿尼瑪' },
  { icon: '☀️', name: '神秘男性',     label: '阿尼姆斯 Animus',     value: '阿尼姆斯' },
  { icon: '⭐', name: '指引長者',     label: '智慧老人',             value: '智慧老人' },
  { icon: '🌊', name: '母性存在',     label: '大母神',               value: '大母神' },
  { icon: '⚡', name: '克服考驗',     label: '英雄 Hero',            value: '英雄' },
  { icon: '🃏', name: '搗亂角色',     label: '騙子 Trickster',      value: '騙子' },
  { icon: '✨', name: '神聖圓滿',     label: '自性 Self',            value: '自性' },
  { icon: '🎭', name: '社會角色',     label: '人格面具 Persona',    value: '人格面具' },
  { icon: '🌱', name: '年幼的自己',   label: '神聖孩童',             value: '神聖孩童' },
];

const EMOTIONS = ['恐懼', '平靜', '喜悅', '憤怒', '悲傷', '困惑', '神聖感', '焦慮', '好奇'];

const ANALYSIS_LABELS = {
  symbol_analysis:      '象徵解讀',
  archetype_commentary: '原型動力',
  shadow_work:          '陰影整合',
  individuation_stage:  '個體化歷程',
  psyche_state:         '心理狀態',
};

// ── State ──────────────────────────────────────────────────────────────────
const selectedArchetypes = new Set();
const selectedEmotions   = new Set();

// ── Star Field ─────────────────────────────────────────────────────────────
function initStarField() {
  const canvas = document.getElementById('stars');
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const COUNT = Math.min(Math.floor(window.innerWidth * window.innerHeight / 5500), 260);
  const stars = Array.from({ length: COUNT }, () => ({
    x:  Math.random() * canvas.width,
    y:  Math.random() * canvas.height,
    r:  Math.random() * 1.1 + 0.2,
    vx: (Math.random() - 0.5) * 0.08,
    vy: -(Math.random() * 0.12 + 0.04),
    baseOpacity: Math.random() * 0.7 + 0.25,
    phase: Math.random() * Math.PI * 2,
    twinkle: Math.random() * 0.04 + 0.012,
    hue: Math.random() < 0.15 ? 270 : (Math.random() < 0.5 ? 220 : 200),
  }));

  // Occasional "shooting star" meteors
  const meteors = [];
  function spawnMeteor() {
    if (meteors.length < 2 && Math.random() < 0.003) {
      meteors.push({
        x: Math.random() * canvas.width,
        y: -10,
        vx: 3 + Math.random() * 4,
        vy: 2 + Math.random() * 3,
        life: 1,
        decay: 0.02 + Math.random() * 0.02,
        len: 60 + Math.random() * 80,
      });
    }
  }

  let t = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    t++;

    stars.forEach(s => {
      const twinkle = 0.55 + 0.45 * Math.sin(t * s.twinkle + s.phase);
      const opacity = s.baseOpacity * twinkle;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${s.hue},70%,90%,${opacity})`;
      ctx.fill();
      s.x += s.vx; s.y += s.vy;
      if (s.y < -2)               { s.y = canvas.height + 2; s.x = Math.random() * canvas.width; }
      if (s.x < -2)               { s.x = canvas.width + 2; }
      if (s.x > canvas.width + 2) { s.x = -2; }
    });

    spawnMeteor();
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * m.len / m.vy, m.y - m.len);
      grad.addColorStop(0, `rgba(200,190,255,${m.life * 0.8})`);
      grad.addColorStop(1, 'rgba(200,190,255,0)');
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.vx * m.len / m.vy, m.y - m.len);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      m.x += m.vx; m.y += m.vy; m.life -= m.decay;
      if (m.life <= 0) meteors.splice(i, 1);
    }

    requestAnimationFrame(draw);
  }
  draw();
}

// ── Toast ──────────────────────────────────────────────────────────────────
function showToast(msg, type = 'info') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `toast${type === 'error' ? ' error' : ''}`;
  el.classList.add('show');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove('show'), 3200);
}

// ── Tabs ───────────────────────────────────────────────────────────────────
function initTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      document.querySelectorAll('.tab-content').forEach(s => s.classList.remove('active'));
      document.getElementById(`tab-${tab}`).classList.add('active');

      if (tab === 'journal')  loadJournal();
      if (tab === 'insights') loadInsights();
    });
  });
}

// ── Archetype Cards ────────────────────────────────────────────────────────
function initArchetypeCards() {
  const grid = document.getElementById('archetype-grid');
  ARCHETYPES.forEach(a => {
    const card = document.createElement('div');
    card.className = 'archetype-card';
    card.dataset.value = a.value;
    card.innerHTML = `
      <span class="archetype-icon">${a.icon}</span>
      <span class="archetype-name">${a.name}</span>
      <span class="archetype-label">${a.label}</span>
    `;
    card.addEventListener('click', () => {
      if (selectedArchetypes.has(a.value)) {
        selectedArchetypes.delete(a.value);
        card.classList.remove('selected');
      } else {
        selectedArchetypes.add(a.value);
        card.classList.add('selected');
      }
    });
    grid.appendChild(card);
  });
}

// ── Emotion Tags ───────────────────────────────────────────────────────────
function initEmotionTags() {
  const container = document.getElementById('emotion-tags');
  EMOTIONS.forEach(e => {
    const tag = document.createElement('span');
    tag.className = 'emotion-tag';
    tag.textContent = e;
    tag.addEventListener('click', () => {
      if (selectedEmotions.has(e)) {
        selectedEmotions.delete(e);
        tag.classList.remove('selected');
      } else {
        selectedEmotions.add(e);
        tag.classList.add('selected');
      }
    });
    container.appendChild(tag);
  });
}

// ── Form ───────────────────────────────────────────────────────────────────
function initForm() {
  // Set today's date
  const dateEl = document.getElementById('dream-date');
  dateEl.value = new Date().toISOString().slice(0, 10);

  document.getElementById('dream-form').addEventListener('submit', async e => {
    e.preventDefault();

    const content = document.getElementById('dream-content').value.trim();
    const title   = document.getElementById('dream-title').value.trim();
    const date    = document.getElementById('dream-date').value;

    const errEl = document.getElementById('form-error');
    if (!content || !title || !date) {
      errEl.textContent = '請填寫日期、標題與夢境內容。';
      errEl.classList.remove('hidden');
      return;
    }
    errEl.classList.add('hidden');

    const btn     = document.getElementById('submit-btn');
    const btnText = document.getElementById('submit-text');
    btn.disabled  = true;
    btnText.textContent = '✦ 分析中，請稍候…';

    try {
      const payload = {
        date,
        title,
        content,
        waking_feeling: document.getElementById('waking-feeling').value.trim(),
        symbols:        document.getElementById('dream-symbols').value.trim(),
        roles:          [...selectedArchetypes],
        emotions:       [...selectedEmotions],
      };

      const res  = await fetch('/api/analyze', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(payload),
      });
      if (!res.ok) throw new Error((await res.json()).error || '分析失敗');
      const { analysis } = await res.json();

      renderAnalysis(analysis);
      showToast('夢境分析完成 ✦');
    } catch (err) {
      errEl.textContent = `錯誤：${err.message}`;
      errEl.classList.remove('hidden');
      showToast(err.message, 'error');
    } finally {
      btn.disabled = false;
      btnText.textContent = '✦ 開始分析';
    }
  });
}

// ── Render Analysis ────────────────────────────────────────────────────────
function renderAnalysis(a) {
  const container = document.getElementById('analysis-result');
  container.classList.remove('hidden');
  container.innerHTML = '';

  const divider = document.createElement('hr');
  divider.className = 'analysis-divider';
  container.appendChild(divider);

  // Header — core theme
  const header = document.createElement('div');
  header.className = 'analysis-header';
  header.innerHTML = `
    <p class="analysis-label">✦ 夢境核心主題 ✦</p>
    <p class="core-theme-text">${escHtml(a.core_theme || '')}</p>
  `;
  container.appendChild(header);

  // Grid of analysis fields
  const grid = document.createElement('div');
  grid.className = 'analysis-grid';

  Object.entries(ANALYSIS_LABELS).forEach(([key, label]) => {
    if (!a[key]) return;
    const item = document.createElement('div');
    item.className = 'analysis-item';
    item.innerHTML = `
      <div class="analysis-item-label">${label}</div>
      <div class="analysis-item-text">${escHtml(a[key])}</div>
    `;
    grid.appendChild(item);
  });

  // Reflection question spans full width
  if (a.reflection_question) {
    const ref = document.createElement('div');
    ref.className = 'analysis-item reflection-card';
    ref.innerHTML = `
      <div class="reflection-prefix">✦ 深思問題 ✦</div>
      <p class="reflection-text">${escHtml(a.reflection_question)}</p>
    `;
    grid.appendChild(ref);
  }

  container.appendChild(grid);
  container.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ── Journal ────────────────────────────────────────────────────────────────
async function loadJournal() {
  const container = document.getElementById('dream-journal');
  container.innerHTML = '<div class="loading-state"><span class="loading-ring"></span><p>載入中…</p></div>';
  try {
    const dreams = await apiFetch('/api/dreams');
    renderJournal(dreams, container);
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><span class="empty-icon">◎</span><p class="empty-text">載入失敗：${escHtml(err.message)}</p></div>`;
  }
}

function renderJournal(dreams, container) {
  if (!dreams.length) {
    container.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">🌙</span>
        <p class="empty-text">尚無夢境記錄，去記錄你的第一個夢吧。</p>
      </div>`;
    return;
  }

  container.innerHTML = '';
  dreams.forEach(d => container.appendChild(buildDreamEntry(d)));
}

function buildDreamEntry(d) {
  const roles    = safeParseJSON(d.roles,    []);
  const emotions = safeParseJSON(d.emotions, []);
  const analysis = safeParseJSON(d.analysis_json, {});

  const entry = document.createElement('div');
  entry.className = 'dream-entry glass';
  entry.innerHTML = `
    <div class="dream-entry-header">
      <span class="dream-date-badge">${d.date}</span>
      <div class="dream-meta">
        <div class="dream-entry-title">${escHtml(d.title)}</div>
        <div class="tag-row">
          ${emotions.map(e => `<span class="mini-tag emotion">${escHtml(e)}</span>`).join('')}
          ${roles.map(r => `<span class="mini-tag archetype">${escHtml(r)}</span>`).join('')}
        </div>
      </div>
      <div class="dream-actions">
        <span class="expand-icon">▾</span>
        <button class="btn-delete" data-id="${d.id}">刪除</button>
      </div>
    </div>
    <div class="dream-entry-body">
      ${d.content ? `<div class="entry-field"><div class="entry-field-label">夢境內容</div><div class="entry-field-text">${escHtml(d.content)}</div></div>` : ''}
      ${d.waking_feeling ? `<div class="entry-field"><div class="entry-field-label">清醒後感受</div><div class="entry-field-text">${escHtml(d.waking_feeling)}</div></div>` : ''}
      ${d.symbols ? `<div class="entry-field"><div class="entry-field-label">象徵物</div><div class="entry-field-text">${escHtml(d.symbols)}</div></div>` : ''}
      ${renderAnalysisSub(analysis)}
    </div>
  `;

  // Expand toggle
  entry.querySelector('.dream-entry-header').addEventListener('click', evt => {
    if (evt.target.closest('.btn-delete')) return;
    entry.classList.toggle('expanded');
  });

  // Delete
  entry.querySelector('.btn-delete').addEventListener('click', async evt => {
    evt.stopPropagation();
    if (!confirm('確定要刪除這筆夢境記錄嗎？')) return;
    try {
      await apiFetch(`/api/dreams/${d.id}`, { method: 'DELETE' });
      entry.remove();
      showToast('已刪除 ✦');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  return entry;
}

function renderAnalysisSub(a) {
  if (!a || !a.core_theme) return '';
  const items = Object.entries(ANALYSIS_LABELS)
    .filter(([k]) => a[k])
    .map(([k, label]) => `
      <div class="analysis-sub-item">
        <div class="sub-item-label">${label}</div>
        <div class="sub-item-text">${escHtml(a[k])}</div>
      </div>`)
    .join('');
  const ref = a.reflection_question
    ? `<div class="analysis-sub-item sub-reflection">
        <div class="sub-item-label">深思問題</div>
        <div class="sub-item-text">${escHtml(a.reflection_question)}</div>
       </div>`
    : '';
  return `
    <div class="entry-field">
      <div class="entry-field-label">榮格分析</div>
      <div class="entry-field-text" style="margin-bottom:6px"><strong>${escHtml(a.core_theme || '')}</strong></div>
      <div class="analysis-sub-grid">${items}${ref}</div>
    </div>`;
}

// ── Insights ───────────────────────────────────────────────────────────────
async function loadInsights() {
  try {
    const dreams = await apiFetch('/api/dreams');
    computeStats(dreams);
    renderBarChart('emotion-chart',   computeFrequency(dreams, 'emotions'), false);
    renderBarChart('archetype-chart', computeFrequency(dreams, 'roles'),    true);
    renderThemes(dreams);
  } catch (err) {
    showToast('無法載入洞察資料', 'error');
  }
}

function computeFrequency(dreams, field) {
  const counts = {};
  dreams.forEach(d => {
    const arr = safeParseJSON(d[field], []);
    arr.forEach(v => { counts[v] = (counts[v] || 0) + 1; });
  });
  return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}

function computeStats(dreams) {
  document.getElementById('stat-total').textContent = dreams.length || '—';

  const emotions   = computeFrequency(dreams, 'emotions');
  const archetypes = computeFrequency(dreams, 'roles');

  document.getElementById('stat-top-emotion').textContent =
    emotions.length   ? emotions[0][0]   : '—';
  document.getElementById('stat-top-archetype').textContent =
    archetypes.length ? archetypes[0][0] : '—';
}

function renderBarChart(id, entries, useTeal) {
  const container = document.getElementById(id);
  if (!entries.length) {
    container.innerHTML = '<p style="color:var(--text-3);font-size:.84rem">尚無資料</p>';
    return;
  }
  const max = entries[0][1];
  container.innerHTML = entries.slice(0, 8).map(([label, count]) => `
    <div class="bar-item">
      <span class="bar-label">${escHtml(label)}</span>
      <div class="bar-track">
        <div class="bar-fill${useTeal ? ' teal' : ''}" style="width:${Math.round(count / max * 100)}%"></div>
      </div>
      <span class="bar-count">${count}</span>
    </div>
  `).join('');
}

function renderThemes(dreams) {
  const el = document.getElementById('themes-list');
  if (!dreams.length) {
    el.innerHTML = '<p style="color:var(--text-3);font-size:.84rem">尚無記錄</p>';
    return;
  }
  el.innerHTML = dreams.map(d => {
    const a = safeParseJSON(d.analysis_json, {});
    const theme = a.core_theme || '（尚未分析）';
    return `
      <div class="theme-item">
        <span class="theme-date">${d.date}</span>
        <span class="theme-text">${escHtml(d.title)} — ${escHtml(theme)}</span>
      </div>`;
  }).join('');
}

// ── Overall Insights ───────────────────────────────────────────────────────
function initInsightsBtn() {
  document.getElementById('generate-insights-btn').addEventListener('click', async () => {
    const btn     = document.getElementById('generate-insights-btn');
    const btnText = document.getElementById('insights-btn-text');
    btn.disabled  = true;
    btnText.textContent = '◎ 分析中…';

    try {
      const dreams = await apiFetch('/api/dreams');
      if (!dreams.length) {
        showToast('請先記錄至少一個夢境', 'error');
        return;
      }
      const { analysis } = await apiFetch('/api/insights', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ dreams }),
      });
      renderOverallAnalysis(analysis);
      showToast('整體分析完成 ◎');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      btn.disabled = false;
      btnText.textContent = '◎ 生成整體心理狀態分析';
    }
  });
}

const OVERALL_LABELS = {
  overall_state:        '整體心理狀態',
  dominant_dynamic:     '主要心理動力',
  shadow_pattern:       '陰影模式',
  individuation_insight:'個體化洞見',
  suggestion:           '具體建議',
};

function renderOverallAnalysis(a) {
  const container = document.getElementById('overall-analysis');
  container.classList.remove('hidden');
  container.innerHTML = `
    <div class="glass overall-card">
      <h3 class="section-title" style="margin-bottom:20px">整體心理狀態分析</h3>
      ${Object.entries(OVERALL_LABELS).map(([k, label]) => a[k] ? `
        <div class="overall-section">
          <div class="overall-section-title">${label}</div>
          <div class="overall-section-text">${escHtml(a[k])}</div>
        </div>` : '').join('')}
    </div>`;
  container.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ── Helpers ────────────────────────────────────────────────────────────────
async function apiFetch(url, opts = {}) {
  const res = await fetch(url, opts);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `HTTP ${res.status}`);
  }
  return res.json();
}

function safeParseJSON(str, fallback) {
  try { return JSON.parse(str); } catch { return fallback; }
}

function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ── Boot ───────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initStarField();
  initTabs();
  initArchetypeCards();
  initEmotionTags();
  initForm();
  initInsightsBtn();
});
