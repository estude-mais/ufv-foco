(function (global) {
  'use strict';

  function createPipController(engine, formatClock, getStateLabel) {
    const canvas = document.getElementById('pip-canvas');
    const video = document.getElementById('pip-video');
    const btnPip = document.getElementById('btn-pip');
    const btnPipLabel = document.getElementById('btn-pip-label');

    const dockEl = document.getElementById('fallback-dock');
    const dockStateEl = document.getElementById('dock-state');
    const dockTimeEl = document.getElementById('dock-time');
    const dockResumeEl = document.getElementById('dock-resume');
    const dockToggleBtn = document.getElementById('dock-toggle');
    const dockCloseBtn = document.getElementById('dock-close');

    let streamStarted = false;
    let isVideoPipActive = false;

    function isRunning(status) {
      return status === 'RUNNING_FOCUS' || status === 'RUNNING_FLOW' || status === 'RUNNING_BREAK';
    }

    function handleToggleAction() {
      const snap = engine.getSnapshot();
      if (isRunning(snap.status)) {
        engine.pause();
      } else if (snap.status === 'PAUSED_FOCUS' || snap.status === 'PAUSED_FLOW' || snap.status === 'PAUSED_BREAK') {
        engine.resume();
      } else if (snap.status === 'COMPLETED_FOCUS') {
        engine.startBreak();
      } else {
        engine.startFocus();
      }
    }

    function actionText(status) {
      if (isRunning(status)) return 'Pausar';
      if (status === 'PAUSED_FOCUS' || status === 'PAUSED_FLOW' || status === 'PAUSED_BREAK') return 'Retomar';
      if (status === 'COMPLETED_FOCUS') return 'Iniciar pausa';
      if (status === 'COMPLETED_BREAK') return 'Retomar foco';
      return 'Iniciar sessão';
    }

    function drawCanvasFrame(snap) {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const isDark = (document.documentElement.getAttribute('data-theme') || 'light') === 'dark';
      const bg = isDark ? '#101613' : '#F5F2EA';
      const card = isDark ? '#17201B' : '#FCFBF7';
      const border = isDark ? '#2F3E35' : '#D4CCB8';
      const fg = isDark ? '#F1EDE3' : '#1B201D';
      const muted = isDark ? '#BCC4BA' : '#4A524C';

      let accent = isDark ? '#5BB985' : '#225A3E';
      if (snap.status === 'RUNNING_BREAK' || snap.status === 'PAUSED_BREAK') {
        accent = snap.breakType === 'long' ? (isDark ? '#E5736D' : '#901812') : (isDark ? '#E3B938' : '#735800');
      } else if (snap.status === 'PAUSED_FOCUS' || snap.status === 'PAUSED_FLOW') {
        accent = isDark ? '#C9A581' : '#6B4E35';
      }

      const W = canvas.width;
      const H = canvas.height;

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = card;
      ctx.strokeStyle = border;
      ctx.lineWidth = 2;
      ctx.fillRect(14, 14, W - 28, H - 28);
      ctx.strokeRect(14, 14, W - 28, H - 28);

      // Barra de progresso superior
      let ratio = 1;
      if (snap.preset !== 'free' && snap.totalDurationMs > 0) {
        ratio = Math.max(0, Math.min(1, snap.displayMs / snap.totalDurationMs));
      }
      ctx.fillStyle = border;
      ctx.fillRect(14, 14, W - 28, 6);
      ctx.fillStyle = accent;
      ctx.fillRect(14, 14, (W - 28) * ratio, 6);

      // Rótulo de estado
      ctx.fillStyle = accent;
      ctx.font = '700 16px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(getStateLabel(snap) + '  ·  UFV FOCO', W / 2, 54);

      // Relógio grande tabular
      ctx.fillStyle = fg;
      ctx.font = '600 94px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillText(formatClock(snap.displayMs), W / 2, 154);

      // Intenção / Ciclo
      ctx.fillStyle = muted;
      ctx.font = '500 17px system-ui, -apple-system, sans-serif';
      const subtitle = snap.goal
        ? `Retomar: ${snap.goal.slice(0, 42)}${snap.goal.length > 42 ? '…' : ''}`
        : `Ciclo ${snap.cycle} de ${snap.cyclesPerRound}`;
      ctx.fillText(subtitle, W / 2, 198);

      // Rodapé informativo
      ctx.font = '400 13px system-ui, -apple-system, sans-serif';
      ctx.fillText('Use o botão Play/Pause do player para pausar ou retomar', W / 2, 234);
    }

    function setPipButtonState(active) {
      isVideoPipActive = active;
      if (btnPip) btnPip.classList.toggle('is-pip-active', active);
      if (btnPipLabel) {
        btnPipLabel.textContent = active ? 'Fechar miniplayer' : 'Miniplayer flutuante';
      }
    }

    function syncVideoPlaybackState(snap) {
      if (!video || !isVideoPipActive) return;
      const running = isRunning(snap.status);
      if (running && video.paused) {
        video.play().catch(() => {});
      } else if (!running && !video.paused) {
        video.pause();
      }
    }

    function updateDock(snap) {
      if (!dockEl || dockEl.hidden) return;
      dockStateEl.textContent = getStateLabel(snap);
      dockTimeEl.textContent = formatClock(snap.displayMs);
      dockResumeEl.textContent = snap.goal ? `Retomar: ${snap.goal}` : '';
      dockToggleBtn.textContent = actionText(snap.status);
    }

    async function openFromUserGesture() {
      const snap = engine.getSnapshot();

      // Se já estiver aberto em Picture-in-Picture, fecha
      if (document.pictureInPictureElement === video) {
        try {
          await document.exitPictureInPicture();
        } catch (_) {}
        return;
      }

      // Miniplayer de vídeo nativo Picture-in-Picture (flutua sobre qualquer janela/aplicativo)
      if (
        canvas &&
        video &&
        typeof canvas.captureStream === 'function' &&
        document.pictureInPictureEnabled &&
        typeof video.requestPictureInPicture === 'function'
      ) {
        try {
          drawCanvasFrame(snap);
          if (!streamStarted) {
            const stream = canvas.captureStream(5);
            video.srcObject = stream;
            streamStarted = true;
          }
          await video.play();
          await video.requestPictureInPicture();
          setPipButtonState(true);
          syncVideoPlaybackState(snap);
          return;
        } catch (_) {
          setPipButtonState(false);
        }
      }

      // Fallback compacto em página
      if (dockEl) {
        dockEl.hidden = !dockEl.hidden;
        if (!dockEl.hidden) updateDock(snap);
      }
    }

    if (video) {
      video.addEventListener('enterpictureinpicture', () => {
        setPipButtonState(true);
        if ('mediaSession' in navigator) {
          try {
            navigator.mediaSession.setActionHandler('play', () => {
              const s = engine.getSnapshot();
              if (!isRunning(s.status)) handleToggleAction();
            });
            navigator.mediaSession.setActionHandler('pause', () => {
              const s = engine.getSnapshot();
              if (isRunning(s.status)) handleToggleAction();
            });
          } catch (_) {}
        }
      });

      video.addEventListener('leavepictureinpicture', () => {
        setPipButtonState(false);
      });

      // Permite controlar o timer diretamente pelo botão Play/Pause da janela flutuante de vídeo
      video.addEventListener('pause', () => {
        if (!isVideoPipActive) return;
        const s = engine.getSnapshot();
        if (isRunning(s.status)) {
          engine.pause();
        }
      });

      video.addEventListener('play', () => {
        if (!isVideoPipActive) return;
        const s = engine.getSnapshot();
        if (!isRunning(s.status)) {
          handleToggleAction();
        }
      });
    }

    if (dockToggleBtn) {
      dockToggleBtn.addEventListener('click', handleToggleAction);
    }
    if (dockCloseBtn) {
      dockCloseBtn.addEventListener('click', () => {
        if (dockEl) dockEl.hidden = true;
      });
    }

    return {
      openFromUserGesture,
      sync: (snap) => {
        if (isVideoPipActive || streamStarted) {
          drawCanvasFrame(snap);
          syncVideoPlaybackState(snap);
        }
        updateDock(snap);
      }
    };
  }

  global.UFVFoco = global.UFVFoco || {};
  global.UFVFoco.createPipController = createPipController;
})(typeof window !== 'undefined' ? window : globalThis);
