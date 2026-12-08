(function (global) {
  'use strict';

  const LOGO_SVG = `
    <svg width="34" height="34" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="64" height="64" rx="12" fill="#18241F" stroke="#E3B866" stroke-opacity="0.35" stroke-width="2"/>
      <rect x="16" y="12" width="32" height="5" rx="1.5" fill="#E3B866"/>
      <path d="M21 17H43L35 32L43 47H21L29 32L21 17Z" fill="#2E7D5B" stroke="#E3B866" stroke-width="2" stroke-linejoin="round"/>
      <path d="M26 22H38L32 30L26 22Z" fill="#E3B866" fill-opacity="0.85"/>
      <path d="M25 45H39L32 38L25 45Z" fill="#E3B866"/>
      <rect x="16" y="47" width="32" height="5" rx="1.5" fill="#E3B866"/>
    </svg>
  `;

  function buildPillar(x, word, isRightPerspective) {
    const dx = isRightPerspective ? -8 : 8;
    const letters = word.split('').map((ch, idx) => {
      const y = 96 + idx * 24;
      const isInitial = idx === 0;
      return `<text x="${x + 28}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-weight="${isInitial ? '700' : '600'}" font-size="${isInitial ? '20' : '16'}" fill="#141C18">${ch}</text>`;
    }).join('');

    return `
      <g>
        <polygon points="${x - 6},282 ${x + 62},282 ${x + 62 + dx},276 ${x - 6 + dx},276" fill="#B9AE96"/>
        <rect x="${x - 6}" y="282" width="68" height="10" rx="1" fill="#EDE6D6" stroke="#222C27" stroke-width="1.5"/>
        <rect x="${x}" y="264" width="56" height="18" fill="#E6B966" stroke="#222C27" stroke-width="1.5"/>
        <polygon points="${x + 56},264 ${x + 56 + dx},258 ${x + 56 + dx},276 ${x + 56},282" fill="#C29648" stroke="#222C27" stroke-width="1.2"/>
        <rect x="${x + 4}" y="66" width="48" height="198" fill="#EFE9DA" stroke="#222C27" stroke-width="1.5"/>
        <polygon points="${x + 52},66 ${x + 52 + dx},60 ${x + 52 + dx},258 ${x + 52},264" fill="#CFC7B4" stroke="#222C27" stroke-width="1.2"/>
        <rect x="${x + 12}" y="76" width="32" height="178" rx="2" fill="#E8BE6B" stroke="#222C27" stroke-width="1.2"/>
        ${letters}
        <rect x="${x - 4}" y="54" width="64" height="12" rx="1" fill="#EFE9DA" stroke="#222C27" stroke-width="1.5"/>
        <polygon points="${x + 60},54 ${x + 60 + dx},48 ${x + 60 + dx},60 ${x + 60},66" fill="#CFC7B4" stroke="#222C27" stroke-width="1.2"/>
        <polygon points="${x + 14},36 ${x + 42},36 ${x + 36},54 ${x + 20},54" fill="#EFE9DA" stroke="#222C27" stroke-width="1.5"/>
        <ellipse cx="${x + 28}" cy="34" rx="14" ry="4" fill="#D5CCB8" stroke="#222C27" stroke-width="1.2"/>
      </g>
    `;
  }

  const PILLARS_SVG = `
    <svg viewBox="0 0 740 305" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Quatro pilastras: Estudar, Saber, Agir e Vencer">
      ${buildPillar(48, 'Estudar', false)}
      ${buildPillar(178, 'Saber', false)}
      ${buildPillar(506, 'Agir', true)}
      ${buildPillar(636, 'Vencer', true)}
    </svg>
  `;

  function mountAssets() {
    const logoEl = document.getElementById('brand-logo');
    if (logoEl) logoEl.innerHTML = LOGO_SVG;

    const pillarsEl = document.getElementById('pillars-art');
    if (pillarsEl) pillarsEl.innerHTML = PILLARS_SVG;
  }

  global.UFVFoco = global.UFVFoco || {};
  global.UFVFoco.assets = { mountAssets };
})(typeof window !== 'undefined' ? window : globalThis);
