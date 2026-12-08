(function () {
  'use strict';

  const {
    storage,
    audio,
    createEngine,
    createPipController,
    LOGO_SVG,
    getLogoDataUri,
    getPillarsDataUri
  } = window.UFVFoco;

  const SHORT_BREAK_TIPS = [
    'Levante-se e caminhe por 2 minutos; se puder, olhe pela janela para um ponto distante.',
    'Desvie os olhos da tela e pisque devagar algumas vezes para aliviar o ressecamento visual.',
    'Dê uma pausa também do celular: descansar longe de notificações e redes recarrega melhor.',
    'Faça 3 respirações lentas, soltando o ar mais devagar do que inspirou, para baixar o ritmo.',
    'Aproveite a pausa para beber água; mesmo uma desidratação leve pode elevar a fadiga.'
  ];

  const LONG_BREAK_TIPS = [
    'Estudou algo novo? Feche os olhos em silêncio por alguns minutos para ajudar a fixar o conteúdo.',
    'Se possível, saia ao ar livre ou olhe para uma área verde real por alguns minutos.',
    'Levante-se, alongue ombros e pescoço e caminhe um pouco longe das telas.',
    'Dê uma pausa também do celular e aproveite para hidratar-se antes do próximo ciclo.'
  ];

  const RING_RADIUS = 118;
  const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

  const engine = createEngine(storage);
  let tipIndex = 0;
  let cleanMode = false;

  // Injeção da logo pilastra-ampulheta, favicon e quatro pilastras vetoriais
  const brandMarkSlot = document.getElementById('brand-mark-slot');
  if (brandMarkSlot && LOGO_SVG) {
    brandMarkSlot.innerHTML = LOGO_SVG;
  }

  const dynamicFavicon = document.getElementById('dynamic-favicon');
  if (dynamicFavicon && typeof getLogoDataUri === 'function') {
    dynamicFavicon.href = getLogoDataUri();
  }

  const pillarsImg = document.getElementById('pillars-img');
  if (pillarsImg && typeof getPillarsDataUri === 'function') {
    pillarsImg.src = getPillarsDataUri();
  }

  // Traços de precisão do mostrador (60 marcas)
  const ticksGroup = document.getElementById('clock-ticks');
  if (ticksGroup) {
    let ticksMarkup = '';
    for (let i = 0; i < 60; i += 1) {
      const isMajor = i % 5 === 0;
      const r1 = isMajor ? 107 : 110;
      const r2 = 114;
      const deg = i * 6;
      ticksMarkup += `<line x1="130" y1="${130 - r1}" x2="130" y2="${130 - r2}" stroke-width="${isMajor ? 1.5 : 0.8}" transform="rotate(${deg} 130 130)"/>`;
    }
    ticksGroup.innerHTML = ticksMarkup;
  }

  const srAnnouncer = document.getElementById('sr-announcer');
  const ringEl = document.getElementById('timer-ring-progress');
  const timerDisplayEl = document.getElementById('timer-display');
  const statePillEl = document.getElementById('state-pill');
  const statePillTextEl = document.getElementById('state-pill-text');
  const stateSubtitleEl = document.getElementById('state-subtitle');
  const cycleLabelEl = document.getElementById('cycle-label');
  const cycleDotsEl = document.getElementById('cycle-dots');
  const preFocusHintEl = document.getElementById('pre-focus-hint');
  const rhythmBtns = [...document.querySelectorAll('.rhythm-btn')];
  const resumeBannerEl = document.getElementById('resume-banner');
  const resumeTextEl = document.getElementById('resume-text');
  const goalInputEl = document.getElementById('goal-input');

  const btnPrimary = document.getElementById('btn-primary');
  const btnReset = document.getElementById('btn-reset');
  const btnSkip = document.getElementById('btn-skip');
  const btnExtend = document.getElementById('btn-extend');
  const btnPip = document.getElementById('btn-pip');
  const btnMute = document.getElementById('btn-mute');
  const muteLabelEl = document.getElementById('mute-label');
  const btnClean = document.getElementById('btn-clean');
  const btnExitClean = document.getElementById('btn-exit-clean');
  const btnTheme = document.getElementById('btn-theme');
  const themeLabelEl = document.getElementById('theme-label');

  const distractionRowEl = document.getElementById('distraction-row');
  const btnDistraction = document.getElementById('btn-distraction');
  const distractionFeedbackEl = document.getElementById('distraction-feedback');
  const offloadWrapEl = document.getElementById('offload-wrap');
  const offloadInputEl = document.getElementById('offload-input');
  const btnOffloadSave = document.getElementById('btn-offload-save');

  const breakTipBoxEl = document.getElementById('break-tip-box');
  const breakTipTextEl = document.getElementById('break-tip-text');
  const btnNextTip = document.getElementById('btn-next-tip');
  const btnHideTips = document.getElementById('btn-hide-tips');
  const parkedBreakBoxEl = document.getElementById('parked-break-box');
  const parkedBreakListEl = document.getElementById('parked-break-list');
  const btnClearParked = document.getElementById('btn-clear-parked');

  const navBtns = [...document.querySelectorAll('.nav-btn')];
  const views = {
    timer: document.getElementById('view-timer'),
    progress: document.getElementById('view-progress'),
    ranking: document.getElementById('view-ranking'),
    settings: document.getElementById('view-settings')
  };

  ringEl.style.strokeDasharray = `${RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`;
  ringEl.style.strokeDashoffset = '0';

  function formatClock(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }

  function getStateLabel(snap) {
    switch (snap.status) {
      case 'RUNNING_FOCUS':
        return 'FOCO';
      case 'RUNNING_FLOW':
        return 'CONTÍNUO';
      case 'PAUSED_FOCUS':
      case 'PAUSED_FLOW':
        return 'PAUSADO';
      case 'COMPLETED_FOCUS':
        return 'CONCLUÍDO';
      case 'RUNNING_BREAK':
      case 'PAUSED_BREAK':
        return snap.breakType === 'long' ? 'PAUSA LONGA' : 'PAUSA CURTA';
      case 'COMPLETED_BREAK':
        return 'RETOMAR';
      default:
        return 'PRONTO';
    }
  }

  const pip = createPipController(engine, formatClock, getStateLabel);

  function announce(msg) {
    if (!srAnnouncer) return;
    srAnnouncer.textContent = '';
    setTimeout(() => {
      srAnnouncer.textContent = msg;
    }, 30);
  }

  function sendNotification(title, body) {
    const prefs = engine.getSnapshot().prefs;
    if (!prefs.notificationsEnabled || !('Notification' in window)) return;
    if (Notification.permission === 'granted') {
      try {
        new Notification(title, { body });
      } catch (_) {}
    }
  }

  function getActiveTipPool(snap) {
    const isLong = snap.breakType === 'long' || snap.totalDurationMs >= 10 * 60000;
    return isLong ? LONG_BREAK_TIPS : SHORT_BREAK_TIPS;
  }

  function renderBreakTip(snap) {
    const inBreak =
      snap.status === 'RUNNING_BREAK' ||
      snap.status === 'PAUSED_BREAK' ||
      snap.status === 'COMPLETED_FOCUS';

    if (!inBreak || snap.prefs.hideBreakTips) {
      breakTipBoxEl.hidden = true;
    } else {
      const pool = getActiveTipPool(snap);
      breakTipTextEl.textContent = pool[tipIndex % pool.length];
      breakTipBoxEl.hidden = false;
    }

    const unresolved = (snap.stats.parkedThoughts || []).filter((t) => !t.resolved);
    if (inBreak && unresolved.length > 0) {
      parkedBreakListEl.innerHTML = '';
      unresolved.slice(0, 5).forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item.text;
        parkedBreakListEl.appendChild(li);
      });
      parkedBreakBoxEl.hidden = false;
    } else {
      parkedBreakBoxEl.hidden = true;
    }
  }

  function applyThemeAndMotion(prefs) {
    document.documentElement.setAttribute('data-theme', prefs.theme || 'light');
    document.documentElement.setAttribute('data-reduced-motion', String(Boolean(prefs.reducedMotion)));

    const isDark = prefs.theme === 'dark';
    btnTheme.setAttribute('aria-pressed', String(isDark));
    themeLabelEl.textContent = isDark ? 'Claro' : 'Escuro';

    const isMuted = !prefs.soundEnabled;
    btnMute.setAttribute('aria-pressed', String(isMuted));
    btnMute.classList.toggle('is-muted', isMuted);
    muteLabelEl.textContent = isMuted ? 'Mudo' : 'Som';

    const navRanking = document.getElementById('nav-ranking');
    if (navRanking) navRanking.hidden = !prefs.showRankingTab;
  }

  function updateDocumentTitle(snap) {
    const clock = formatClock(snap.displayMs);
    if (snap.status === 'RUNNING_FOCUS') {
      document.title = `${clock} · UFV Foco`;
    } else if (snap.status === 'RUNNING_FLOW') {
      document.title = `${clock} · Contínuo · UFV Foco`;
    } else if (snap.status === 'PAUSED_FOCUS' || snap.status === 'PAUSED_FLOW') {
      document.title = `PAUSADO · ${clock} · UFV Foco`;
    } else if (snap.status === 'RUNNING_BREAK' || snap.status === 'PAUSED_BREAK') {
      document.title = `PAUSA ${clock} · UFV Foco`;
    } else if (snap.status === 'COMPLETED_FOCUS') {
      document.title = 'CONCLUÍDO · UFV Foco';
    } else if (snap.status === 'COMPLETED_BREAK') {
      document.title = 'RETOMAR · UFV Foco';
    } else {
      document.title = 'UFV Foco · Sessões de Estudo';
    }
  }

  function renderTimer(snap) {
    applyThemeAndMotion(snap.prefs);
    updateDocumentTitle(snap);

    const clock = formatClock(snap.displayMs);
    timerDisplayEl.textContent = clock;

    if (
      snap.preset === 'free' &&
      (snap.status === 'RUNNING_FLOW' || snap.status === 'PAUSED_FLOW' || snap.status === 'IDLE')
    ) {
      ringEl.style.strokeDashoffset = '0';
    } else if (snap.totalDurationMs > 0) {
      const ratio = Math.max(0, Math.min(1, snap.displayMs / snap.totalDurationMs));
      ringEl.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - ratio));
    } else {
      ringEl.style.strokeDashoffset = '0';
    }

    statePillEl.className = 'state-pill';
    statePillTextEl.textContent = getStateLabel(snap);

    if (snap.status === 'RUNNING_FOCUS' || snap.status === 'RUNNING_FLOW') {
      statePillEl.classList.add('state-focus');
      stateSubtitleEl.textContent =
        snap.status === 'RUNNING_FLOW'
          ? 'Sessão contínua em andamento'
          : 'Sessão de concentração em andamento';
      ringEl.style.stroke = 'var(--brand-green-leaf)';
    } else if (snap.status === 'PAUSED_FOCUS' || snap.status === 'PAUSED_FLOW') {
      statePillEl.classList.add('state-paused');
      stateSubtitleEl.textContent = 'Sessão pausada — retome quando estiver pronto';
      ringEl.style.stroke = 'var(--earth-tone)';
    } else if (snap.status === 'COMPLETED_FOCUS') {
      statePillEl.classList.add('state-done');
      stateSubtitleEl.textContent = 'Bloco concluído. Pausa disponível.';
      ringEl.style.stroke = 'var(--ufv-gold-text)';
    } else if (snap.status === 'RUNNING_BREAK' || snap.status === 'PAUSED_BREAK') {
      statePillEl.classList.add(snap.breakType === 'long' ? 'state-break-long' : 'state-break');
      stateSubtitleEl.textContent =
        snap.breakType === 'long' ? 'Intervalo longo de descanso' : 'Intervalo curto de descanso';
      ringEl.style.stroke = snap.breakType === 'long' ? 'var(--ufv-crimson)' : 'var(--ufv-gold-text)';
    } else if (snap.status === 'COMPLETED_BREAK') {
      statePillEl.classList.add('state-done');
      stateSubtitleEl.textContent = 'Intervalo concluído — pronto para retomar';
      ringEl.style.stroke = 'var(--brand-green-leaf)';
    } else {
      statePillEl.classList.add('state-idle');
      stateSubtitleEl.textContent = 'Selecione um ritmo ou inicie livremente';
      ringEl.style.stroke = 'var(--brand-green-leaf)';
    }

    cycleLabelEl.textContent = `Ciclo ${snap.cycle} de ${snap.cyclesPerRound}`;
    cycleDotsEl.innerHTML = '';
    for (let i = 1; i <= snap.cyclesPerRound; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'cycle-dot';
      if (i < snap.cycle) dot.classList.add('is-done');
      else if (i === snap.cycle) dot.classList.add('is-current');
      cycleDotsEl.appendChild(dot);
    }

    const canSwitchPreset = snap.status === 'IDLE';
    rhythmBtns.forEach((btn) => {
      const isSel = btn.dataset.preset === snap.preset;
      btn.classList.toggle('is-selected', isSel);
      btn.disabled = !canSwitchPreset;
      btn.setAttribute('aria-pressed', String(isSel));
    });

    preFocusHintEl.hidden = !(snap.status === 'IDLE' && snap.prefs.showPreFocusHint);

    if (document.activeElement !== goalInputEl && goalInputEl.value !== snap.goal) {
      goalInputEl.value = snap.goal || '';
    }

    const showResumeBridge =
      Boolean(snap.goal) &&
      (snap.status === 'PAUSED_FOCUS' ||
        snap.status === 'PAUSED_FLOW' ||
        snap.status === 'COMPLETED_BREAK' ||
        snap.status === 'RUNNING_BREAK' ||
        snap.status === 'PAUSED_BREAK' ||
        (cleanMode && (snap.status === 'RUNNING_FOCUS' || snap.status === 'RUNNING_FLOW')));

    resumeBannerEl.hidden = !showResumeBridge;
    resumeTextEl.textContent = snap.goal ? `Retomar: ${snap.goal}` : '';

    if (snap.status === 'IDLE') {
      btnPrimary.textContent = 'Iniciar sessão';
      btnReset.hidden = true;
      btnSkip.hidden = true;
      btnExtend.hidden = true;
    } else if (snap.status === 'RUNNING_FOCUS') {
      btnPrimary.textContent = 'Pausar';
      btnReset.hidden = false;
      btnSkip.hidden = false;
      btnSkip.textContent = 'Ir para pausa';
      btnExtend.hidden = true;
    } else if (snap.status === 'RUNNING_FLOW') {
      btnPrimary.textContent = 'Pausar';
      btnReset.hidden = false;
      btnSkip.hidden = false;
      btnSkip.textContent = 'Encerrar e descansar';
      btnExtend.hidden = true;
    } else if (snap.status === 'PAUSED_FOCUS' || snap.status === 'PAUSED_FLOW') {
      btnPrimary.textContent = 'Retomar sessão';
      btnReset.hidden = false;
      btnSkip.hidden = false;
      btnSkip.textContent = snap.status === 'PAUSED_FLOW' ? 'Encerrar e descansar' : 'Ir para pausa';
      btnExtend.hidden = true;
    } else if (snap.status === 'COMPLETED_FOCUS') {
      btnPrimary.textContent = 'Iniciar pausa';
      btnReset.hidden = false;
      btnSkip.hidden = false;
      btnSkip.textContent = 'Pular pausa';
      btnExtend.hidden = false;
      btnExtend.textContent = '+5 min';
    } else if (snap.status === 'RUNNING_BREAK') {
      btnPrimary.textContent = 'Pausar intervalo';
      btnReset.hidden = false;
      btnSkip.hidden = false;
      btnSkip.textContent = 'Pular pausa';
      btnExtend.hidden = false;
      btnExtend.textContent = '+2 min';
    } else if (snap.status === 'PAUSED_BREAK') {
      btnPrimary.textContent = 'Retomar intervalo';
      btnReset.hidden = false;
      btnSkip.hidden = false;
      btnSkip.textContent = 'Pular pausa';
      btnExtend.hidden = false;
      btnExtend.textContent = '+2 min';
    } else if (snap.status === 'COMPLETED_BREAK') {
      btnPrimary.textContent = 'Retomar sessão';
      btnReset.hidden = false;
      btnSkip.hidden = false;
      btnSkip.textContent = 'Finalizar ciclo';
      btnExtend.hidden = false;
      btnExtend.textContent = '+2 min de pausa';
    }

    const isFocusing = snap.status === 'RUNNING_FOCUS' || snap.status === 'RUNNING_FLOW';
    distractionRowEl.hidden = !isFocusing;
    if (!isFocusing) {
      offloadWrapEl.hidden = true;
      distractionFeedbackEl.textContent = '';
    }

    renderBreakTip(snap);
    pip.sync(snap);
  }

  function renderProgress(snap) {
    const mins = Math.floor((snap.stats.protectedSeconds || 0) / 60);
    document.getElementById('stat-protected').textContent = `${mins} min`;
    document.getElementById('stat-started').textContent = String(snap.stats.sessionsStarted || 0);
    document.getElementById('stat-completed').textContent = String(snap.stats.sessionsCompleted || 0);
    document.getElementById('stat-resumed').textContent = String(snap.stats.resumptionsAfterPause || 0);
    document.getElementById('stat-breaks').textContent = String(snap.stats.breaksCompleted || 0);
    document.getElementById('stat-distractions').textContent = String(snap.stats.distractionsLogged || 0);

    const fList = document.getElementById('fatigue-history');
    fList.innerHTML = '';
    (snap.stats.fatigueLogs || []).slice(0, 6).forEach((entry) => {
      const li = document.createElement('li');
      const d = new Date(entry.ts);
      const timeStr = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      const labelWhen = entry.when === 'before' ? 'Antes' : 'Depois';
      li.textContent = `${timeStr} · ${labelWhen}: nível ${entry.level}/5`;
      fList.appendChild(li);
    });

    const pList = document.getElementById('progress-parked-list');
    pList.innerHTML = '';
    const thoughts = snap.stats.parkedThoughts || [];
    if (thoughts.length === 0) {
      const li = document.createElement('li');
      li.textContent = 'Nenhuma anotação registrada.';
      pList.appendChild(li);
    } else {
      thoughts.slice(0, 10).forEach((t) => {
        const li = document.createElement('li');
        li.textContent = t.text;
        pList.appendChild(li);
      });
    }
  }

  function renderRanking(snap) {
    const list = document.getElementById('ranking-list');
    const goalStatus = document.getElementById('ranking-goal-status');
    const daily = snap.stats.dailyProtected || {};
    const today = storage.todayKey();
    const todayMin = Math.floor((daily[today] || 0) / 60);

    goalStatus.textContent =
      snap.prefs.dailyGoalMin > 0
        ? `Hoje: ${todayMin} min protegidos (referência configurada: ${snap.prefs.dailyGoalMin} min).`
        : `Hoje: ${todayMin} min protegidos.`;

    const entries = Object.entries(daily)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7);

    list.innerHTML = '';
    if (entries.length === 0) {
      const li = document.createElement('li');
      li.textContent = 'Ainda não há sessões registradas neste navegador.';
      list.appendChild(li);
      return;
    }

    entries.forEach(([day, sec]) => {
      const li = document.createElement('li');
      li.textContent = `${day} — ${Math.floor(sec / 60)} min protegidos`;
      list.appendChild(li);
    });
  }

  function populateSettingsForm(prefs) {
    document.getElementById('set-focus-min').value = prefs.focusMin;
    document.getElementById('set-short-min').value = prefs.shortBreakMin;
    document.getElementById('set-long-min').value = prefs.longBreakMin;
    document.getElementById('set-cycles').value = prefs.cyclesPerRound;
    document.getElementById('set-daily-goal').value = prefs.dailyGoalMin;
    document.getElementById('set-sound').checked = Boolean(prefs.soundEnabled);
    document.getElementById('set-notify').checked = Boolean(prefs.notificationsEnabled);
    document.getElementById('set-reduced-motion').checked = Boolean(prefs.reducedMotion);
    document.getElementById('set-shortcuts').checked = Boolean(prefs.shortcutsEnabled);
    document.getElementById('set-hide-tips').checked = Boolean(prefs.hideBreakTips);
    document.getElementById('set-pre-hint').checked = Boolean(prefs.showPreFocusHint);
    document.getElementById('set-show-ranking').checked = Boolean(prefs.showRankingTab);
    document.getElementById('set-if-then').value = prefs.ifThenPlan || '';
  }

  function switchView(viewName) {
    Object.entries(views).forEach(([key, section]) => {
      if (section) section.hidden = key !== viewName;
    });
    navBtns.forEach((btn) => {
      const active = btn.dataset.view === viewName;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    const snap = engine.getSnapshot();
    if (viewName === 'progress') renderProgress(snap);
    if (viewName === 'ranking') renderRanking(snap);
    if (viewName === 'settings') populateSettingsForm(snap.prefs);
  }

  function setCleanMode(enabled) {
    cleanMode = Boolean(enabled);
    document.documentElement.setAttribute('data-clean-mode', String(cleanMode));
    btnClean.setAttribute('aria-pressed', String(cleanMode));
    btnExitClean.hidden = !cleanMode;
    renderTimer(engine.getSnapshot());
  }

  engine.subscribe((snap, eventName) => {
    renderTimer(snap);

    if (eventName === 'startFocus') {
      announce('Sessão iniciada.');
    } else if (eventName === 'pause') {
      announce('Temporizador pausado.');
    } else if (eventName === 'resume') {
      announce('Sessão retomada.');
    } else if (eventName === 'completedFocus') {
      tipIndex += 1;
      if (snap.prefs.soundEnabled) audio.playChime();
      sendNotification('Bloco concluído · UFV Foco', 'Pausa disponível quando estiver pronto.');
      announce('Bloco concluído. Pausa disponível.');
    } else if (eventName === 'completedBreak') {
      if (snap.prefs.soundEnabled) audio.playChime();
      sendNotification('Intervalo concluído · UFV Foco', snap.goal ? `Retomar: ${snap.goal}` : 'Pronto para o próximo ciclo.');
      announce('Intervalo concluído. Pronto para retomar.');
    } else if (eventName === 'startBreak') {
      tipIndex += 1;
      announce('Intervalo iniciado.');
    }
  });

  navBtns.forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  rhythmBtns.forEach((btn) => {
    btn.addEventListener('click', () => engine.setPreset(btn.dataset.preset));
  });

  goalInputEl.addEventListener('input', (e) => {
    engine.setGoal(e.target.value);
  });

  btnPrimary.addEventListener('click', () => {
    audio.unlock();
    const s = engine.getSnapshot().status;
    if (s === 'IDLE' || s === 'COMPLETED_BREAK') {
      engine.startFocus();
    } else if (s === 'RUNNING_FOCUS' || s === 'RUNNING_FLOW' || s === 'RUNNING_BREAK') {
      engine.pause();
    } else if (s === 'PAUSED_FOCUS' || s === 'PAUSED_FLOW' || s === 'PAUSED_BREAK') {
      engine.resume();
    } else if (s === 'COMPLETED_FOCUS') {
      engine.startBreak();
    }
  });

  btnReset.addEventListener('click', () => engine.resetStage());
  btnSkip.addEventListener('click', () => engine.skipStage());

  btnExtend.addEventListener('click', () => {
    const s = engine.getSnapshot().status;
    engine.extendMinutes(s === 'COMPLETED_FOCUS' ? 5 : 2);
  });

  btnPip.addEventListener('click', () => {
    audio.unlock();
    pip.openFromUserGesture();
  });

  btnMute.addEventListener('click', () => {
    const prefs = engine.getSnapshot().prefs;
    prefs.soundEnabled = !prefs.soundEnabled;
    engine.reloadPrefs(prefs);
  });

  btnTheme.addEventListener('click', () => {
    const prefs = engine.getSnapshot().prefs;
    prefs.theme = prefs.theme === 'dark' ? 'light' : 'dark';
    engine.reloadPrefs(prefs);
  });

  btnClean.addEventListener('click', () => setCleanMode(!cleanMode));
  btnExitClean.addEventListener('click', () => setCleanMode(false));

  btnDistraction.addEventListener('click', () => {
    engine.logDistraction('');
    const plan = engine.getSnapshot().prefs.ifThenPlan;
    distractionFeedbackEl.textContent = plan
      ? `Interrupção anotada. Lembrete do seu plano: ${plan}`
      : 'Interrupção anotada. Siga ou pause quando precisar.';
    offloadWrapEl.hidden = false;
    offloadInputEl.focus();
  });

  function saveOffloadThought() {
    const val = offloadInputEl.value.trim();
    if (val) {
      engine.logDistraction(val);
      offloadInputEl.value = '';
      distractionFeedbackEl.textContent = 'Anotado para a próxima pausa.';
    }
    offloadWrapEl.hidden = true;
  }

  btnOffloadSave.addEventListener('click', saveOffloadThought);
  offloadInputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      saveOffloadThought();
    }
  });

  btnNextTip.addEventListener('click', () => {
    tipIndex += 1;
    renderBreakTip(engine.getSnapshot());
  });

  btnHideTips.addEventListener('click', () => {
    const prefs = engine.getSnapshot().prefs;
    prefs.hideBreakTips = true;
    engine.reloadPrefs(prefs);
  });

  btnClearParked.addEventListener('click', () => engine.resolveBreakThoughts());

  document.querySelectorAll('.scale-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const when = document.getElementById('fatigue-when').value;
      engine.addFatigueLog(when, btn.dataset.fatigue);
      document.getElementById('fatigue-feedback').textContent = 'Registro salvo localmente.';
      renderProgress(engine.getSnapshot());
    });
  });

  document.getElementById('btn-export-data').addEventListener('click', () => {
    const snap = engine.getSnapshot();
    const blob = new Blob([JSON.stringify({ stats: snap.stats, prefs: snap.prefs }, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ufv-foco-dados-${storage.todayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('btn-clear-data').addEventListener('click', () => {
    storage.clearAll();
    engine.reloadStats();
    engine.resetStage();
    renderProgress(engine.getSnapshot());
  });

  document.getElementById('btn-test-sound').addEventListener('click', () => {
    audio.unlock();
    audio.playChime();
  });

  document.getElementById('settings-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const prefs = engine.getSnapshot().prefs;
    const focusMin = Math.max(5, Math.min(120, Number(document.getElementById('set-focus-min').value) || 25));
    const shortBreakMin = Math.max(1, Math.min(45, Number(document.getElementById('set-short-min').value) || 5));
    const longBreakMin = Math.max(5, Math.min(60, Number(document.getElementById('set-long-min').value) || 15));
    const cyclesPerRound = Math.max(1, Math.min(8, Number(document.getElementById('set-cycles').value) || 4));
    const dailyGoalMin = Math.max(0, Math.min(600, Number(document.getElementById('set-daily-goal').value) || 0));

    const wantNotify = document.getElementById('set-notify').checked;
    if (wantNotify && 'Notification' in window && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch (_) {}
    }

    const updated = {
      ...prefs,
      preset: focusMin !== 25 && focusMin !== 40 && focusMin !== 50 ? 'custom' : prefs.preset,
      focusMin,
      shortBreakMin,
      longBreakMin,
      cyclesPerRound,
      dailyGoalMin,
      soundEnabled: document.getElementById('set-sound').checked,
      notificationsEnabled: wantNotify && ('Notification' in window ? Notification.permission === 'granted' : false),
      reducedMotion: document.getElementById('set-reduced-motion').checked,
      shortcutsEnabled: document.getElementById('set-shortcuts').checked,
      hideBreakTips: document.getElementById('set-hide-tips').checked,
      showPreFocusHint: document.getElementById('set-pre-hint').checked,
      showRankingTab: document.getElementById('set-show-ranking').checked,
      ifThenPlan: document.getElementById('set-if-then').value.trim()
    };

    engine.reloadPrefs(updated);
    document.getElementById('settings-feedback').textContent = 'Ajustes salvos no navegador.';
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) engine.sync();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && cleanMode) {
      setCleanMode(false);
      return;
    }

    const prefs = engine.getSnapshot().prefs;
    if (!prefs.shortcutsEnabled) return;

    const tag = document.activeElement ? document.activeElement.tagName : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return;
    if (!views.timer || views.timer.hidden) return;

    if (e.code === 'Space') {
      e.preventDefault();
      btnPrimary.click();
    } else if (e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      setCleanMode(!cleanMode);
    }
  });

  renderTimer(engine.getSnapshot());
})();
