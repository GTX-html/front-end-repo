(() => {
  'use strict';

  const COPY_SVG = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`;
  const CHECK_SVG = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>`;

  // Elements
  const hexInput = document.getElementById('hexInput');
  const hexWrap = document.getElementById('hexWrap');
  const hslHInput = document.getElementById('hslH');
  const hslSInput = document.getElementById('hslS');
  const hslLInput = document.getElementById('hslL');
  const hsvHInput = document.getElementById('hsvH');
  const hsvSInput = document.getElementById('hsvS');
  const hsvVInput = document.getElementById('hsvV');
  const nativePicker = document.getElementById('nativePicker');
  const headerSwatch = document.getElementById('headerSwatch');
  const mainPreview = document.getElementById('mainPreview');
  const mainPreviewLabel = document.getElementById('mainPreviewLabel');
  const hsvCardsEl = document.getElementById('hsvCards');
  const hslCardsEl = document.getElementById('hslCards');
  const toastEl = document.getElementById('toast');

  // Canonical state
  const state = {
    hex: '#3B82F6',
    hsl: { h: 217, s: 91, l: 60 },
    hsv: { h: 217, s: 76, v: 96 },
  };

  let toastTimer = null;

  // ---------- Color helpers ----------
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  const normalizeHue = (h) => {
    const num = Number.isFinite(h) ? h : 0;
    let mod = num % 360;
    if (mod < 0) mod += 360;
    return mod;
  };

  const fmtHue = (h) => {
    const rounded = Math.round(normalizeHue(h) * 10) / 10;
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  };

  const fmtInt = (n) => String(Math.round(clamp(n, 0, 100)));

  const parseHex = (raw) => {
    let clean = String(raw || '').trim().replace(/^#+/, '').replace(/[^0-9a-fA-F]/g, '');
    if (clean.length === 3) {
      clean = clean.split('').map((c) => c + c).join('');
    }
    if (clean.length !== 6) return null;
    return '#' + clean.toUpperCase();
  };

  const hexToRgb = (hex) => {
    const clean = hex.replace('#', '');
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
    };
  };

  const rgbToHex = (r, g, b) => {
    const toByte = (v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0').toUpperCase();
    return `#${toByte(r)}${toByte(g)}${toByte(b)}`;
  };

  const rgbToHsl = (r, g, b) => {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const d = max - min;
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;

    if (d !== 0) {
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case rn: h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60; break;
        case gn: h = ((bn - rn) / d + 2) * 60; break;
        case bn: h = ((rn - gn) / d + 4) * 60; break;
      }
    }

    return {
      h: Math.round(normalizeHue(h)),
      s: Math.round(s * 100),
      l: Math.round(l * 100),
    };
  };

  const hslToRgb = (h, s, l) => {
    const hn = normalizeHue(h);
    const sn = clamp(s, 0, 100) / 100;
    const ln = clamp(l, 0, 100) / 100;
    const c = (1 - Math.abs(2 * ln - 1)) * sn;
    const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
    const m = ln - c / 2;
    let r1 = 0, g1 = 0, b1 = 0;

    if (hn < 60) { r1 = c; g1 = x; }
    else if (hn < 120) { r1 = x; g1 = c; }
    else if (hn < 180) { g1 = c; b1 = x; }
    else if (hn < 240) { g1 = x; b1 = c; }
    else if (hn < 300) { r1 = x; b1 = c; }
    else { r1 = c; b1 = x; }

    return {
      r: Math.round((r1 + m) * 255),
      g: Math.round((g1 + m) * 255),
      b: Math.round((b1 + m) * 255),
    };
  };

  const rgbToHsv = (r, g, b) => {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const d = max - min;
    let h = 0;
    const s = max === 0 ? 0 : d / max;
    const v = max;

    if (d !== 0) {
      switch (max) {
        case rn: h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60; break;
        case gn: h = ((bn - rn) / d + 2) * 60; break;
        case bn: h = ((rn - gn) / d + 4) * 60; break;
      }
    }

    return {
      h: Math.round(normalizeHue(h)),
      s: Math.round(s * 100),
      v: Math.round(v * 100),
    };
  };

  const hsvToRgb = (h, s, v) => {
    const hn = normalizeHue(h);
    const sn = clamp(s, 0, 100) / 100;
    const vn = clamp(v, 0, 100) / 100;
    const c = vn * sn;
    const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
    const m = vn - c;
    let r1 = 0, g1 = 0, b1 = 0;

    if (hn < 60) { r1 = c; g1 = x; }
    else if (hn < 120) { r1 = x; g1 = c; }
    else if (hn < 180) { g1 = c; b1 = x; }
    else if (hn < 240) { g1 = x; b1 = c; }
    else if (hn < 300) { r1 = x; b1 = c; }
    else { r1 = c; b1 = x; }

    return {
      r: Math.round((r1 + m) * 255),
      g: Math.round((g1 + m) * 255),
      b: Math.round((b1 + m) * 255),
    };
  };

  const formatHsl = (hsl) => `hsl(${fmtHue(hsl.h)}, ${fmtInt(hsl.s)}%, ${fmtInt(hsl.l)}%)`;
  const formatHsv = (hsv) => `hsv(${fmtHue(hsv.h)}, ${fmtInt(hsv.s)}%, ${fmtInt(hsv.v)}%)`;

  const relativeLuminance = (hex) => {
    const { r, g, b } = hexToRgb(hex);
    const toLinear = (c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  };

  const contrastRatio = (hexA, hexB) => {
    const l1 = relativeLuminance(hexA);
    const l2 = relativeLuminance(hexB);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  };

  const bestTextColor = (bgHex) => {
    return contrastRatio(bgHex, '#FFFFFF') >= contrastRatio(bgHex, '#111113')
      ? '#FFFFFF'
      : '#111113';
  };

  // ---------- Palettes ----------
  const buildHsvPalette = (baseHsv) => {
    const h = normalizeHue(baseHsv.h);
    const s = clamp(baseHsv.s, 0, 100);
    const v = clamp(baseHsv.v, 0, 100);

    // Cor 2: H - 137.5° (se negativo, + 360°), S = 95%, V = V principal
    let h2 = h - 137.5;
    if (h2 < 0) h2 += 360;

    const specs = [
      { name: 'Cor 1', formula: 'Principal', isPrimary: true, hsv: { h, s: Math.round(s), v: Math.round(v) } },
      { name: 'Cor 2', formula: 'H−137,5° · S 95% · V principal', hsv: { h: h2, s: 95, v: Math.round(v) } },
      { name: 'Cor 3', formula: 'H principal · S×0,618 · V 81%', hsv: { h, s: clamp(Math.round(s * 0.618), 0, 100), v: 81 } },
      { name: 'Cor 4', formula: 'H principal · S principal · V×0,382', hsv: { h, s: Math.round(s), v: clamp(Math.round(v * 0.382), 0, 100) } },
    ];

    return specs.map((item) => {
      if (item.isPrimary) {
        return { ...item, hex: state.hex, hsl: { ...state.hsl }, hsv: { ...state.hsv } };
      }
      const rgb = hsvToRgb(item.hsv.h, item.hsv.s, item.hsv.v);
      const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
      const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
      return { ...item, hex, hsl };
    });
  };

  const buildHslPalette = (baseHsl) => {
    const h = normalizeHue(baseHsl.h);
    const s = clamp(baseHsl.s, 0, 100);
    const l = clamp(baseHsl.l, 0, 100);

    // Cor n2
    const n2S = clamp(Math.round(s * 0.15), 0, 100);
    const n2L = 9;

    // Cor n3 baseada na Cor n2
    const n3S = clamp(Math.round(n2S * 1.618), 0, 100);
    const n3L = clamp(Math.round(n2L * 1.618), 0, 100);

    // Cor n4
    const n4S = clamp(Math.round(s * 0.382), 0, 100);
    const n4L = 90;

    const specs = [
      { name: 'Cor n1', formula: 'Principal', isPrimary: true, hsl: { h, s: Math.round(s), l: Math.round(l) } },
      { name: 'Cor n2', formula: 'H principal · S×0,15 · L 9%', hsl: { h, s: n2S, l: n2L } },
      { name: 'Cor n3', formula: 'H principal · S(n2)×1,618 · L(n2)×1,618', hsl: { h, s: n3S, l: n3L } },
      { name: 'Cor n4', formula: 'H principal · S×0,382 · L 90%', hsl: { h, s: n4S, l: n4L } },
    ];

    return specs.map((item) => {
      if (item.isPrimary) {
        return { ...item, hex: state.hex, hsl: { ...state.hsl }, hsv: { ...state.hsv } };
      }
      const rgb = hslToRgb(item.hsl.h, item.hsl.s, item.hsl.l);
      const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
      const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
      return { ...item, hex, hsv };
    });
  };

  // ---------- Clipboard ----------
  const showToast = (msg) => {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1400);
  };

  const copyText = async (text, triggerEl) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }

    if (triggerEl && triggerEl.classList.contains('code-row')) {
      triggerEl.classList.add('copied');
      const icon = triggerEl.querySelector('.copy-icon');
      if (icon) icon.innerHTML = CHECK_SVG;
      setTimeout(() => {
        triggerEl.classList.remove('copied');
        if (icon) icon.innerHTML = COPY_SVG;
      }, 1100);
    }

    showToast(`Copiado: ${text}`);
  };

  // ---------- Card renderer ----------
  const renderCards = (container, palette) => {
    container.innerHTML = '';

    palette.forEach((color) => {
      const textOnSwatch = bestTextColor(color.hex);
      const tagBg = textOnSwatch === '#FFFFFF' ? 'rgba(0,0,0,0.28)' : 'rgba(255,255,255,0.58)';
      const hslStr = formatHsl(color.hsl);
      const hsvStr = formatHsv(color.hsv);

      const card = document.createElement('article');
      card.className = 'color-card';
      card.innerHTML = `
        <div class="card-swatch" style="background:${color.hex}; color:${textOnSwatch};">
          <span class="card-tag" style="background:${tagBg}; color:${textOnSwatch};">${color.name}</span>
          <span class="card-formula">${color.formula}</span>
        </div>
        <div class="card-codes">
          <button type="button" class="code-row" data-copy="${color.hex}" aria-label="Copiar HEX de ${color.name}">
            <span class="code-meta">
              <span class="code-label">HEX</span>
              <span class="code-value">${color.hex}</span>
            </span>
            <span class="copy-icon">${COPY_SVG}</span>
          </button>
          <button type="button" class="code-row" data-copy="${hslStr}" aria-label="Copiar HSL de ${color.name}">
            <span class="code-meta">
              <span class="code-label">HSL</span>
              <span class="code-value">${hslStr}</span>
            </span>
            <span class="copy-icon">${COPY_SVG}</span>
          </button>
          <button type="button" class="code-row" data-copy="${hsvStr}" aria-label="Copiar HSV de ${color.name}">
            <span class="code-meta">
              <span class="code-label">HSV</span>
              <span class="code-value">${hsvStr}</span>
            </span>
            <span class="copy-icon">${COPY_SVG}</span>
          </button>
        </div>
      `;

      card.querySelectorAll('.code-row').forEach((btn) => {
        btn.addEventListener('click', () => copyText(btn.dataset.copy, btn));
      });

      container.appendChild(card);
    });
  };

  // ---------- Preview updaters ----------
  const updateDots = (prefix, palette) => {
    palette.forEach((c, i) => {
      const dot = document.querySelector(`[data-dot="${prefix}-${i}"]`);
      if (dot) dot.style.backgroundColor = c.hex;
    });
  };

  const updateHsvTest = (palette) => {
    const [c1, c2, c3, c4] = palette;
    const root = document.getElementById('hsvTest');
    const bar = document.getElementById('hsvTestBar');
    const logo = document.getElementById('hsvTestLogo');
    const pill = document.getElementById('hsvTestPill');
    const card = document.getElementById('hsvTestCard');
    const eyebrow = document.getElementById('hsvTestEyebrow');
    const btnPrimary = document.getElementById('hsvTestBtnPrimary');
    const btnSecondary = document.getElementById('hsvTestBtnSecondary');

    root.style.backgroundColor = c4.hex;
    root.style.color = bestTextColor(c4.hex);

    bar.style.backgroundColor = c1.hex;
    bar.style.color = bestTextColor(c1.hex);
    logo.style.backgroundColor = c2.hex;

    pill.style.backgroundColor = c2.hex;
    pill.style.color = bestTextColor(c2.hex);

    card.style.backgroundColor = c3.hex;
    card.style.color = bestTextColor(c3.hex);
    eyebrow.style.color = contrastRatio(c3.hex, c4.hex) >= 3 ? c4.hex : bestTextColor(c3.hex);

    btnPrimary.style.backgroundColor = c1.hex;
    btnPrimary.style.color = bestTextColor(c1.hex);

    btnSecondary.style.backgroundColor = c2.hex;
    btnSecondary.style.color = bestTextColor(c2.hex);

    [c1, c2, c3, c4].forEach((c, i) => {
      const strip = document.getElementById(`hsvStrip${i}`);
      if (strip) {
        strip.style.backgroundColor = c.hex;
        strip.style.color = bestTextColor(c.hex);
        strip.textContent = `${c.name} · ${c.hex}`;
      }
    });
  };

  const updateHslTest = (palette) => {
    const [n1, n2, n3, n4] = palette;
    const root = document.getElementById('hslTest');
    const bar = document.getElementById('hslTestBar');
    const logo = document.getElementById('hslTestLogo');
    const pill = document.getElementById('hslTestPill');
    const card = document.getElementById('hslTestCard');
    const eyebrow = document.getElementById('hslTestEyebrow');
    const btnPrimary = document.getElementById('hslTestBtnPrimary');
    const btnSecondary = document.getElementById('hslTestBtnSecondary');
    const metric1 = document.getElementById('hslMetric1');
    const metric2 = document.getElementById('hslMetric2');
    const contrastEl = document.getElementById('hslContrastRatio');
    const accentHexEl = document.getElementById('hslAccentHex');

    root.style.backgroundColor = n2.hex;
    root.style.color = n4.hex;
    root.style.borderColor = n3.hex;

    bar.style.backgroundColor = n3.hex;
    bar.style.color = n4.hex;
    logo.style.backgroundColor = n1.hex;

    pill.style.backgroundColor = n1.hex;
    pill.style.color = bestTextColor(n1.hex);

    card.style.backgroundColor = n3.hex;
    card.style.color = n4.hex;
    eyebrow.style.color = contrastRatio(n3.hex, n1.hex) >= 3 ? n1.hex : n4.hex;

    btnPrimary.style.backgroundColor = n1.hex;
    btnPrimary.style.color = bestTextColor(n1.hex);

    btnSecondary.style.backgroundColor = 'transparent';
    btnSecondary.style.border = `1px solid ${n4.hex}`;
    btnSecondary.style.color = n4.hex;

    metric1.style.backgroundColor = n3.hex;
    metric1.style.color = n4.hex;
    metric2.style.backgroundColor = n1.hex;
    metric2.style.color = bestTextColor(n1.hex);

    const ratio = contrastRatio(n2.hex, n4.hex).toFixed(1);
    contrastEl.textContent = `${ratio}:1`;
    accentHexEl.textContent = n1.hex;
  };

  // ---------- Master render ----------
  const renderAll = (source) => {
    // Sync inputs except the one being typed in
    if (source !== 'hex') {
      hexInput.value = state.hex.slice(1);
      hexWrap.classList.remove('invalid');
    }
    if (source !== 'hsl') {
      hslHInput.value = fmtHue(state.hsl.h);
      hslSInput.value = fmtInt(state.hsl.s);
      hslLInput.value = fmtInt(state.hsl.l);
    }
    if (source !== 'hsv') {
      hsvHInput.value = fmtHue(state.hsv.h);
      hsvSInput.value = fmtInt(state.hsv.s);
      hsvVInput.value = fmtInt(state.hsv.v);
    }
    if (source !== 'picker') {
      nativePicker.value = state.hex.toLowerCase();
    }

    // Main preview & header swatch
    headerSwatch.style.backgroundColor = state.hex;
    mainPreview.style.backgroundColor = state.hex;
    mainPreviewLabel.textContent = state.hex;

    // Generate & render palettes
    const hsvPalette = buildHsvPalette(state.hsv);
    const hslPalette = buildHslPalette(state.hsl);

    renderCards(hsvCardsEl, hsvPalette);
    renderCards(hslCardsEl, hslPalette);
    updateDots('hsv', hsvPalette);
    updateDots('hsl', hslPalette);
    updateHsvTest(hsvPalette);
    updateHslTest(hslPalette);
  };

  // ---------- State updaters ----------
  const applyHex = (hex, source = 'hex') => {
    const rgb = hexToRgb(hex);
    state.hex = hex;
    state.hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    state.hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
    renderAll(source);
  };

  const applyHsl = () => {
    const hRaw = parseFloat(hslHInput.value);
    const sRaw = parseFloat(hslSInput.value);
    const lRaw = parseFloat(hslLInput.value);
    if ([hRaw, sRaw, lRaw].some((n) => Number.isNaN(n))) return;

    const h = normalizeHue(hRaw);
    const s = clamp(sRaw, 0, 100);
    const l = clamp(lRaw, 0, 100);
    const rgb = hslToRgb(h, s, l);

    state.hsl = { h, s, l };
    state.hex = rgbToHex(rgb.r, rgb.g, rgb.b);
    state.hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
    renderAll('hsl');
  };

  const applyHsv = () => {
    const hRaw = parseFloat(hsvHInput.value);
    const sRaw = parseFloat(hsvSInput.value);
    const vRaw = parseFloat(hsvVInput.value);
    if ([hRaw, sRaw, vRaw].some((n) => Number.isNaN(n))) return;

    const h = normalizeHue(hRaw);
    const s = clamp(sRaw, 0, 100);
    const v = clamp(vRaw, 0, 100);
    const rgb = hsvToRgb(h, s, v);

    state.hsv = { h, s, v };
    state.hex = rgbToHex(rgb.r, rgb.g, rgb.b);
    state.hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    renderAll('hsv');
  };

  // ---------- Event listeners ----------
  hexInput.addEventListener('input', () => {
    const stripped = hexInput.value.replace(/^#+/, '').toUpperCase();
    if (hexInput.value !== stripped) {
      const pos = Math.max(0, (hexInput.selectionStart || 0) - (hexInput.value.length - stripped.length));
      hexInput.value = stripped;
      try { hexInput.setSelectionRange(pos, pos); } catch {}
    }

    const parsed = parseHex(stripped);
    if (parsed) {
      hexWrap.classList.remove('invalid');
      applyHex(parsed, 'hex');
    } else if (stripped.length > 0) {
      hexWrap.classList.add('invalid');
    } else {
      hexWrap.classList.remove('invalid');
    }
  });

  hexInput.addEventListener('blur', () => {
    if (!parseHex(hexInput.value)) {
      hexInput.value = state.hex.slice(1);
      hexWrap.classList.remove('invalid');
    }
  });

  [hslHInput, hslSInput, hslLInput].forEach((input) => {
    input.addEventListener('input', applyHsl);
  });

  [hsvHInput, hsvSInput, hsvVInput].forEach((input) => {
    input.addEventListener('input', applyHsv);
  });

  nativePicker.addEventListener('input', () => {
    applyHex(nativePicker.value.toUpperCase(), 'picker');
  });

  mainPreview.addEventListener('click', () => nativePicker.click());

  document.querySelectorAll('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.copyTarget;
      if (target === 'hex') copyText(state.hex);
      else if (target === 'hsl') copyText(formatHsl(state.hsl));
      else if (target === 'hsv') copyText(formatHsv(state.hsv));
    });
  });

  // Initial render
  applyHex('#3B82F6', 'init');
})();
