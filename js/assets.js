(function (global) {
  'use strict';

  /* =====================================================================
     1. EMBLEMA E FAVICON: PILASTRA-AMPULHETA COM LUMINÁRIA SUPERIOR
     ===================================================================== */
  const LOGO_SVG = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 124" width="80" height="124" role="img" aria-label="Emblema Pilastra-Ampulheta UFV Foco">
    <defs>
      <linearGradient id="hg-glass" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#D7D3C8" stop-opacity="0.72"/>
        <stop offset="32%" stop-color="#FFFFFF" stop-opacity="0.9"/>
        <stop offset="70%" stop-color="#CFC9BA" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="#9A9282" stop-opacity="0.75"/>
      </linearGradient>
      <linearGradient id="hg-sand" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#A68B5B"/>
        <stop offset="50%" stop-color="#D7C092"/>
        <stop offset="100%" stop-color="#967A4B"/>
      </linearGradient>
    </defs>

    <!-- Luminária superior -->
    <ellipse cx="40" cy="6.5" rx="13" ry="2.2" fill="#3D3D3A" stroke="#23221F" stroke-width="1"/>
    <path d="M28,6.8 L34,17 L46,17 L52,6.8 Z" fill="#F2EFE4" stroke="#2E2C27" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M44,6.8 L46,17 L52,6.8 Z" fill="#DDD7C5"/>
    <rect x="36.5" y="17" width="7" height="2.4" rx="0.8" fill="#4A4944" stroke="#23221F" stroke-width="1"/>
    <rect x="34" y="19.4" width="12" height="2.4" rx="0.6" fill="#2B2A27"/>

    <!-- Capitel superior com faixa dourado-ocre -->
    <rect x="27" y="21.8" width="26" height="3" fill="#EFE9D8" stroke="#2E2C27" stroke-width="1.1"/>
    <polygon points="19,25 61,25 58,28.5 22,28.5" fill="#F4EFE0" stroke="#2E2C27" stroke-width="1.1" stroke-linejoin="round"/>
    <rect x="23" y="28.5" width="34" height="8.5" fill="#E3B35C" stroke="#2E2C27" stroke-width="1.1"/>
    <rect x="46" y="28.5" width="11" height="8.5" fill="#C9963E"/>
    <polygon points="21,37 59,37 56,40.5 24,40.5" fill="#EFE9D8" stroke="#2E2C27" stroke-width="1.1" stroke-linejoin="round"/>

    <!-- Bulbo de vidro e areia da ampulheta -->
    <path d="M28,40.5 C28,53 38,57 38.6,62 C38,67 28,71 28,83.5 L52,83.5 C52,71 42,67 41.4,62 C42,57 52,53 52,40.5 Z"
          fill="url(#hg-glass)" stroke="#3B3831" stroke-width="1.2"/>

    <!-- Areia superior -->
    <path d="M30.5,51.5 Q40,49.5 49.5,51.5 C47.5,56.5 41.5,59 40,62 C38.5,59 32.5,56.5 30.5,51.5 Z"
          fill="url(#hg-sand)"/>
    <!-- Fio de areia escoando -->
    <line x1="40" y1="62" x2="40" y2="75" stroke="#B69864" stroke-width="1.2" stroke-dasharray="1.5 1"/>
    <!-- Monte de areia inferior -->
    <path d="M29,83 C29.5,77.5 36.5,75.5 40,74.5 C43.5,75.5 50.5,77.5 51,83 Z"
          fill="url(#hg-sand)"/>

    <!-- Quatro balaústres torneados da pilastra-ampulheta -->
    <g fill="#EFE9D8" stroke="#2E2C27" stroke-width="1">
      <rect x="24.2" y="40.5" width="2.4" height="43" rx="1"/>
      <ellipse cx="25.4" cy="62" rx="2.1" ry="2.6" fill="#E3D9C1"/>
      <rect x="31.5" y="40.5" width="2.6" height="43" rx="1"/>
      <ellipse cx="32.8" cy="62" rx="2.2" ry="2.8" fill="#E3D9C1"/>
      <rect x="45.9" y="40.5" width="2.6" height="43" rx="1"/>
      <ellipse cx="47.2" cy="62" rx="2.2" ry="2.8" fill="#D5C8AC"/>
      <rect x="53.4" y="40.5" width="2.4" height="43" rx="1"/>
      <ellipse cx="54.6" cy="62" rx="2.1" ry="2.6" fill="#D5C8AC"/>
    </g>

    <!-- Base intermediária, bloco ocre e pedestal escalonado -->
    <polygon points="23,83.5 57,83.5 59,86.8 21,86.8" fill="#F4EFE0" stroke="#2E2C27" stroke-width="1.1" stroke-linejoin="round"/>
    <rect x="22" y="86.8" width="36" height="3.2" fill="#E5DEC9" stroke="#2E2C27" stroke-width="1.1"/>
    <rect x="23.5" y="90" width="33" height="15.5" fill="#E3B35C" stroke="#2E2C27" stroke-width="1.1"/>
    <rect x="46" y="90" width="10.5" height="15.5" fill="#C9963E"/>
    <polygon points="21.5,105.5 58.5,105.5 60.5,109 19.5,109" fill="#EFE9D8" stroke="#2E2C27" stroke-width="1.1" stroke-linejoin="round"/>
    <rect x="18" y="109" width="44" height="5.5" rx="0.6" fill="#E5DEC9" stroke="#2E2C27" stroke-width="1.2"/>
  </svg>`;

  /* =====================================================================
     2. GLIFOS GÓTICOS VETORIAIS EMPILHADOS VERTICALMENTE (SEM <text>)
     ===================================================================== */
  const GLYPHS = {
    E: {
      w: 24, h: 24,
      d: 'M4,2 H21 L19.5,6.5 H11.5 V10.2 H18.2 V13.8 H11.5 V18.5 H20 L21.5,22 H4 L6,19.5 V4.5 Z M8.2,5.5 V18.5 H9.8 V5.5 Z'
    },
    S: {
      w: 22, h: 24,
      d: 'M17.5,3.5 C13,1.5 5.5,2.5 5.5,8 C5.5,12.5 14.5,13 14.5,17 C14.5,19.5 10,20.2 5.5,18.2 L4.2,21.5 C9.5,23.5 18.5,22.2 18.5,16.2 C18.5,11.2 9.5,10.5 9.5,7 C9.5,5 13.5,4.5 16.8,6.2 Z'
    },
    A: {
      w: 24, h: 24,
      d: 'M12,2 L20.5,22 H16 L14.4,17.5 H8.6 L7,22 H3.2 L10.5,4.5 L8.5,2 Z M11.6,8.2 L9.6,14.2 H13.4 Z'
    },
    V: {
      w: 24, h: 24,
      d: 'M3.5,2.5 H9.5 L12.5,15.5 L16.2,2.5 H20.5 L13.5,22 H10.5 L5.2,5.2 Z'
    },
    s: {
      w: 18, h: 20,
      d: 'M13.8,3.2 C10.2,1.8 4.8,2.8 4.8,6.8 C4.8,10.4 11.8,10.8 11.8,14 C11.8,16 8.2,16.6 4.6,14.8 L3.6,17.6 C8,19.4 14.8,18.2 14.8,13.4 C14.8,9.4 7.8,8.8 7.8,6 C7.8,4.4 10.8,4 13.2,5.4 Z'
    },
    t: {
      w: 18, h: 22,
      d: 'M7.2,2 H10.8 V6.2 H14.5 V9 H10.8 V16.8 C10.8,18.2 12.2,18.4 14.2,17.4 L15,19.8 C11.5,21.5 7.2,20.8 7.2,16.8 V9 H4.5 V6.2 H7.2 Z'
    },
    u: {
      w: 20, h: 20,
      d: 'M4.2,3.5 H8.2 V13.8 C8.2,15.5 10.6,15.8 12.2,14 V3.5 H16.2 V16.2 L17.6,17.5 L15.4,19.2 L12.6,16.8 C10.2,19 4.2,19.2 4.2,14.2 Z'
    },
    d: {
      w: 20, h: 23,
      d: 'M12.2,2 H16 V18.5 L17.4,19.8 L15.2,21.5 L12.4,19.2 C9.8,21.5 4.2,20.8 4.2,14 C4.2,7.5 9.6,6.4 12.2,8.4 Z M12.2,11.2 C10.4,9.8 7.8,10.8 7.8,14 C7.8,17.2 10.4,18 12.2,16.4 Z'
    },
    a: {
      w: 20, h: 20,
      d: 'M5.2,5.2 C8.5,3 15.2,3.2 15.2,8.2 V16.2 L16.6,17.5 L14.4,19.2 L11.8,17 C9.4,19.2 4.2,18.8 4.2,14.4 C4.2,10.5 8.8,9.8 11.6,10.2 V8.4 C11.6,6.4 8.4,6.2 6,7.6 Z M11.6,12.5 C9.4,12.2 7.6,12.8 7.6,14.4 C7.6,16 9.8,16.4 11.6,14.8 Z'
    },
    r: {
      w: 18, h: 20,
      d: 'M4.8,3.8 H8.6 V6.6 C10.4,4.2 13.4,3.4 15.6,4.6 L14.4,8 C12.4,7 9.8,7.8 8.6,10 V18.5 H4.8 Z'
    },
    b: {
      w: 20, h: 23,
      d: 'M4.5,2 H8.3 V8.4 C10.8,6.4 16.2,7.5 16.2,14 C16.2,20.8 10.6,21.5 8,19.2 L5.4,21.4 L3.4,19.6 L4.5,18.2 Z M8.3,11.2 V16.4 C10.1,18 12.6,17.2 12.6,14 C12.6,10.8 10.1,9.8 8.3,11.2 Z'
    },
    e: {
      w: 19, h: 20,
      d: 'M10.2,3.6 C14.6,3.6 16.6,7 16.2,11.6 H7.8 C8.2,14.8 11.2,15.8 14.6,14.2 L15.6,16.8 C11.6,19.2 4.2,18.4 4.2,11.2 C4.2,5.6 7.2,3.6 10.2,3.6 Z M7.8,9.2 H12.6 C12.6,6.8 11.4,6 10.2,6 C8.8,6 8,7.2 7.8,9.2 Z'
    },
    g: {
      w: 20, h: 24,
      d: 'M12.2,4.2 H16 V17.2 C16,22.4 10.4,23.8 5.2,22 L6.2,19.2 C9.6,20.4 12.2,19.6 12.2,17 V15.8 C9.8,17.8 4.4,17 4.4,11.2 C4.4,5.4 9.6,4.2 12.2,6.2 Z M12.2,8.8 C10.4,7.4 8,8.4 8,11.2 C8,14 10.4,14.8 12.2,13.4 Z'
    },
    i: {
      w: 14, h: 23,
      d: 'M7,2.2 L9.6,4.6 L7,7 L4.4,4.6 Z M5.2,8.6 H8.8 V19.5 H5.2 Z'
    },
    n: {
      w: 20, h: 20,
      d: 'M4.5,3.8 H8.3 V6.2 C10.6,4 16.2,4 16.2,8.8 V18.5 H12.4 V9.4 C12.4,7.6 10,7.4 8.3,9 V18.5 H4.5 Z'
    },
    c: {
      w: 18, h: 20,
      d: 'M14.8,5.2 L13.4,7.8 C11,6.4 8,7.4 8,11.2 C8,15 11.2,15.8 14,14.4 L15,17.2 C10.8,19.4 4.2,18.2 4.2,11.2 C4.2,4.6 10.6,3 14.8,5.2 Z'
    }
  };

  function renderVerticalWordPaths(word, frontCenterX, panelTopY, panelBottomY) {
    const letters = word.split('');
    const n = letters.length;
    const availH = panelBottomY - panelTopY - 26;
    const gap = n >= 7 ? 3.5 : 6.5;
    const rawTotalH = letters.reduce((acc, ch) => acc + GLYPHS[ch].h, 0);
    const scale = Math.min(1.08, (availH - gap * (n - 1)) / rawTotalH);
    const scaledTotalH = rawTotalH * scale + gap * (n - 1);
    let cursorY = panelTopY + (panelBottomY - panelTopY - scaledTotalH) / 2;

    const layers = [];
    letters.forEach((ch) => {
      const g = GLYPHS[ch];
      const gw = g.w * scale;
      const gh = g.h * scale;
      const gx = (frontCenterX - gw / 2).toFixed(1);
      const gy = cursorY.toFixed(1);
      const s = scale.toFixed(3);

      layers.push(
        `<g transform="translate(${(Number(gx) + 1.3).toFixed(1)},${(Number(gy) + 1.5).toFixed(1)}) scale(${s})">` +
          `<path d="${g.d}" fill="#6E521C" fill-opacity="0.45"/>` +
        `</g>` +
        `<g transform="translate(${gx},${gy}) scale(${s})">` +
          `<path d="${g.d}" fill="#171917"/>` +
        `</g>`
      );

      cursorY += gh + gap;
    });

    return layers.join('');
  }

  /* =====================================================================
     3. PILASTRA EM PERSPECTIVA LATERAL 3/4 (BASEADA NA FOTO DE REFERÊNCIA)
     ===================================================================== */
  function buildPerspectivePillar(baseX, word, idx) {
    const filterId = `stucco-${idx}`;
    const wordPaths = renderVerticalWordPaths(word, 28, 132, 366);

    return `
    <g transform="translate(${baseX}, 0)">
      <defs>
        <filter id="${filterId}" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" seed="${idx + 11}" result="noise"/>
          <feColorMatrix type="matrix" values="0 0 0 0 0.52  0 0 0 0 0.36  0 0 0 0 0.14  0 0 0 0.22 0" in="noise" result="coloredNoise"/>
          <feComposite operator="in" in="coloredNoise" in2="SourceGraphic"/>
        </filter>
      </defs>

      <!-- Sombra de contato suave no plano transparente -->
      <ellipse cx="12" cy="509" rx="74" ry="8.5" fill="#1E201D" fill-opacity="0.14"/>

      <!-- 1. Luminária cônica superior -->
      <ellipse cx="14" cy="24" rx="31" ry="4.5" fill="#3D3D39" stroke="#23221F" stroke-width="1.3"/>
      <path d="M-14,24.5 L-1,49 L29,49 L42,24.5 Z" fill="#F2EFE4" stroke="#2D2B26" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M23,24.5 L29,49 L42,24.5 Z" fill="#DFD9C7"/>
      <rect x="6" y="49" width="16" height="5" rx="1.5" fill="#4B4A45" stroke="#23221F" stroke-width="1.3"/>
      <rect x="1" y="54" width="26" height="5" rx="1" fill="#2A2926"/>

      <!-- 2. Ábaco e cornija escalonada em perspectiva 3/4 -->
      <polygon points="-16,59 14,57.5 14,65 -16,66.5" fill="#E6DEC8" stroke="#2D2B26" stroke-width="1.2" stroke-linejoin="round"/>
      <polygon points="14,57.5 44,59 44,66.5 14,65" fill="#F5F0E2" stroke="#2D2B26" stroke-width="1.2" stroke-linejoin="round"/>

      <polygon points="-28,66.5 14,64.5 14,72 -28,74" fill="#E5DEC8" stroke="#2D2B26" stroke-width="1.2" stroke-linejoin="round"/>
      <polygon points="14,64.5 56,66.5 56,74 14,72" fill="#F6F2E4" stroke="#2D2B26" stroke-width="1.2" stroke-linejoin="round"/>

      <!-- Moldura saliente da cornija -->
      <polygon points="-44,76 -7,72.5 -7,81.5 -44,85" fill="#E2DAC2" stroke="#2D2B26" stroke-width="1.3" stroke-linejoin="round"/>
      <polygon points="-7,72.5 64,75.5 64,84.5 -7,81.5" fill="#F7F3E6" stroke="#2D2B26" stroke-width="1.3" stroke-linejoin="round"/>

      <!-- Sub-molduras e gola -->
      <polygon points="-39,85 -7,81.5 -7,91 -39,94.5" fill="#D8CEB2" stroke="#2D2B26" stroke-width="1.2" stroke-linejoin="round"/>
      <polygon points="-7,81.5 59,84.5 59,94 -7,91" fill="#EFE9D6" stroke="#2D2B26" stroke-width="1.2" stroke-linejoin="round"/>

      <polygon points="-34,94.5 -7,91 -7,102 -34,105.5" fill="#E2DAC2" stroke="#2D2B26" stroke-width="1.2" stroke-linejoin="round"/>
      <polygon points="-7,91 54,94 54,105 -7,102" fill="#F5F0E2" stroke="#2D2B26" stroke-width="1.2" stroke-linejoin="round"/>

      <!-- 3. Corpo principal da pilastra (face lateral esquerda + face frontal direita) -->
      <polygon points="-31,105.5 -7,102 -7,390 -31,385" fill="#E3DBC4" stroke="#2D2B26" stroke-width="1.4" stroke-linejoin="round"/>
      <polygon points="-7,102 52,105 52,385 -7,390" fill="#F6F2E4" stroke="#2D2B26" stroke-width="1.4" stroke-linejoin="round"/>

      <!-- Painel lateral esquerdo rebaixado em dourado-ocre -->
      <polygon points="-25,134 -13,132 -13,366 -25,362" fill="#E4BA6C" stroke="#7A5B24" stroke-width="1.1" stroke-linejoin="round"/>
      <polygon points="-25,134 -13,132 -13,366 -25,362" fill="#C4923B" filter="url(#${filterId})"/>

      <!-- Painel frontal rebaixado em dourado-ocre (onde fica a inscrição vertical) -->
      <polygon points="3,132 45,134 45,362 3,366" fill="#F2CA7E" stroke="#7A5B24" stroke-width="1.2" stroke-linejoin="round"/>
      <polygon points="3,132 45,134 45,362 3,366" fill="#D59F42" filter="url(#${filterId})"/>
      <!-- Chanfro interno de profundidade no painel frontal -->
      <polyline points="3,366 3,132 45,134" fill="none" stroke="#8F6B29" stroke-width="1.4" stroke-opacity="0.7"/>

      <!-- Inscrição vertical vetorial -->
      ${wordPaths}

      <!-- 4. Cintura / moldura intermediária -->
      <polygon points="-35,385 -7,390 -7,397 -35,392" fill="#D9CFB4" stroke="#2D2B26" stroke-width="1.2" stroke-linejoin="round"/>
      <polygon points="-7,390 56,385 56,392 -7,397" fill="#EFE9D6" stroke="#2D2B26" stroke-width="1.2" stroke-linejoin="round"/>

      <polygon points="-37,392 -7,397 -7,405 -37,400" fill="#E3DBC4" stroke="#2D2B26" stroke-width="1.2" stroke-linejoin="round"/>
      <polygon points="-7,397 58,392 58,400 -7,405" fill="#F7F3E6" stroke="#2D2B26" stroke-width="1.2" stroke-linejoin="round"/>

      <!-- 5. Dado inferior texturizado em dourado-ocre -->
      <polygon points="-33,400 -7,405 -7,466 -33,460" fill="#E2B665" stroke="#2D2B26" stroke-width="1.3" stroke-linejoin="round"/>
      <polygon points="-33,400 -7,405 -7,466 -33,460" fill="#B88632" filter="url(#${filterId})"/>

      <polygon points="-7,405 54,400 54,460 -7,466" fill="#F0C676" stroke="#2D2B26" stroke-width="1.3" stroke-linejoin="round"/>
      <polygon points="-7,405 54,400 54,460 -7,466" fill="#CF983B" filter="url(#${filterId})"/>

      <!-- 6. Base e soco escalonado individual -->
      <polygon points="-38,460 -7,466 -7,474 -38,468" fill="#D9CFB4" stroke="#2D2B26" stroke-width="1.2" stroke-linejoin="round"/>
      <polygon points="-7,466 59,460 59,468 -7,474" fill="#EFE9D6" stroke="#2D2B26" stroke-width="1.2" stroke-linejoin="round"/>

      <polygon points="-43,468 -7,475 -7,484 -43,477" fill="#E3DBC4" stroke="#2D2B26" stroke-width="1.2" stroke-linejoin="round"/>
      <polygon points="-7,475 64,468 64,477 -7,484" fill="#F7F3E6" stroke="#2D2B26" stroke-width="1.2" stroke-linejoin="round"/>

      <polygon points="-47,478 -7,486 -7,506 -47,498" fill="#DDD4BA" stroke="#2D2B26" stroke-width="1.4" stroke-linejoin="round"/>
      <polygon points="-7,486 68,478 68,498 -7,506" fill="#F3EDE0" stroke="#2D2B26" stroke-width="1.4" stroke-linejoin="round"/>
    </g>`;
  }

  function buildPillarsSvg() {
    const specs = [
      { x: 145, word: 'Estudar' },
      { x: 345, word: 'Saber' },
      { x: 825, word: 'Agir' },
      { x: 1025, word: 'Vencer' }
    ];

    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 540" width="1200" height="540" role="img" aria-label="Quatro pilastras em perspectiva com as inscrições Estudar, Saber, Agir e Vencer">' +
      specs.map((s, idx) => buildPerspectivePillar(s.x, s.word, idx)).join('') +
      '</svg>'
    );
  }

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 1) {
      bin += String.fromCharCode(bytes[i]);
    }
    return btoa(bin);
  }

  global.UFVFoco = global.UFVFoco || {};
  global.UFVFoco.LOGO_SVG = LOGO_SVG;
  global.UFVFoco.getLogoDataUri = function () {
    return 'data:image/svg+xml;base64,' + utf8ToBase64(LOGO_SVG);
  };
  global.UFVFoco.buildPillarsSvg = buildPillarsSvg;
  global.UFVFoco.getPillarsDataUri = function () {
    return 'data:image/svg+xml;base64,' + utf8ToBase64(buildPillarsSvg());
  };
})(typeof window !== 'undefined' ? window : globalThis);
