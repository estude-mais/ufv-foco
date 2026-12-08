(function (global) {
  'use strict';

  let pipWindow = null;

  function isSupported() {
    return 'documentPictureInPicture' in window;
  }

  async function togglePiP(getSnapshot, actions) {
    if (!isSupported()) {
      alert('O miniplayer flutuante requer Google Chrome ou Microsoft Edge atualizado em computador.');
      return;
    }

    if (pipWindow && !pipWindow.closed) {
      pipWindow.close();
      pipWindow = null;
      return;
    }

    try {
      pipWindow = await window.documentPictureInPicture.requestWindow({
        width: 290,
        height: 165
      });

      const doc = pipWindow.document;
      doc.body.style.cssText = 'margin:0;background:#0E1512;color:#F2EDE2;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;padding:12px;box-sizing:border-box;text-align:center;';

      doc.body.innerHTML = `
        <div id="pip-phase" style="font-size:11px;font-weight:700;letter-spacing:0.06em;color:#E3B866;margin-bottom:4px;">UFV FOCO</div>
        <div id="pip-time" style="font-family:ui-monospace,monospace;font-size:38px;font-weight:700;line-height:1.1;margin-bottom:4px;">25:00</div>
        <div id="pip-intent" style="font-size:11px;color:#B7B3A8;max-width:250px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:10px;"></div>
        <div style="display:flex;gap:8px;">
          <button id="pip-toggle" style="background:#2E7D5B;color:#fff;border:none;border-radius:5px;padding:6px 14px;font-size:12px;font-weight:600;cursor:pointer;">Iniciar</button>
          <button id="pip-reset" style="background:#1B2823;color:#F2EDE2;border:1px solid rgba(255,255,255,0.16);border-radius:5px;padding:6px 12px;font-size:12px;cursor:pointer;">Reiniciar</button>
        </div>
      `;

      doc.getElementById('pip-toggle').addEventListener('click', () => actions.onPrimary());
      doc.getElementById('pip-reset').addEventListener('click', () => actions.onReset());

      pipWindow.addEventListener('pagehide', () => {
        pipWindow = null;
      });

      sync(getSnapshot());
    } catch (_) {
      pipWindow = null;
    }
  }

  function sync(snapshot) {
    if (!pipWindow || pipWindow.closed) return;
    const doc = pipWindow.document;
    const phaseEl = doc.getElementById('pip-phase');
    const timeEl = doc.getElementById('pip-time');
    const intentEl = doc.getElementById('pip-intent');
    const btnEl = doc.getElementById('pip-toggle');

    if (phaseEl) phaseEl.textContent = snapshot.phaseText;
    if (timeEl) timeEl.textContent = snapshot.timeText;
    if (intentEl) intentEl.textContent = snapshot.intentText || 'Sessão em andamento';
    if (btnEl) btnEl.textContent = snapshot.primaryLabel;
  }

  global.UFVFoco = global.UFVFoco || {};
  global.UFVFoco.pip = { isSupported, togglePiP, sync };
})(typeof window !== 'undefined' ? window : globalThis);
