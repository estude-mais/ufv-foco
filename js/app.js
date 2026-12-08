(function () {
  'use strict';

  const { assets, storage, audio, engine, pip } = window.UFVFoco;

  const PAUSE_TIPS = [
    'Afaste o olhar da tela e observe um ponto distante por 20 segundos para relaxar a musculatura ocular.',
    'Levante-se, alongue ombros e pescoço e caminhe um pouco longe das telas.',
    'Beba um copo de água antes de iniciar o próximo bloco de leitura ou exercícios.',
    'Evite abrir redes sociais ou notícias durante a pausa para não sobrecarregar a atenção.'
  ];

  const PAUSE_REFLECTIONS = [
    'Pausa breve: respire fundo, solte os ombros e anote em uma linha onde você parou.',
    'Interromper por alguns segundos ajuda a perceber se você ainda está no objetivo principal.'
  ];

  let settings = storage.getSettings();
  let tipIndex = 0;
  let tipHiddenByUser = false;

  const els = {
    tabs: document.querySelectorAll('.nav-tab'),
    views: {
      timer: document.getElementById('view-timer'),
      history: document.getElementById('view-history'),
      settings: document.getElementById('view-settings')
    },
    preFocusHint: document.getElementById('pre-focus-hint'),
    phaseBadge: document.getElementById('phase-badge'),
    phaseLabel: document.getElementById('phase-label'),
    phaseSub: document.getElementById('phase-sub'),
    ringProgress: document.getElementById('ring-progress'),
    clockDisplay: document.getElementById('clock-display'),
    cycleLabel: document.getElementById('cycle-label'),
    cycleDots: document.getElementById('cycle-dots'),
    rhythmBtns: document.querySelectorAll('.rhythm-btn'),
    intentInput: document.getElementById('session-intent'),
    btnPrimary: document.getElementById('btn-primary'),
    btnReset: document.getElementById('btn-reset'),
    btnSkip: document.getElementById('btn-skip'),
    btnExtend: document.getElementById('btn-extend'),
    btnDistraction: document.getElementById('btn-distraction'),
    distractionCount: document.getElementById('distraction-count'),
    btnPiP: document.getElementById('btn-pip'),
    tipCard: document.getElementById('micro-tip-card'),
    tipTitle: document.getElementById('micro-tip-title'),
    tipBody: document.getElementById('micro-tip-body'),
    btnNextTip: document.getElementById('btn-next-tip'),
    btnHideTip: document.getElementById('btn-hide-tip'),
    statToday: document.getElementById('stat-today'),
    statWeek: document.getElementById('stat-week'),
    statBlocks: document.getElementById('stat-blocks'),
    historyList: document.getElementById('history-list'),
    btnExportCsv: document.getElementById('btn-export-csv'),
    btnClearHistory: document.getElementById('btn-clear-history'),
    setCycles: document.getElementById('set-cycles'),
    setLongBreak: document.getElementById('set-long-break'),
    setSound: document.getElementById('set-sound'),
    btnTestSound: document.getElementById('btn-test-sound'),
    setAutoBreak: document.getElementById('set-autostart-break'),
    setTips: document.getElementById('set-tips')
  };

  const RING_CIRCUMFERENCE = 2 * Math.PI * 106;

  function formatTime(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function getPrimaryLabel(snap) {
    if (snap.phase === 'idle') return 'Iniciar foco';
    if (snap.phase === 'focus') {
      if (snap.rhythm.free) return snap.running ? 'Concluir sessão' : 'Retomar foco';
      return snap.running ? 'Pausar' : 'Retomar foco';
    }
    if (snap.phase === 'completed') return 'Iniciar pausa';
    if (snap.phase === 'break') return snap.running ? 'Pausar descanso' : 'Retomar pausa';
    return 'Iniciar foco';
  }

  function renderCycleDots(currentCycle, totalCycles) {
    const items = [];
    for (let i = 1; i <= totalCycles; i++) {
      let cls = 'cycle-dot';
      if (i < currentCycle) cls += ' done';
      else if (i === currentCycle) cls += ' current';
      items.push(`<span class="${cls}"></span>`);
    }
    els.cycleDots.innerHTML = items.join('');
  }

  function renderState(snap) {
    const secs = snap.rhythm.free && snap.phase === 'focus' ? snap.elapsedFreeSec : snap.remainingSec;
    const timeStr = formatTime(secs);
    els.clockDisplay.textContent = timeStr;
    document.title = snap.running ? `${timeStr} · UFV Foco` : 'UFV Foco — Temporizador Acadêmico';

    els.cycleLabel.textContent = `Ciclo ${snap.cycle} de ${settings.cyclesBeforeLong}`;
    renderCycleDots(snap.cycle, settings.cyclesBeforeLong);

    let ratio = 0;
    if (snap.rhythm.free) {
      ratio = snap.phase === 'focus' ? ((snap.elapsedFreeSec % 3600) / 3600) : 0;
    } else if (snap.totalSec > 0) {
      ratio = Math.max(0, Math.min(1, (snap.totalSec - snap.remainingSec) / snap.totalSec));
    }
    els.ringProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE * ratio);
    els.ringProgress.classList.toggle('break', snap.phase === 'break');

    els.phaseBadge.className = 'phase-badge';
    if (snap.phase === 'idle') {
      els.phaseLabel.textContent = 'PRONTO PARA INICIAR';
      els.phaseSub.textContent = 'Escolha um ritmo abaixo e defina sua intenção.';
    } else if (snap.phase === 'focus') {
      els.phaseBadge.classList.add('focus');
      els.phaseLabel.textContent = snap.running ? 'EM FOCO' : 'FOCO PAUSADO';
      els.phaseSub.textContent = els.intentInput.value.trim() || 'Mantenha atenção exclusiva na tarefa atual.';
    } else if (snap.phase === 'completed') {
      els.phaseLabel.textContent = 'CONCLUÍDO';
      els.phaseSub.textContent = 'Bloco concluído. Pausa disponível.';
    } else if (snap.phase === 'break') {
      els.phaseBadge.classList.add('break');
      els.phaseLabel.textContent = 'PAUSA DE RECUPERAÇÃO';
      els.phaseSub.textContent = 'Descanse a visão e prepare-se para o próximo bloco.';
    }

    els.preFocusHint.hidden = snap.phase !== 'idle';
    els.btnPrimary.textContent = getPrimaryLabel(snap);

    els.btnSkip.hidden = !(snap.phase === 'break' || snap.phase === 'completed');
    els.btnExtend.hidden = !(snap.phase === 'focus' && !snap.rhythm.free);
    els.btnDistraction.hidden = snap.phase !== 'focus';
    els.distractionCount.textContent = String(snap.distractions);

    const showPausedTip = snap.phase === 'focus' && !snap.running;
    const showBreakTip = snap.phase === 'break' || snap.phase === 'completed';

    if (settings.showTips && !tipHiddenByUser && (showPausedTip || showBreakTip)) {
      els.tipCard.hidden = false;
      if (showPausedTip) {
        els.tipTitle.textContent = 'PAUSA MOMENTÂNEA';
        els.tipBody.textContent = PAUSE_REFLECTIONS[tipIndex % PAUSE_REFLECTIONS.length];
      } else {
        els.tipTitle.textContent = 'INTERVALO DE RECUPERAÇÃO';
        els.tipBody.textContent = PAUSE_TIPS[tipIndex % PAUSE_TIPS.length];
      }
    } else {
      els.tipCard.hidden = true;
    }

    pip.sync({
      phaseText: els.phaseLabel.textContent,
      timeText: timeStr,
      intentText: els.intentInput.value.trim(),
      primaryLabel: getPrimaryLabel(snap)
    });
  }

  const timer = engine.createEngine({
    onTick: renderState,
    onFocusComplete: (data) => {
      tipHiddenByUser = false;
      if (settings.soundEnabled) audio.playChime();
      storage.addSession({
        intent: els.intentInput.value.trim() || 'Sessão de estudo',
        rhythm: data.rhythmLabel,
        minutes: data.minutes,
        distractions: data.distractions
      });
      renderHistory();
      if (settings.autoStartBreak) {
        timer.startBreak(settings.longBreakMin, settings.cyclesBeforeLong);
      }
    },
    onBreakComplete: () => {
      if (settings.soundEnabled) audio.playChime();
      if (timer.state.cycle >= settings.cyclesBeforeLong) {
        timer.state.cycle = 1;
      } else {
        timer.state.cycle += 1;
      }
    }
  });

  function handlePrimaryAction() {
    audio.unlock();
    const s = timer.state;
    const r = timer.getRhythm();

    if (s.phase === 'idle') {
      tipHiddenByUser = false;
      timer.startFocus();
    } else if (s.phase === 'focus') {
      if (r.free && s.running) {
        timer.finishFreeSession(settings.cyclesBeforeLong);
      } else if (s.running) {
        tipHiddenByUser = false;
        timer.pause();
      } else {
        timer.startFocus();
      }
    } else if (s.phase === 'completed') {
      tipHiddenByUser = false;
      timer.startBreak(settings.longBreakMin, settings.cyclesBeforeLong);
    } else if (s.phase === 'break') {
      if (s.running) {
        timer.pause();
      } else {
        timer.startBreak(settings.longBreakMin, settings.cyclesBeforeLong);
      }
    }
  }

  function renderHistory() {
    const sessions = storage.getSessions();
    const now = new Date();
    const todayKey = now.toISOString().slice(0, 10);
    const sevenDaysAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;

    let todayMin = 0;
    let weekMin = 0;

    sessions.forEach((item) => {
      const d = new Date(item.dateISO);
      if (item.dateISO.slice(0, 10) === todayKey) todayMin += item.minutes;
      if (d.getTime() >= sevenDaysAgo) weekMin += item.minutes;
    });

    els.statToday.textContent = `${todayMin} min`;
    els.statWeek.textContent = `${weekMin} min`;
    els.statBlocks.textContent = String(sessions.length);

    if (!sessions.length) {
      els.historyList.innerHTML = '<div class="empty-state">Nenhuma sessão concluída ainda. Inicie um bloco na aba Sessão.</div>';
      return;
    }

    els.historyList.innerHTML = sessions.map((s) => {
      const dt = new Date(s.dateISO);
      const formattedDate = dt.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' · ' + dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      const distText = s.distractions ? ` · ${s.distractions} distração(ões)` : '';
      return `
        <div class="history-item">
          <div>
            <div class="history-item-title">${escapeHtml(s.intent)}</div>
            <div class="history-item-meta">${formattedDate} · ${escapeHtml(s.rhythm)}${distText}</div>
          </div>
          <div class="history-item-badge">${s.minutes} min</div>
        </div>
      `;
    }).join('');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function exportCSV() {
    const sessions = storage.getSessions();
    if (!sessions.length) return;
    const header = 'Data_Hora,Intencao,Ritmo,Minutos,Distracoes\n';
    const rows = sessions.map((s) => `"${s.dateISO}","${s.intent.replace(/"/g, '""')}","${s.rhythm}",${s.minutes},${s.distractions || 0}`).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ufv-foco-historico.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  function bindEvents() {
    els.tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.view;
        els.tabs.forEach((t) => t.classList.toggle('active', t === tab));
        Object.keys(els.views).forEach((key) => {
          els.views[key].hidden = key !== target;
        });
        if (target === 'history') renderHistory();
      });
    });

    els.rhythmBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        els.rhythmBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tipHiddenByUser = false;
        timer.setRhythm(btn.dataset.rhythm);
      });
    });

    els.btnPrimary.addEventListener('click', handlePrimaryAction);
    els.btnReset.addEventListener('click', () => {
      tipHiddenByUser = false;
      timer.reset(settings.cyclesBeforeLong);
    });
    els.btnSkip.addEventListener('click', () => {
      tipHiddenByUser = false;
      timer.skipBreak(settings.cyclesBeforeLong);
    });
    els.btnExtend.addEventListener('click', () => timer.extendFiveMinutes());
    els.btnDistraction.addEventListener('click', () => timer.logDistraction());

    els.btnPiP.addEventListener('click', () => {
      pip.togglePiP(
        () => ({
          phaseText: els.phaseLabel.textContent,
          timeText: els.clockDisplay.textContent,
          intentText: els.intentInput.value.trim(),
          primaryLabel: els.btnPrimary.textContent
        }),
        {
          onPrimary: handlePrimaryAction,
          onReset: () => timer.reset(settings.cyclesBeforeLong)
        }
      );
    });

    els.btnNextTip.addEventListener('click', () => {
      tipIndex += 1;
      renderState({ ...timer.state, rhythm: timer.getRhythm() });
    });

    els.btnHideTip.addEventListener('click', () => {
      tipHiddenByUser = true;
      els.tipCard.hidden = true;
    });

    els.btnExportCsv.addEventListener('click', exportCSV);
    els.btnClearHistory.addEventListener('click', () => {
      if (confirm('Apagar todo o histórico local de sessões neste navegador?')) {
        storage.clearSessions();
        renderHistory();
      }
    });

    els.setCycles.value = String(settings.cyclesBeforeLong);
    els.setLongBreak.value = String(settings.longBreakMin);
    els.setSound.checked = settings.soundEnabled;
    els.setAutoBreak.checked = settings.autoStartBreak;
    els.setTips.checked = settings.showTips;

    els.setCycles.addEventListener('change', () => {
      settings.cyclesBeforeLong = Math.max(2, Math.min(8, Number(els.setCycles.value) || 4));
      storage.saveSettings(settings);
      renderState({ ...timer.state, rhythm: timer.getRhythm() });
    });

    els.setLongBreak.addEventListener('change', () => {
      settings.longBreakMin = Math.max(5, Math.min(45, Number(els.setLongBreak.value) || 15));
      storage.saveSettings(settings);
    });

    els.setSound.addEventListener('change', () => {
      settings.soundEnabled = els.setSound.checked;
      storage.saveSettings(settings);
    });

    els.btnTestSound.addEventListener('click', () => {
      audio.unlock();
      audio.playChime();
    });

    els.setAutoBreak.addEventListener('change', () => {
      settings.autoStartBreak = els.setAutoBreak.checked;
      storage.saveSettings(settings);
    });

    els.setTips.addEventListener('change', () => {
      settings.showTips = els.setTips.checked;
      storage.saveSettings(settings);
      renderState({ ...timer.state, rhythm: timer.getRhythm() });
    });
  }

  assets.mountAssets();
  bindEvents();
  renderHistory();
  renderState({ ...timer.state, rhythm: timer.getRhythm() });
})();
