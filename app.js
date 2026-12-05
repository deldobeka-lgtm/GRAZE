// GRAZE Zero-Scroll App Controller: Navigation, version.json loader, Magnetic CTA, Dossier & Interactive Previews
(() => {
  const FALLBACK_VERSION = {
    version: 'v1.0.0',
    release_date: '2026-12-04',
    platform: 'Windows x64 · Java 21',
    file_size: '24.8 MB',
    download_url: 'https://github.com/your-username/graze/releases/latest/download/GRAZE-v1.0.0-win64.zip',
    releases_url: 'https://github.com/your-username/graze/releases',
    changelog: [
      {
        version: 'v1.0.0',
        date: '2026-12-04',
        tag: 'RELEASE',
        title: 'Система 10 персонажей, прокачка и строгий минимализм',
        changes: [
          { type: 'NEW', text: 'Добавлено 10 уникальных персонажей (Вектор, Монолит, Маяк, Фантом, Призма, Атом, Импульс, Эгида, Гравитон, Глитч) со своими пассивками и способностями Z / X.' },
          { type: 'NEW', text: 'Линейная прокачка 1→5 без энергии: +1 очко за каждую новую арену со строгим анти-дюпом (maxArenaReached) и правилом «КД тикает после окончания действия».' },
          { type: 'NEW', text: '5 переназначаемых слотов под способности в настройках управления и компактный нижний HUD прокачки на клавиши 1–4.' },
          { type: 'SYS', text: 'Полный отказ от жидкой физики капель: все игроки — идеально чёткие геометрические круги со 100% совпадением визуала и хитбокса.' }
        ]
      },
      {
        version: 'v0.9.5',
        date: '2026-11-26',
        tag: 'BETA',
        title: '10 локаций, локальные профили и Radmin VPN',
        changes: [
          { type: 'NEW', text: 'Добавлено 10 уникальных карт со своими механиками: от Обсидианового пути и Затмения до Стеклянного лабиринта и Бездны.' },
          { type: 'NEW', text: 'Интерактивная комната голосования за карту в лобби с 3-секундной рулеткой при ничьей.' },
          { type: 'NEW', text: 'Локальные профили при запуске (profiles.json), рекорды по каждой карте и достижения.' },
          { type: 'FIX', text: 'Автоматический поиск всех сетевых интерфейсов (включая 26.x.x.x Radmin VPN) и копирование IP в один клик.' }
        ]
      },
      {
        version: 'v0.9.0',
        date: '2026-11-18',
        tag: 'ALPHA',
        title: 'Механика GRAZE, Practice Mode и 8-bit звук',
        changes: [
          { type: 'NEW', text: 'Эффект близкого пролёта (Near Miss / Graze) с микро-вспышкой и счётчиком в HUD.' },
          { type: 'NEW', text: 'Режим тренировки (Practice Mode) с переключением арен на [ и ], скрытие системного курсора и 6 стилей кастомного курсора.' },
          { type: 'SYS', text: 'Процедурный 8-bit синтезатор звуков и 8 чистых тем интерфейса без градиентов.' }
        ]
      }
    ]
  };

  const ARENAS = [
    { name: 'Обсидиановый путь', meta: '50 арен · Средняя' },
    { name: 'Ледяная гладь', meta: '25 арен · Инерция' },
    { name: 'Штормовой поток', meta: '25 арен · Порывы ветра' },
    { name: 'Затмение', meta: '20 арен · Круг света' },
    { name: 'Стеклянный лабиринт', meta: '25 арен · Стены-барьеры' },
    { name: 'Ускоритель', meta: '20 арен · Буст-панели' },
    { name: 'Грави-разлом', meta: '25 арен · Притяжение' },
    { name: 'Узкий коридор', meta: '15 арен · Хардкор' },
    { name: 'Блиц', meta: '15 арен · +20% скор.' },
    { name: 'Бездна', meta: '30 арен · Экстрим' }
  ];

  let activeTab = 'hub';
  let selectedCharId = 0;
  let versionData = FALLBACK_VERSION;
  let selectedReleaseIdx = 0;
  let toastTimer = null;

  // Interactive Upgrade Demo State (Features tab)
  let demoPoints = 4;
  const demoLevels = [1, 1, 1, 1];
  const DEMO_NAMES = ['СКОРОСТЬ', 'Z', 'X', 'ПАССИВ'];

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-shown');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-shown'), 2400);
  }

  function switchTab(tab) {
    if (activeTab === tab) return;
    activeTab = tab;
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.tab === tab);
    });
    document.querySelectorAll('.view').forEach(v => {
      v.classList.toggle('is-active', v.dataset.view === tab);
    });
    if (window.GrazeArena) window.GrazeArena.setTab(tab);
    if (window.GrazeAudio) window.GrazeAudio.playTab();
  }

  function setupNavigation() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });
    const brandBtn = document.getElementById('brand-btn');
    if (brandBtn) brandBtn.addEventListener('click', () => switchTab('hub'));
    const whatsNew = document.getElementById('whats-new-btn');
    if (whatsNew) whatsNew.addEventListener('click', () => switchTab('changelog'));
    const verBadge = document.getElementById('version-badge');
    if (verBadge) verBadge.addEventListener('click', () => switchTab('changelog'));

    // SFX toggle (OFF by default)
    const sfxBtn = document.getElementById('sfx-toggle');
    const sfxState = document.getElementById('sfx-state');
    if (sfxBtn && sfxState) {
      sfxBtn.addEventListener('click', () => {
        const on = window.GrazeAudio.toggle();
        sfxState.textContent = on ? 'ON' : 'OFF';
        sfxBtn.setAttribute('aria-pressed', String(on));
        showToast(on ? 'Микро-звуки включены' : 'Звук отключён');
      });
    }

    // Arena toggle
    const arenaBtn = document.getElementById('arena-toggle');
    const arenaState = document.getElementById('arena-state');
    const telemetry = document.getElementById('hud-telemetry');
    if (arenaBtn && arenaState) {
      arenaBtn.addEventListener('click', () => {
        const on = window.GrazeArena.toggle();
        arenaState.textContent = on ? 'ON' : 'OFF';
        arenaBtn.setAttribute('aria-pressed', String(on));
        if (telemetry) telemetry.style.opacity = on ? '1' : '0.35';
        if (window.GrazeAudio) window.GrazeAudio.playClick();
      });
    }
  }

  function setupMagneticButton() {
    const wrap = document.getElementById('magnetic-wrap');
    const btn = document.getElementById('hub-download-btn');
    if (!wrap || !btn) return;

    wrap.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width * 0.5)) * 0.24;
      const dy = (e.clientY - (rect.top + rect.height * 0.5)) * 0.28;
      btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });

    wrap.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0px, 0px)';
    });

    btn.addEventListener('click', () => {
      if (window.GrazeAudio) window.GrazeAudio.playClick();
      showToast(`Загрузка GRAZE ${versionData.version} (${versionData.file_size})`);
    });
  }

  function buildCharactersArchive() {
    const list = document.getElementById('chars-list');
    if (!list || !window.GrazeCharacters) return;
    list.innerHTML = '';

    window.GrazeCharacters.HEROES.forEach(h => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'char-item' + (h.id === selectedCharId ? ' is-active' : '');
      btn.setAttribute('role', 'tab');
      btn.innerHTML = `
        <span class="char-num">${h.code}</span>
        <span class="char-dot" style="background:${h.fill};border-color:${h.outline}"></span>
        <span class="char-item-name">${h.name}</span>
        <span class="char-item-spd">${h.speed}%</span>
      `;
      btn.addEventListener('click', () => selectCharacter(h.id));
      list.appendChild(btn);
    });

    window.GrazeCharacters.startPreviewLoop(document.getElementById('hero-preview-canvas'));
    selectCharacter(0, true);

    window.addEventListener('keydown', (e) => {
      if (activeTab !== 'characters') return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectCharacter((selectedCharId + 1) % 10);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectCharacter((selectedCharId + 9) % 10);
      }
    });
  }

  function selectCharacter(id, silent) {
    selectedCharId = id;
    const h = window.GrazeCharacters.setActiveHero(id);
    document.querySelectorAll('.char-item').forEach((el, idx) => {
      el.classList.toggle('is-active', idx === id);
    });

    document.getElementById('dossier-code').textContent = `UNIT ${h.code} / 10`;
    document.getElementById('dossier-role').textContent = h.role;
    document.getElementById('dossier-name').textContent = h.name;
    document.getElementById('stat-speed-val').textContent = `${h.speed}%`;
    document.getElementById('stat-size-val').textContent = `${h.size}%`;
    // Scale 75..105% visually clean onto 0..100% bar
    document.getElementById('stat-speed-bar').style.width = `${Math.min(100, Math.round((h.speed / 115) * 100))}%`;
    document.getElementById('stat-size-bar').style.width = `${Math.min(100, Math.round((h.size / 115) * 100))}%`;

    document.getElementById('abil-passive-name').textContent = h.passive.name;
    document.getElementById('abil-passive-desc').textContent = h.passive.desc;
    document.getElementById('abil-z-name').textContent = h.z.name;
    document.getElementById('abil-z-desc').textContent = h.z.desc;
    document.getElementById('abil-x-name').textContent = h.x.name;
    document.getElementById('abil-x-desc').textContent = h.x.desc;

    if (!silent && window.GrazeAudio) window.GrazeAudio.playClick();
  }

  function buildCoopScreen() {
    const grid = document.getElementById('arena-list-grid');
    if (grid) {
      grid.innerHTML = ARENAS.map((a, i) => `
        <div class="arena-chip">
          <div class="arena-chip-name">${String(i + 1).padStart(2, '0')} · ${a.name}</div>
          <div class="arena-chip-meta">${a.meta}</div>
        </div>
      `).join('');
    }
    renderUpgradeDemo();
    const resetBtn = document.getElementById('demo-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        demoPoints = 4;
        for (let i = 0; i < 4; i++) demoLevels[i] = 1;
        renderUpgradeDemo();
        if (window.GrazeAudio) window.GrazeAudio.playClick();
      });
    }
  }

  function renderUpgradeDemo() {
    const slots = document.getElementById('demo-slots');
    const ptsEl = document.getElementById('demo-pts');
    if (!slots || !ptsEl) return;
    ptsEl.textContent = `ОЧКОВ: ${demoPoints}`;
    slots.innerHTML = '';
    for (let i = 0; i < 4; i++) {
      const lv = demoLevels[i];
      const pips = '●'.repeat(lv) + '○'.repeat(5 - lv);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'up-slot';
      btn.innerHTML = `
        <div class="up-slot-name">[${i + 1}] ${DEMO_NAMES[i]}</div>
        <div class="up-slot-pips">${pips}</div>
      `;
      btn.addEventListener('click', () => {
        if (demoPoints > 0 && demoLevels[i] < 5) {
          demoLevels[i]++;
          demoPoints--;
          renderUpgradeDemo();
          if (window.GrazeAudio) window.GrazeAudio.playClick();
        }
      });
      slots.appendChild(btn);
    }
  }

  function applyVersionData(data) {
    versionData = data || FALLBACK_VERSION;
    const ver = versionData.version || 'v1.0.0';
    const meta = `${versionData.platform || 'Windows x64'} · ${versionData.file_size || ''}`;

    document.getElementById('nav-version').textContent = ver;
    document.getElementById('dl-version').textContent = ver;
    document.getElementById('dl-meta').textContent = meta;
    document.getElementById('cl-latest-ver').textContent = ver;
    document.getElementById('cl-latest-meta').textContent = `${versionData.release_date || ''} · ${meta}`;

    const dlUrl = versionData.download_url || '#';
    const relUrl = versionData.releases_url || dlUrl;
    document.getElementById('hub-download-btn').href = dlUrl;
    document.getElementById('cl-download-btn').href = dlUrl;
    document.getElementById('cl-releases-btn').href = relUrl;

    renderChangelog();
  }

  function renderChangelog() {
    const listEl = document.getElementById('cl-version-list');
    const detEl = document.getElementById('cl-details');
    const entries = versionData.changelog || [];
    if (!listEl || !detEl || !entries.length) return;

    listEl.innerHTML = '';
    entries.forEach((rel, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cl-ver-btn' + (idx === selectedReleaseIdx ? ' is-active' : '');
      btn.innerHTML = `
        <div class="cl-ver-top"><span>${rel.version}</span><span>${rel.tag || ''}</span></div>
        <div class="cl-ver-date">${rel.date || ''}</div>
      `;
      btn.addEventListener('click', () => {
        selectedReleaseIdx = idx;
        renderChangelog();
        if (window.GrazeAudio) window.GrazeAudio.playClick();
      });
      listEl.appendChild(btn);
    });

    const cur = entries[selectedReleaseIdx] || entries[0];
    detEl.innerHTML = `
      <div class="section-kicker">${cur.version} · ${cur.date || ''} · ${cur.tag || ''}</div>
      <h3 class="cl-detail-title">${cur.title || ''}</h3>
      <ul class="cl-list">
        ${(cur.changes || []).map(c => `
          <li class="cl-item">
            <span class="cl-tag">${c.type || 'UPD'}</span>
            <span>${c.text || ''}</span>
          </li>
        `).join('')}
      </ul>
    `;
  }

  function loadVersionJson() {
    applyVersionData(FALLBACK_VERSION);
    try {
      if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
        fetch('./version.json', { cache: 'no-store' })
          .then(r => (r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))))
          .then(data => { if (data && data.version) applyVersionData(data); })
          .catch(() => { /* fallback already active */ });
      }
    } catch (_) {
      /* fallback already active */
    }
  }

  function formatTime(sec) {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${rem < 10 ? '0' : ''}${rem.toFixed(1)}`;
  }

  window.addEventListener('DOMContentLoaded', () => {
    setupNavigation();
    setupMagneticButton();
    buildCharactersArchive();
    buildCoopScreen();
    loadVersionJson();

    const timeEl = document.getElementById('hud-time');
    const grazeEl = document.getElementById('hud-graze');
    const shiftWrap = document.getElementById('hud-shift-ind');
    const shiftVal = document.getElementById('hud-shift-val');

    window.GrazeArena.init(document.getElementById('arena-canvas'), (t, g, shiftOn) => {
      if (timeEl) timeEl.textContent = formatTime(t);
      if (grazeEl) grazeEl.textContent = String(g);
      if (shiftWrap && shiftVal) {
        shiftWrap.classList.toggle('is-on', shiftOn);
        shiftVal.textContent = shiftOn ? 'PRECISION' : 'OFF';
      }
    });
  });
})();
