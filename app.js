'use strict';

(() => {
  const Engine = globalThis.FoldEngine;
  const el = id => document.getElementById(id);

  const LANG_KEY = 'fold-clap.language';
  const SAVE_KEY = 'fold-clap.stats.v1';

  const SOUND_ON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.8a8.8 8.8 0 0 1 0 12.4"/></svg>';
  const SOUND_OFF_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M16 9l5 6"/><path d="M21 9l-5 6"/></svg>';

  const RANK_SVGS = {
    plane: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11.5L21 4l-7.5 17-2.6-6.9L3 11.5z"/><path d="M10.9 14.1L21 4"/></svg>',
    crane: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 14l7-4 5-6 3 6 3-1-4 5-5 5-4-3-5-2z"/><path d="M10 10l4 5"/></svg>',
    lotus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4c2.4 3.2 3.2 6.8 0 11-3.2-4.2-2.4-7.8 0-11z"/><path d="M12 15c-4.2-.6-7-3-8-6.5 3.4.3 5.9 2.1 8 6.5z"/><path d="M12 15c4.2-.6 7-3 8-6.5-3.4.3-5.9 2.1-8 6.5z"/><path d="M5 18.5h14"/></svg>',
    phoenix: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.5 5.5L20 7l-3.5 6 2.5 5-7-2.5L5 18l2.5-5L4 7l5.5 1.5L12 3z"/><path d="M12 8.5v7"/></svg>',
    crown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17l2-9 4.5 4L12 6l2.5 6L19 8l2 9H3z"/><path d="M4 20h16"/></svg>'
  };

  const CREASE_ARROW_SVGS = {
    right: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5L10.5 8 6 12.5"/></svg>',
    left: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.5L5.5 8 10 12.5"/></svg>',
    down: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 6L8 10.5 12.5 6"/></svg>',
    up: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 10L8 5.5 12.5 10"/></svg>'
  };

  const UI_TEXT = {
    en: {
      modeEndless: 'Endless',
      modeDaily: 'Daily Fold',
      score: 'Score',
      best: 'Best',
      folds: 'Folds',
      left: 'Dots Left',
      restart: 'Restart',
      restartConfirm: 'Tap again to restart',
      playAgain: 'Play Again',
      share: 'Share',
      copyReport: 'Share Report',
      copied: 'Crease report copied!',
      shared: 'Crease report shared!',
      copyFailed: 'Copy unavailable here.',
      hintIdle: 'Drag paper or hold a crease edge to preview & fold',
      hintDailyIdle: 'Daily Fold — clear all dots in the fewest folds',
      previewEmpty: 'No dots on this flap — release to cancel',
      previewTransfer: n => `Stamp ${n} dot${n > 1 ? 's' : ''} across · All dots −1 life`,
      previewSmash1: 'CLAP! Smash 1 pair · +100 pts · Surviving −1 life',
      previewResonance: n => `RESONANCE! Smash ${n} pairs · All surviving dots +1 life (max 4)`,
      previewShockwave: n => `SHOCKWAVE! Smash ${n} pairs + shatter 1 lowest-life dot`,
      overTitle: 'Paper Burst',
      overSub: 'An ink dot ran out of life.',
      wonTitle: 'Origami Cleared!',
      wonSub: (folds, day) => `Daily ${day} cleared in ${folds} folds!`,
      totemBest: n => n > 0 ? `Best fold · ${n}× symmetry` : 'First fold awaits',
      metricsEndless: (score, best, folds, smash) => `Score ${score} (Best ${best}) · ${folds} folds · Max ${smash}×`,
      metricsDaily: (folds, best, smash) => `${folds} folds${best ? ` (Best ${best})` : ''} · Max ${smash}× smash`,
      soundOn: 'Sound on',
      soundOff: 'Sound muted',
      creaseLabel: (axis, line, dir) => axis === 'v'
        ? `Fold vertical crease ${line} ${dir}`
        : `Fold horizontal crease ${line} ${dir}`,
      ranks: {
        plane: 'Paper Plane',
        crane: 'Paper Crane',
        lotus: 'Origami Lotus',
        phoenix: 'Phoenix',
        crown: 'Crown'
      },
      rulesTitle: 'How to Play',
      rule1: 'Drag anywhere on the 6×6 paper (or press and hold an edge crease marker to preview, release to fold).',
      rule2: 'Colliding ink dots smash and clear together, regardless of remaining life.',
      rule3: 'Lone dots on the folded flap stamp across to the mirror cell (alternating grid tint hints parity).',
      rule4: 'Dots start at life 4 (number = turns left). Normally all dots lose 1 life per fold; 0 = Game Over.',
      rule5: 'Smash 2+ pairs in one fold: no countdown & all surviving dots heal +1 life (max 4).',
      rule6: 'Smash 3+ pairs in one fold: also shatters 1 lowest-life dot automatically.',
      rule7: 'Daily Fold uses 10 fixed dots with no new spawns; if 1 lone dot remains after a smash, Final Echo clears it automatically.'
    },
    'zh-TW': {
      modeEndless: '無盡模式',
      modeDaily: '每日一紙',
      score: '分數',
      best: '最高分',
      folds: '摺數',
      left: '剩餘墨點',
      restart: '重開',
      restartConfirm: '再按一次重開',
      playAgain: '再摺一局',
      share: '分享戰報',
      copyReport: '分享摺痕戰報',
      copied: '已複製摺痕戰報！',
      shared: '已分享摺痕戰報！',
      copyFailed: '此環境無法自動複製。',
      hintIdle: '單指拖曳紙面，或按住邊緣箭頭預覽後放開對摺',
      hintDailyIdle: '每日一紙 — 用最少摺數清空全盤',
      previewEmpty: '這側沒有墨點 — 鬆手取消',
      previewTransfer: n => `移印搬家 ${n} 顆 · 回合結束全場 −1`,
      previewSmash1: '啪！拍碎 1 對 · +100 分 · 存活點 −1',
      previewResonance: n => `雙對共振！拍碎 ${n} 對 · 不倒數且全員回血 +1（上限 4）`,
      previewShockwave: n => `三對震波！拍碎 ${n} 對＋額外震碎最危急 1 顆`,
      overTitle: '墨點爆裂',
      overSub: '有墨點壽命歸零了。',
      wonTitle: '全盤清場！',
      wonSub: (folds, day) => `每日一紙 ${day} · ${folds} 摺完美清空！`,
      totemBest: n => n > 0 ? `最高單摺圖騰 · ${n} 對重合` : '尚無拍碎紀錄',
      metricsEndless: (score, best, folds, smash) => `分數 ${score}（最高 ${best}）· ${folds} 摺 · 單摺最高 ${smash} 對`,
      metricsDaily: (folds, best, smash) => `共 ${folds} 摺${best ? `（今日最佳 ${best} 摺）` : ''} · 單摺最高 ${smash} 對`,
      soundOn: '音效開啟',
      soundOff: '音效靜音',
      creaseLabel: (axis, line, dir) => {
        const dirZh = { right: '向右對摺', left: '向左對摺', down: '向下對摺', up: '向上對摺' }[dir] || dir;
        return axis === 'v' ? `垂直摺線 ${line} ${dirZh}` : `水平摺線 ${line} ${dirZh}`;
      },
      ranks: {
        plane: '紙飛機',
        crane: '千紙鶴',
        lotus: '蓮花',
        phoenix: '鳳凰',
        crown: '皇冠'
      },
      rulesTitle: '規則與操作',
      rule1: '單指在 6×6 紙面任一處拖曳，或按住邊緣箭頭預覽、移開取消、放開對摺。',
      rule2: '兩個墨點重合不論剩餘壽命直接雙雙拍碎清場。',
      rule3: '折疊面上的落單墨點會移印搬家到鏡像對面（淡棋盤格紋可提示奇偶格對應）。',
      rule4: '墨點上數字為剩餘回合（新點為 4）。拍碎 0～1 對時回合結束全場 −1，歸 0 爆裂。',
      rule5: '單摺拍碎 ≥2 對：本回合不倒數，存活點全體回血 +1（上限 4）。',
      rule6: '單摺拍碎 ≥3 對：額外自動震碎場上壽命最低的 1 顆危急點（拖曳時會標示鎖定框）。',
      rule7: '每日一紙固定 10 顆墨點且不補新點；拍碎後若場上僅剩最後 1 顆，會觸發「終局餘震」自動清場。'
    }
  };

  // --- Language & Shell Initialization ---
  const language = el('language');
  const dialog = document.querySelector('dialog');
  let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  try { choice ||= matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}
  el('version').textContent = RELEASE + ' · Beta';

  language.add(new Option('', 'auto'));
  for (const [code, text] of Object.entries(messages)) {
    language.add(new Option(text.name, code));
  }

  function currentLang() {
    return choice || detectLanguage(navigator.languages, navigator.language);
  }

  function ui() {
    const code = currentLang();
    if (code === 'zh-TW' || code === 'zh-CN') return UI_TEXT['zh-TW'];
    return UI_TEXT.en;
  }

  // --- Persistence ---
  function loadStats() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          bestScore: Number(parsed.bestScore) || 0,
          bestSmash: Number(parsed.bestSmash) || 0,
          dailyBest: parsed.dailyBest && typeof parsed.dailyBest === 'object' ? parsed.dailyBest : {},
          muted: Boolean(parsed.muted)
        };
      }
    } catch {}
    return { bestScore: 0, bestSmash: 0, dailyBest: {}, muted: false };
  }

  function saveStats() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(stats));
    } catch {}
  }

  const stats = loadStats();

  // --- WebAudio Procedural Sound Engine ---
  let audioCtx = null;
  function ensureAudio() {
    if (stats.muted) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playRustle() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.04);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    }
    const noiseNode = ctx.createBufferSource();
    noiseNode.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    filter.Q.value = 1.6;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    noiseNode.connect(filter).connect(gain).connect(ctx.destination);
    noiseNode.start(now);
  }

  function playClap(pairCount, resonance, shockwave, finalEcho) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Crisp paper slap transient
    const len = Math.floor(ctx.sampleRate * 0.075);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, 2.4);
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = pairCount > 0 ? 1450 : 950;
    hp.Q.value = 0.9;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(pairCount > 0 ? 0.24 : 0.12, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    noise.connect(hp).connect(ng).connect(ctx.destination);
    noise.start(now);

    // Body thump
    const thump = ctx.createOscillator();
    thump.type = 'triangle';
    thump.frequency.setValueAtTime(190, now);
    thump.frequency.exponentialRampToValueAtTime(68, now + 0.07);
    const tg = ctx.createGain();
    tg.gain.setValueAtTime(0.18, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    thump.connect(tg).connect(ctx.destination);
    thump.start(now);
    thump.stop(now + 0.08);

    // Pentatonic chimes for smashed pairs
    const penta = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    for (let i = 0; i < Math.min(pairCount, 6); i++) {
      const t = now + 0.03 + i * 0.055;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(penta[i], t);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    }

    // Resonance warm shimmer
    if (resonance) {
      const freqs = [392.0, 523.25, 659.25];
      freqs.forEach(f => {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + 0.06);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now + 0.06);
        g.gain.linearRampToValueAtTime(0.055, now + 0.14);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
        osc.connect(g).connect(ctx.destination);
        osc.start(now + 0.06);
        osc.stop(now + 0.5);
      });
    }

    // Shockwave deep sub-bass
    if (shockwave) {
      const sub = ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(98, now + 0.04);
      sub.frequency.exponentialRampToValueAtTime(36, now + 0.42);
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.28, now + 0.04);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
      sub.connect(sg).connect(ctx.destination);
      sub.start(now + 0.04);
      sub.stop(now + 0.46);
    }

    // Daily mode Final Echo gentle harmonic chime
    if (finalEcho) {
      const echoOsc = ctx.createOscillator();
      echoOsc.type = 'sine';
      echoOsc.frequency.setValueAtTime(1046.5, now + 0.14);
      const eg = ctx.createGain();
      eg.gain.setValueAtTime(0.001, now + 0.14);
      eg.gain.linearRampToValueAtTime(0.12, now + 0.17);
      eg.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
      echoOsc.connect(eg).connect(ctx.destination);
      echoOsc.start(now + 0.14);
      echoOsc.stop(now + 0.58);
    }
  }

  function playEndSound(won) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = won ? [523.25, 659.25, 783.99, 1046.5] : [261.63, 220.0, 174.61];
    notes.forEach((f, i) => {
      const t = now + i * 0.09;
      const osc = ctx.createOscillator();
      osc.type = won ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, t);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  // --- Game State & Animation ---
  let state = Engine.createInitialState('endless');
  let drag = null; // { pointerId, startX, startY, curX, curY, axis, line, dir, progress, preview }
  let hoverCrease = null; // { axis, line, dir, preview }
  let pressedCrease = null; // { btn, pointerId, axis, line, dir, preview, inside }
  let anim = null; // { phase: 'shut'|'open', startMs, prevGrid, fold, result }
  let particles = [];
  let rings = [];
  let shockBeams = [];
  let rafId = 0;
  let restartArmed = false;
  let restartConfirmTimer = 0;
  let toastTimer = 0;

  const prefersReducedMotion = () =>
    Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function showToast(msg, duration = 2400) {
    const toast = el('appToast');
    if (!toast || !msg) return;
    toast.textContent = msg;
    clearTimeout(toastTimer);
    try {
      if (typeof toast.showPopover === 'function') {
        if (toast.matches(':popover-open')) toast.hidePopover();
        toast.showPopover();
      } else {
        toast.classList.add('is-open');
      }
    } catch {
      toast.classList.add('is-open');
    }
    toastTimer = setTimeout(() => {
      try {
        if (typeof toast.hidePopover === 'function' && toast.matches(':popover-open')) {
          toast.hidePopover();
        }
      } catch {}
      toast.classList.remove('is-open');
    }, duration);
  }

  function disarmRestart() {
    clearTimeout(restartConfirmTimer);
    restartConfirmTimer = 0;
    restartArmed = false;
    const btn = el('restartBtn');
    if (btn) {
      btn.classList.remove('btn-confirm');
      btn.textContent = ui().restart;
    }
  }

  // Expose safe update guard for site.js
  window.canApplyFoldUpdate = () => state.folds === 0 || state.status !== 'playing';

  // --- Offscreen Washi Paper Texture ---
  const paperPatternCanvas = document.createElement('canvas');
  paperPatternCanvas.width = 160;
  paperPatternCanvas.height = 160;
  (() => {
    const pctx = paperPatternCanvas.getContext('2d');
    pctx.fillStyle = '#fcfbf7';
    pctx.fillRect(0, 0, 160, 160);
    const rng = Engine.mulberry32(42071);
    for (let i = 0; i < 420; i++) {
      const x = rng() * 160;
      const y = rng() * 160;
      const len = 3 + rng() * 9;
      const ang = rng() * Math.PI;
      pctx.strokeStyle = rng() > 0.5 ? 'rgba(180,170,152,0.11)' : 'rgba(255,255,255,0.45)';
      pctx.lineWidth = 0.7;
      pctx.beginPath();
      pctx.moveTo(x, y);
      pctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      pctx.stroke();
    }
  })();

  // --- Canvas & Crease Handle Setup ---
  const canvas = el('boardCanvas');
  const ctx = canvas.getContext('2d');
  const canvasBox = el('canvasBox');
  let boardPx = 360;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resizeCanvas() {
    const rect = canvasBox.getBoundingClientRect();
    boardPx = Math.max(200, Math.round(rect.width));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(boardPx * dpr);
    canvas.height = Math.round(boardPx * dpr);
    requestRender();
  }

  function makeCreaseButton(axis, line, dir, posStyleProp, pct) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'crease-btn';
    btn.dataset.axis = axis;
    btn.dataset.line = String(line);
    btn.dataset.dir = dir;
    btn.style[posStyleProp] = pct + '%';
    btn.style[posStyleProp === 'left' ? 'top' : 'left'] = '50%';
    btn.innerHTML = CREASE_ARROW_SVGS[dir] || '';
    btn.setAttribute('aria-label', ui().creaseLabel(axis, line, dir));
    attachCreaseEvents(btn, axis, line, dir);
    return btn;
  }

  function buildCreaseHandles() {
    const top = el('creasesTop');
    const bottom = el('creasesBottom');
    const left = el('creasesLeft');
    const right = el('creasesRight');
    top.innerHTML = '';
    bottom.innerHTML = '';
    left.innerHTML = '';
    right.innerHTML = '';

    for (let k = 1; k <= 5; k++) {
      const pct = (k / Engine.SIZE) * 100;
      const vDirTop = k <= 3 ? 'right' : 'left';
      const vDirBot = k >= 3 ? 'left' : 'right';
      const hDirLeft = k <= 3 ? 'down' : 'up';
      const hDirRight = k >= 3 ? 'up' : 'down';

      top.appendChild(makeCreaseButton('v', k, vDirTop, 'left', pct));
      bottom.appendChild(makeCreaseButton('v', k, vDirBot, 'left', pct));
      left.appendChild(makeCreaseButton('h', k, hDirLeft, 'top', pct));
      right.appendChild(makeCreaseButton('h', k, hDirRight, 'top', pct));
    }
  }

  function isPointerNearButton(btn, clientX, clientY) {
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return Math.hypot(clientX - cx, clientY - cy) <= 38;
  }

  function attachCreaseEvents(btn, axis, line, dir) {
    btn.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch' || pressedCrease || anim || state.status !== 'playing') return;
      const preview = Engine.previewFold(state.grid, axis, line, dir);
      hoverCrease = { axis, line, dir, preview };
      updatePreviewBanner(preview);
      requestRender();
    });

    btn.addEventListener('pointerleave', () => {
      if (pressedCrease) return;
      if (hoverCrease && hoverCrease.axis === axis && hoverCrease.line === line && hoverCrease.dir === dir) {
        hoverCrease = null;
        updatePreviewBanner(null);
        requestRender();
      }
    });

    btn.addEventListener('pointerdown', e => {
      if (anim || state.status !== 'playing') return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      ensureAudio();
      try { btn.setPointerCapture(e.pointerId); } catch {}
      const preview = Engine.previewFold(state.grid, axis, line, dir);
      pressedCrease = { btn, pointerId: e.pointerId, axis, line, dir, preview, inside: true };
      hoverCrease = { axis, line, dir, preview };
      btn.classList.add('active');
      playRustle();
      updatePreviewBanner(preview);
      requestRender();
    });

    btn.addEventListener('pointermove', e => {
      if (!pressedCrease || pressedCrease.pointerId !== e.pointerId || pressedCrease.btn !== btn) return;
      const inside = isPointerNearButton(btn, e.clientX, e.clientY);
      if (inside === pressedCrease.inside) return;
      pressedCrease.inside = inside;
      btn.classList.toggle('active', inside);
      if (inside) {
        hoverCrease = { axis, line, dir, preview: pressedCrease.preview };
        updatePreviewBanner(pressedCrease.preview);
      } else {
        hoverCrease = null;
        updatePreviewBanner(null);
      }
      requestRender();
    });

    function endCreasePress(e, cancelled) {
      if (!pressedCrease || pressedCrease.pointerId !== e.pointerId || pressedCrease.btn !== btn) return;
      const active = pressedCrease;
      pressedCrease = null;
      btn.classList.remove('active');
      hoverCrease = null;
      try { btn.releasePointerCapture(e.pointerId); } catch {}

      if (!cancelled && active.inside && active.preview && active.preview.valid) {
        executeFold(axis, line, dir, 0.55);
      } else {
        updatePreviewBanner(null);
        requestRender();
      }
    }

    btn.addEventListener('pointerup', e => endCreasePress(e, false));
    btn.addEventListener('pointercancel', e => endCreasePress(e, true));

    // Keyboard accessibility: focus previews, Enter/Space folds
    btn.addEventListener('focus', () => {
      if (pressedCrease || anim || state.status !== 'playing') return;
      const preview = Engine.previewFold(state.grid, axis, line, dir);
      hoverCrease = { axis, line, dir, preview };
      updatePreviewBanner(preview);
      requestRender();
    });

    btn.addEventListener('blur', () => {
      if (pressedCrease) return;
      if (hoverCrease && hoverCrease.axis === axis && hoverCrease.line === line && hoverCrease.dir === dir) {
        hoverCrease = null;
        updatePreviewBanner(null);
        requestRender();
      }
    });

    btn.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      if (anim || state.status !== 'playing') return;
      e.preventDefault();
      hoverCrease = null;
      executeFold(axis, line, dir, 0.55);
    });
  }

  // --- Whole-Board Single-Finger Dragging ---
  function getLocalCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  function computeFoldFromDrag(startX, startY, curX, curY) {
    const dx = curX - startX;
    const dy = curY - startY;
    const dist = Math.hypot(dx, dy);
    if (dist < 16) return null;

    const cell = boardPx / Engine.SIZE;
    let axis, dir, line;

    if (Math.abs(dx) >= Math.abs(dy)) {
      axis = 'v';
      dir = dx > 0 ? 'right' : 'left';
      const c0 = Math.max(0, Math.min(Engine.SIZE - 1, Math.floor(startX / cell)));
      const c1 = Math.max(0, Math.min(Engine.SIZE - 1, Math.floor(curX / cell)));
      const rawLine = Math.round((c0 + c1 + 1) / 2);
      if (dir === 'right') {
        line = Math.max(1, Math.min(3, rawLine));
      } else {
        line = Math.max(3, Math.min(5, rawLine));
      }
    } else {
      axis = 'h';
      dir = dy > 0 ? 'down' : 'up';
      const r0 = Math.max(0, Math.min(Engine.SIZE - 1, Math.floor(startY / cell)));
      const r1 = Math.max(0, Math.min(Engine.SIZE - 1, Math.floor(curY / cell)));
      const rawLine = Math.round((r0 + r1 + 1) / 2);
      if (dir === 'down') {
        line = Math.max(1, Math.min(3, rawLine));
      } else {
        line = Math.max(3, Math.min(5, rawLine));
      }
    }

    const progress = Math.max(0.18, Math.min(0.92, dist / (cell * 2.2)));
    return { axis, line, dir, progress };
  }

  canvas.addEventListener('pointerdown', e => {
    if (anim || state.status !== 'playing') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    hoverCrease = null;
    const pt = getLocalCoords(e);
    canvas.setPointerCapture(e.pointerId);
    drag = {
      pointerId: e.pointerId,
      startX: pt.x,
      startY: pt.y,
      curX: pt.x,
      curY: pt.y,
      axis: null,
      line: null,
      dir: null,
      progress: 0,
      preview: null
    };
    ensureAudio();
    requestRender();
  });

  canvas.addEventListener('pointermove', e => {
    if (!drag || drag.pointerId !== e.pointerId) return;
    const pt = getLocalCoords(e);
    drag.curX = pt.x;
    drag.curY = pt.y;
    const computed = computeFoldFromDrag(drag.startX, drag.startY, pt.x, pt.y);
    if (!computed) {
      drag.axis = null;
      drag.preview = null;
      updatePreviewBanner(null);
      requestRender();
      return;
    }
    const changed = drag.axis !== computed.axis || drag.line !== computed.line || drag.dir !== computed.dir;
    drag.axis = computed.axis;
    drag.line = computed.line;
    drag.dir = computed.dir;
    drag.progress = computed.progress;
    if (changed) {
      drag.preview = Engine.previewFold(state.grid, drag.axis, drag.line, drag.dir);
      playRustle();
      updatePreviewBanner(drag.preview);
    }
    requestRender();
  });

  function finishDrag(e, cancelled) {
    if (!drag || drag.pointerId !== e.pointerId) return;
    const activeDrag = drag;
    drag = null;
    try { canvas.releasePointerCapture(e.pointerId); } catch {}

    if (!cancelled && activeDrag.axis && activeDrag.preview && activeDrag.preview.valid) {
      executeFold(activeDrag.axis, activeDrag.line, activeDrag.dir, activeDrag.progress);
    } else {
      updatePreviewBanner(null);
      requestRender();
    }
  }

  canvas.addEventListener('pointerup', e => finishDrag(e, false));
  canvas.addEventListener('pointercancel', e => finishDrag(e, true));

  // --- Execute Fold + Impact Animation ---
  function executeFold(axis, line, dir, startProgress = 0.25) {
    disarmRestart();
    const prevGrid = Engine.cloneGrid(state.grid);
    const res = Engine.applyFold(state, axis, line, dir);
    if (!res.moved) {
      updatePreviewBanner(res.preview);
      return;
    }

    if (prefersReducedMotion()) {
      playClap(res.pairCount, res.resonance, Boolean(res.shockwaveTarget), Boolean(res.finalEchoTarget));
      commitFoldState(res);
      requestRender();
      return;
    }

    anim = {
      phase: 'shut',
      startMs: performance.now(),
      startProgress,
      prevGrid,
      fold: { axis, line, dir },
      result: res
    };
    requestRender();
  }

  function spawnImpactEffects(res) {
    const cell = boardPx / Engine.SIZE;
    const now = performance.now();

    for (const s of res.preview.smashes) {
      const cx = (s.to[1] + 0.5) * cell;
      const cy = (s.to[0] + 0.5) * cell;
      rings.push({
        x: cx, y: cy,
        startMs: now,
        duration: 420,
        maxR: cell * (res.resonance ? 1.15 : 0.85),
        color: res.resonance ? '#f5b731' : '#d64527'
      });
      const count = res.resonance ? 14 : 9;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const speed = 1.6 + Math.random() * 2.8;
        particles.push({
          x: cx, y: cy,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          r: 2.2 + Math.random() * 2.4,
          color: i % 2 === 0 ? '#1f2421' : (res.resonance ? '#f5b731' : '#d64527'),
          life: 1
        });
      }
    }

    if (res.shockwaveTarget) {
      const [tr, tc] = res.shockwaveTarget;
      const tx = (tc + 0.5) * cell;
      const ty = (tr + 0.5) * cell;
      shockBeams.push({ x: tx, y: ty, startMs: now, duration: 540 });
      rings.push({
        x: tx, y: ty,
        startMs: now,
        duration: 540,
        maxR: cell * 1.4,
        color: '#2b2421'
      });
    }

    if (res.finalEchoTarget) {
      const [fr, fc] = res.finalEchoTarget;
      const fx = (fc + 0.5) * cell;
      const fy = (fr + 0.5) * cell;
      rings.push({
        x: fx, y: fy,
        startMs: now,
        duration: 620,
        maxR: cell * 1.5,
        color: '#2f5242'
      });
      rings.push({
        x: fx, y: fy,
        startMs: now + 70,
        duration: 540,
        maxR: cell * 1.05,
        color: '#f5b731'
      });
      for (let i = 0; i < 10; i++) {
        const ang = (Math.PI * 2 * i) / 10;
        const speed = 1.4 + Math.random() * 2.0;
        particles.push({
          x: fx, y: fy,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          r: 2.2 + Math.random() * 1.8,
          color: i % 2 === 0 ? '#2f5242' : '#f5b731',
          life: 1
        });
      }
    }

    for (const [er, ec] of res.exploded) {
      const ex = (ec + 0.5) * cell;
      const ey = (er + 0.5) * cell;
      rings.push({
        x: ex, y: ey,
        startMs: now,
        duration: 520,
        maxR: cell * 1.3,
        color: '#d62e20'
      });
    }
  }

  function commitFoldState(res) {
    state = res.state;

    // Persist records
    if (state.mode === 'endless') {
      if (state.score > stats.bestScore) stats.bestScore = state.score;
      if (state.bestSmash > stats.bestSmash) stats.bestSmash = state.bestSmash;
      saveStats();
    } else if (state.mode === 'daily' && state.status === 'won') {
      const prevBest = stats.dailyBest[state.dayKey];
      if (!prevBest || state.folds < prevBest) {
        stats.dailyBest[state.dayKey] = state.folds;
        saveStats();
      }
    }

    updateHUD();
    updatePreviewBanner(null);

    if (state.status === 'over' || state.status === 'won') {
      setTimeout(() => {
        playEndSound(state.status === 'won');
        showResultOverlay();
      }, 240);
    }
  }

  // --- Rendering ---
  function lifeColor(life) {
    if (life >= 4) return '#2f5242';
    if (life === 3) return '#b87d28';
    if (life === 2) return '#d65a28';
    return '#d62e20';
  }

  function drawDot(c, cx, cy, cell, life, alpha = 1, pulse = 0, highlight = false) {
    if (life <= 0) return;
    c.save();
    c.globalAlpha = alpha;

    const rDot = cell * 0.255 * (1 + pulse * 0.06);
    const rHalo = cell * 0.365 * (1 + pulse * 0.05);

    if (highlight) {
      // Golden-vermilion collision glow
      const grad = c.createRadialGradient(cx, cy, rDot * 0.6, cx, cy, cell * 0.52);
      grad.addColorStop(0, 'rgba(245, 183, 49, 0.72)');
      grad.addColorStop(0.65, 'rgba(214, 69, 39, 0.36)');
      grad.addColorStop(1, 'rgba(214, 69, 39, 0)');
      c.fillStyle = grad;
      c.beginPath();
      c.arc(cx, cy, cell * 0.52, 0, Math.PI * 2);
      c.fill();
    }

    // 4-segment life halo
    const segColor = lifeColor(life);
    const gap = 0.22;
    const segSpan = (Math.PI * 2) / 4 - gap;
    c.lineWidth = Math.max(2.5, cell * 0.065);
    c.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const a0 = -Math.PI / 2 + i * (Math.PI / 2) + gap / 2;
      const a1 = a0 + segSpan;
      c.beginPath();
      c.strokeStyle = i < life ? segColor : 'rgba(180, 172, 158, 0.28)';
      c.arc(cx, cy, rHalo, a0, a1);
      c.stroke();
    }

    // Sumi ink core
    c.fillStyle = highlight ? '#a82312' : '#1f2421';
    c.beginPath();
    c.arc(cx, cy, rDot, 0, Math.PI * 2);
    c.fill();

    // Crisp life numeral inside dot
    c.fillStyle = '#fcfbf7';
    c.font = `700 ${Math.round(cell * 0.25)}px system-ui, sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(String(life), cx, cy + 0.5);

    c.restore();
  }

  function drawFoldFlap(c, grid, fold, progress, cell, now) {
    const { axis, line, dir } = fold;
    const angle = progress * Math.PI; // 0 = flat, PI/2 = vertical, PI = flat folded
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const creasePos = line * cell;
    const flapCells =
      axis === 'h'
        ? (dir === 'down' ? line : Engine.SIZE - line)
        : (dir === 'right' ? line : Engine.SIZE - line);
    const flapLen = flapCells * cell;
    const projectedLen = flapLen * cosA; // positive before 90deg, negative after 90deg
    const flare = sinA * Math.min(18, cell * 0.24);

    // 1. Clear the lifted flap's original area on the table (show warm shadow beneath)
    c.save();
    c.fillStyle = '#e7e1d5';
    if (axis === 'h') {
      const y0 = dir === 'down' ? 0 : creasePos;
      c.fillRect(0, y0, boardPx, flapLen);
    } else {
      const x0 = dir === 'right' ? 0 : creasePos;
      c.fillRect(x0, 0, flapLen, boardPx);
    }
    c.restore();

    // 2. Dynamic cast shadow on the stationary sheet
    c.save();
    const shadowAlpha = 0.22 * Math.max(0.2, sinA);
    if (axis === 'h') {
      const sign = dir === 'down' ? 1 : -1;
      const shLen = Math.max(10, Math.abs(projectedLen) * 0.55 + sinA * 24);
      const grad = c.createLinearGradient(0, creasePos, 0, creasePos + sign * shLen);
      grad.addColorStop(0, `rgba(31, 36, 33, ${shadowAlpha})`);
      grad.addColorStop(1, 'rgba(31, 36, 33, 0)');
      c.fillStyle = grad;
      c.fillRect(0, sign > 0 ? creasePos : creasePos - shLen, boardPx, shLen);
    } else {
      const sign = dir === 'right' ? 1 : -1;
      const shLen = Math.max(10, Math.abs(projectedLen) * 0.55 + sinA * 24);
      const grad = c.createLinearGradient(creasePos, 0, creasePos + sign * shLen, 0);
      grad.addColorStop(0, `rgba(31, 36, 33, ${shadowAlpha})`);
      grad.addColorStop(1, 'rgba(31, 36, 33, 0)');
      c.fillStyle = grad;
      c.fillRect(sign > 0 ? creasePos : creasePos - shLen, 0, shLen, boardPx);
    }
    c.restore();

    // 3. Draw 2.5D translucent paper flap polygon
    c.save();
    const showingBack = cosA < 0;
    c.fillStyle = showingBack ? 'rgba(239, 234, 224, 0.86)' : 'rgba(252, 251, 247, 0.92)';
    c.strokeStyle = 'rgba(180, 170, 152, 0.75)';
    c.lineWidth = 1.5;

    c.beginPath();
    if (axis === 'h') {
      const edgeY = dir === 'down' ? creasePos - projectedLen : creasePos + projectedLen;
      c.moveTo(0, creasePos);
      c.lineTo(boardPx, creasePos);
      c.lineTo(boardPx + flare, edgeY);
      c.lineTo(-flare, edgeY);
    } else {
      const edgeX = dir === 'right' ? creasePos - projectedLen : creasePos + projectedLen;
      c.moveTo(creasePos, 0);
      c.lineTo(creasePos, boardPx);
      c.lineTo(edgeX, boardPx + flare);
      c.lineTo(edgeX, -flare);
    }
    c.closePath();
    c.fill();
    c.stroke();

    // Subtle specular sheen along the fold
    c.clip();
    const sheen = c.createLinearGradient(
      axis === 'v' ? creasePos : 0,
      axis === 'h' ? creasePos : 0,
      axis === 'v' ? (dir === 'right' ? creasePos - projectedLen : creasePos + projectedLen) : 0,
      axis === 'h' ? (dir === 'down' ? creasePos - projectedLen : creasePos + projectedLen) : 0
    );
    sheen.addColorStop(0, 'rgba(31, 36, 33, 0.12)');
    sheen.addColorStop(0.35, 'rgba(255, 255, 255, 0.18)');
    sheen.addColorStop(1, 'rgba(31, 36, 33, 0.04)');
    c.fillStyle = sheen;
    c.fillRect(-30, -30, boardPx + 60, boardPx + 60);

    // Draw dots riding on the 2.5D flap
    const scaleAxis = Math.abs(cosA);
    if (scaleAxis > 0.08) {
      for (let r = 0; r < Engine.SIZE; r++) {
        for (let cIdx = 0; cIdx < Engine.SIZE; cIdx++) {
          const life = grid[r][cIdx];
          if (life <= 0) continue;
          if (!Engine.isOnFlap(r, cIdx, axis, line, dir)) continue;

          const origX = (cIdx + 0.5) * cell;
          const origY = (r + 0.5) * cell;
          let drawX = origX;
          let drawY = origY;

          if (axis === 'h') {
            const distFromCrease = dir === 'down' ? creasePos - origY : origY - creasePos;
            drawY = dir === 'down'
              ? creasePos - distFromCrease * cosA
              : creasePos + distFromCrease * cosA;
          } else {
            const distFromCrease = dir === 'right' ? creasePos - origX : origX - creasePos;
            drawX = dir === 'right'
              ? creasePos - distFromCrease * cosA
              : creasePos + distFromCrease * cosA;
          }

          c.save();
          c.translate(drawX, drawY);
          if (axis === 'h') c.scale(1, scaleAxis);
          else c.scale(scaleAxis, 1);
          drawDot(c, 0, 0, cell, life, showingBack ? 0.58 : 0.92, 0, false);
          c.restore();
        }
      }
    }
    c.restore();

    // 4. Active vermilion crease highlight
    c.save();
    c.strokeStyle = '#d64527';
    c.lineWidth = 2.5;
    c.setLineDash([7, 5]);
    c.lineDashOffset = -(now * 0.02);
    c.beginPath();
    if (axis === 'h') {
      c.moveTo(0, creasePos);
      c.lineTo(boardPx, creasePos);
    } else {
      c.moveTo(creasePos, 0);
      c.lineTo(creasePos, boardPx);
    }
    c.stroke();
    c.restore();
  }

  function render(now) {
    rafId = 0;
    const cell = boardPx / Engine.SIZE;
    let keepAnimating = false;

    ctx.save();
    ctx.scale(dpr, dpr);

    // 1. Washi paper background
    const pat = ctx.createPattern(paperPatternCanvas, 'repeat');
    ctx.fillStyle = pat || '#fcfbf7';
    ctx.fillRect(0, 0, boardPx, boardPx);

    // 1b. Subtle alternating parity tint (helps intuit odd/even fold collisions)
    ctx.fillStyle = 'rgba(148, 138, 120, 0.055)';
    for (let r = 0; r < Engine.SIZE; r++) {
      for (let cIdx = 0; cIdx < Engine.SIZE; cIdx++) {
        if ((r + cIdx) % 2 === 1) {
          ctx.fillRect(cIdx * cell, r * cell, cell, cell);
        }
      }
    }

    // 2. Hairline 6x6 fold crease grid
    ctx.strokeStyle = 'rgba(196, 187, 172, 0.7)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    for (let i = 1; i < Engine.SIZE; i++) {
      const p = Math.round(i * cell) + 0.5;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, boardPx);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(boardPx, p);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Determine active visual fold state
    let activeFold = null;
    let activeProgress = 0;
    let activePreview = null;
    let displayGrid = state.grid;

    if (anim) {
      keepAnimating = true;
      const elapsed = now - anim.startMs;
      if (anim.phase === 'shut') {
        const dur = 155;
        const t = Math.min(1, elapsed / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        activeFold = anim.fold;
        activeProgress = anim.startProgress + (1 - anim.startProgress) * eased;
        displayGrid = anim.prevGrid;
        if (t >= 1) {
          // Impact moment!
          playClap(
            anim.result.pairCount,
            anim.result.resonance,
            Boolean(anim.result.shockwaveTarget),
            Boolean(anim.result.finalEchoTarget)
          );
          spawnImpactEffects(anim.result);
          commitFoldState(anim.result);
          anim.phase = 'open';
          anim.startMs = now;
        }
      } else {
        const dur = 180;
        const t = Math.min(1, elapsed / dur);
        const eased = 1 - Math.pow(1 - t, 2);
        activeFold = anim.fold;
        activeProgress = 1 - eased;
        displayGrid = state.grid;
        if (t >= 1) {
          anim = null;
          activeFold = null;
        }
      }
    } else if (drag && drag.axis) {
      activeFold = { axis: drag.axis, line: drag.line, dir: drag.dir };
      activeProgress = drag.progress;
      activePreview = drag.preview;
    } else if (hoverCrease) {
      activeFold = { axis: hoverCrease.axis, line: hoverCrease.line, dir: hoverCrease.dir };
      activeProgress = 0.68;
      activePreview = hoverCrease.preview;
    }

    // Build lookup sets for live preview feedback
    const smashTargets = new Set();
    if (activePreview && activePreview.valid) {
      for (const s of activePreview.smashes) {
        smashTargets.add(`${s.to[0]},${s.to[1]}`);
      }
    }

    // 3. Draw stationary dots
    const reduce = prefersReducedMotion();
    const hasUrgent = !reduce && displayGrid.some(row => row.some(v => v === 1));
    if (hasUrgent || (!reduce && activePreview && activePreview.smashes.length > 0)) {
      keepAnimating = true;
    }

    for (let r = 0; r < Engine.SIZE; r++) {
      for (let cIdx = 0; cIdx < Engine.SIZE; cIdx++) {
        const life = displayGrid[r][cIdx];
        if (life <= 0) continue;
        // During active fold shut/drag, flap dots are drawn on the 2.5D flap instead
        if (activeFold && (!anim || anim.phase === 'shut') && Engine.isOnFlap(r, cIdx, activeFold.axis, activeFold.line, activeFold.dir)) {
          continue;
        }

        const isSmash = smashTargets.has(`${r},${cIdx}`);
        const jitterX = !reduce && isSmash ? Math.sin(now * 0.045 + r * 3) * 1.6 : 0;
        const jitterY = !reduce && isSmash ? Math.cos(now * 0.052 + cIdx * 3) * 1.6 : 0;
        const pulse = !reduce && life === 1 ? (0.5 + 0.5 * Math.sin(now * 0.008)) : 0;

        drawDot(
          ctx,
          (cIdx + 0.5) * cell + jitterX,
          (r + 0.5) * cell + jitterY,
          cell,
          life,
          1,
          pulse,
          isSmash
        );
      }
    }

    // 4. Draw 2.5D paper flap
    if (activeFold) {
      drawFoldFlap(ctx, anim && anim.phase === 'open' ? Engine.createEmptyGrid() : displayGrid, activeFold, activeProgress, cell, now);
    }

    // 5. Draw zero-mental-math preview markers ON TOP of translucent flap
    if (activePreview && activePreview.valid) {
      // Transfer landing rings (dashed)
      for (const tr of activePreview.transfers) {
        const tx = (tr.to[1] + 0.5) * cell;
        const ty = (tr.to[0] + 0.5) * cell;
        ctx.save();
        ctx.strokeStyle = 'rgba(47, 82, 66, 0.75)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(tx, ty, cell * 0.31, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(47, 82, 66, 0.14)';
        ctx.fill();
        ctx.restore();
      }

      // Smash lock-on starburst reticles
      for (const s of activePreview.smashes) {
        const sx = (s.to[1] + 0.5) * cell;
        const sy = (s.to[0] + 0.5) * cell;
        const rPulse = cell * (0.42 + 0.04 * Math.sin(now * 0.015));
        ctx.save();
        ctx.strokeStyle = activePreview.smashes.length >= 2 ? '#f5b731' : '#d64527';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(sx, sy, rPulse, 0, Math.PI * 2);
        ctx.stroke();

        // Crisp impact crosshair ticks
        for (let k = 0; k < 4; k++) {
          const a = (Math.PI / 4) + k * (Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(sx + Math.cos(a) * (rPulse - 4), sy + Math.sin(a) * (rPulse - 4));
          ctx.lineTo(sx + Math.cos(a) * (rPulse + 5), sy + Math.sin(a) * (rPulse + 5));
          ctx.stroke();
        }
        ctx.restore();
      }

      // Paper Shockwave target lock-on reticle (when >= 3 pairs will smash)
      if (activePreview.shockwaveTarget) {
        const { r: sr, c: sc } = activePreview.shockwaveTarget;
        const bx = sc * cell + cell * 0.1;
        const by = sr * cell + cell * 0.1;
        const bw = cell * 0.8;
        ctx.save();
        ctx.fillStyle = 'rgba(43, 36, 33, 0.14)';
        ctx.fillRect(bx, by, bw, bw);
        ctx.strokeStyle = '#2b2421';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([5, 3]);
        ctx.strokeRect(bx, by, bw, bw);
        ctx.setLineDash([]);
        ctx.strokeStyle = '#f5b731';
        ctx.lineWidth = 2;
        const cx = (sc + 0.5) * cell;
        const cy = (sr + 0.5) * cell;
        const arm = cell * 0.18;
        ctx.beginPath();
        ctx.moveTo(cx - arm, cy - arm);
        ctx.lineTo(cx + arm, cy + arm);
        ctx.moveTo(cx + arm, cy - arm);
        ctx.lineTo(cx - arm, cy + arm);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 6. Expanding rings
    rings = rings.filter(ring => {
      const t = (now - ring.startMs) / ring.duration;
      if (t >= 1) return false;
      keepAnimating = true;
      const eased = 1 - Math.pow(1 - t, 3);
      ctx.save();
      ctx.strokeStyle = ring.color;
      ctx.globalAlpha = 1 - t;
      ctx.lineWidth = Math.max(1, (1 - t) * 4.5);
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.maxR * eased, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return true;
    });

    // 7. Shockwave X-burst
    shockBeams = shockBeams.filter(b => {
      const t = (now - b.startMs) / b.duration;
      if (t >= 1) return false;
      keepAnimating = true;
      ctx.save();
      ctx.strokeStyle = '#f5b731';
      ctx.globalAlpha = 1 - t;
      ctx.lineWidth = 3 * (1 - t);
      const len = cell * 0.9 * (0.4 + t);
      ctx.beginPath();
      ctx.moveTo(b.x - len, b.y - len);
      ctx.lineTo(b.x + len, b.y + len);
      ctx.moveTo(b.x + len, b.y - len);
      ctx.lineTo(b.x - len, b.y + len);
      ctx.stroke();
      ctx.restore();
      return true;
    });

    // 8. Particles
    particles = particles.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.92;
      p.vy *= 0.92;
      p.life -= 0.036;
      if (p.life <= 0) return false;
      keepAnimating = true;
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return true;
    });

    ctx.restore();

    if (keepAnimating) {
      rafId = requestAnimationFrame(render);
    }
  }

  function requestRender() {
    if (!rafId) {
      rafId = requestAnimationFrame(render);
    }
  }

  // --- Symmetry Totem Mini-Canvas ---
  function drawSymmetryTotem(pattern) {
    const tc = el('totemCanvas');
    const tctx = tc.getContext('2d');
    const w = tc.width;
    const h = tc.height;
    tctx.clearRect(0, 0, w, h);
    tctx.fillStyle = '#fcfbf7';
    tctx.fillRect(0, 0, w, h);

    const cell = w / Engine.SIZE;
    tctx.strokeStyle = '#e3ddd1';
    tctx.lineWidth = 1;
    for (let i = 1; i < Engine.SIZE; i++) {
      tctx.beginPath();
      tctx.moveTo(i * cell, 0);
      tctx.lineTo(i * cell, h);
      tctx.moveTo(0, i * cell);
      tctx.lineTo(w, i * cell);
      tctx.stroke();
    }

    if (!pattern) {
      tctx.fillStyle = '#c8bfb0';
      tctx.beginPath();
      tctx.arc(w / 2, h / 2, cell * 0.45, 0, Math.PI * 2);
      tctx.fill();
      return;
    }

    // Crease line
    tctx.strokeStyle = '#d64527';
    tctx.lineWidth = 3;
    tctx.beginPath();
    if (pattern.axis === 'h') {
      const y = pattern.line * cell;
      tctx.moveTo(0, y);
      tctx.lineTo(w, y);
    } else {
      const x = pattern.line * cell;
      tctx.moveTo(x, 0);
      tctx.lineTo(x, h);
    }
    tctx.stroke();

    // Mirrored smash pairs
    for (const s of pattern.smashes) {
      const fx = (s.from[1] + 0.5) * cell;
      const fy = (s.from[0] + 0.5) * cell;
      const tx = (s.to[1] + 0.5) * cell;
      const ty = (s.to[0] + 0.5) * cell;

      tctx.strokeStyle = 'rgba(214, 69, 39, 0.45)';
      tctx.lineWidth = 2;
      tctx.beginPath();
      tctx.moveTo(fx, fy);
      tctx.lineTo(tx, ty);
      tctx.stroke();

      tctx.fillStyle = '#1f2421';
      tctx.beginPath();
      tctx.arc(fx, fy, cell * 0.24, 0, Math.PI * 2);
      tctx.fill();

      tctx.fillStyle = '#d64527';
      tctx.beginPath();
      tctx.arc(tx, ty, cell * 0.28, 0, Math.PI * 2);
      tctx.fill();
    }
  }

  // --- UI Updates ---
  function updatePreviewBanner(preview) {
    const bar = el('previewBar');
    const txt = el('previewText');
    const t = ui();
    bar.classList.remove('is-smash', 'is-resonance', 'is-shockwave');

    if (!preview) {
      txt.textContent = state.mode === 'daily' ? t.hintDailyIdle : t.hintIdle;
      return;
    }
    if (!preview.valid) {
      txt.textContent = t.previewEmpty;
      return;
    }
    const n = preview.smashes.length;
    if (n >= 3) {
      bar.classList.add('is-shockwave');
      txt.textContent = t.previewShockwave(n);
    } else if (n === 2) {
      bar.classList.add('is-resonance');
      txt.textContent = t.previewResonance(n);
    } else if (n === 1) {
      bar.classList.add('is-smash');
      txt.textContent = t.previewSmash1;
    } else {
      txt.textContent = t.previewTransfer(preview.transfers.length);
    }
  }

  function updateHUD() {
    const t = ui();
    const isDaily = state.mode === 'daily';

    el('modeEndless').classList.toggle('active', !isDaily);
    el('modeEndless').setAttribute('aria-selected', String(!isDaily));
    el('modeDaily').classList.toggle('active', isDaily);
    el('modeDaily').setAttribute('aria-selected', String(isDaily));

    if (isDaily) {
      el('statPrimaryLabel').textContent = t.folds;
      el('statPrimaryVal').textContent = String(state.folds);
      el('statSecondaryLabel').textContent = t.left;
      el('statSecondaryVal').textContent = String(Engine.countDots(state.grid));
    } else {
      el('statPrimaryLabel').textContent = t.score;
      el('statPrimaryVal').textContent = String(state.score);
      el('statSecondaryLabel').textContent = t.best;
      el('statSecondaryVal').textContent = String(Math.max(stats.bestScore, state.score));
    }

    const statsBar = el('statsBar');
    const rankPill = el('rankPill');
    statsBar.classList.toggle('is-daily', isDaily);
    rankPill.hidden = isDaily;

    const rank = Engine.getRank(state.bestSmash, state.score);
    el('statRankIcon').innerHTML = RANK_SVGS[rank.id] || '';
    el('statRankName').textContent = t.ranks[rank.id];

    const muteBtn = el('muteBtn');
    muteBtn.innerHTML = stats.muted ? SOUND_OFF_SVG : SOUND_ON_SVG;
    muteBtn.setAttribute('aria-pressed', String(stats.muted));
    muteBtn.setAttribute('aria-label', stats.muted ? t.soundOff : t.soundOn);

    const idleStart = state.folds === 0 && state.status === 'playing';
    const restartBtn = el('restartBtn');
    restartBtn.disabled = idleStart;
    if (!restartArmed) {
      restartBtn.textContent = t.restart;
    } else {
      restartBtn.textContent = t.restartConfirm;
    }
    el('shareBtn').hidden = idleStart;
  }

  function showResultOverlay() {
    const t = ui();
    const overlay = el('resultOverlay');
    const rank = Engine.getRank(state.bestSmash, state.score);
    const won = state.status === 'won';

    el('resultRankBadge').innerHTML = RANK_SVGS[rank.id] || '';
    el('resultTitle').textContent = won ? t.wonTitle : t.overTitle;
    el('resultSub').textContent = won ? t.wonSub(state.folds, state.dayKey) : t.overSub;
    el('totemCaption').textContent = t.totemBest(state.bestSmash);
    el('overlayToast').textContent = '';

    if (state.mode === 'daily') {
      el('resultMetrics').textContent = t.metricsDaily(state.folds, stats.dailyBest[state.dayKey], state.bestSmash);
    } else {
      el('resultMetrics').textContent = t.metricsEndless(state.score, Math.max(stats.bestScore, state.score), state.folds, state.bestSmash);
    }

    drawSymmetryTotem(state.bestPattern);
    overlay.hidden = false;
  }

  function hideResultOverlay() {
    el('resultOverlay').hidden = true;
  }

  function startNewGame(mode) {
    disarmRestart();
    drag = null;
    hoverCrease = null;
    pressedCrease = null;
    anim = null;
    particles = [];
    rings = [];
    shockBeams = [];
    hideResultOverlay();
    state = Engine.createInitialState(mode || state.mode);
    updateHUD();
    updatePreviewBanner(null);
    requestRender();
  }

  async function copyShareReport(inlineToastEl) {
    const t = ui();
    const rank = Engine.getRank(state.bestSmash, state.score);
    const report = Engine.buildShareReport(state, currentLang(), t.ranks[rank.id]);

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'FOLD CLAP', text: report });
        showToast(t.shared);
        if (inlineToastEl) inlineToastEl.textContent = t.shared;
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    let ok = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(report);
        ok = true;
      }
    } catch {}
    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = report;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        ta.remove();
      } catch {}
    }
    const msg = ok ? t.copied : t.copyFailed;
    showToast(msg);
    if (inlineToastEl) {
      inlineToastEl.textContent = msg;
      setTimeout(() => {
        if (inlineToastEl.textContent === msg) {
          inlineToastEl.textContent = '';
        }
      }, 2600);
    }
  }

  function translate() {
    const code = currentLang();
    const tShell = messages[code];
    const tUi = ui();

    document.documentElement.lang = code;
    document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
    language.options[0].textContent = tShell.auto;
    language.value = choice || 'auto';

    for (const id of ['language', 'help', 'close']) {
      el(id).setAttribute('aria-label', tShell[id]);
    }
    for (const node of document.querySelectorAll('[data-text]')) {
      node.textContent = tShell[node.dataset.text];
    }
    for (const node of document.querySelectorAll('[data-ui]')) {
      const val = tUi[node.dataset.ui];
      if (typeof val === 'string') node.textContent = val;
    }
    for (const btn of document.querySelectorAll('.crease-btn')) {
      const { axis, line, dir } = btn.dataset;
      if (axis && line && dir) {
        btn.setAttribute('aria-label', tUi.creaseLabel(axis, Number(line), dir));
      }
    }

    updateHUD();
    updatePreviewBanner(drag?.preview || hoverCrease?.preview || null);
    if (!el('resultOverlay').hidden) {
      showResultOverlay();
    }
  }

  // --- Event Wiring ---
  language.onchange = () => {
    choice = matchLanguage(language.value);
    try {
      if (choice) localStorage.setItem(LANG_KEY, choice);
      else localStorage.removeItem(LANG_KEY);
    } catch {}
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    }
    translate();
  };

  window.addEventListener('languagechange', () => {
    if (!choice) translate();
  });

  el('help').onclick = () => dialog.showModal();
  el('muteBtn').onclick = () => {
    stats.muted = !stats.muted;
    saveStats();
    updateHUD();
    if (!stats.muted) ensureAudio();
  };
  el('modeEndless').onclick = () => startNewGame('endless');
  el('modeDaily').onclick = () => startNewGame('daily');
  el('restartBtn').onclick = () => {
    if (state.folds === 0 && state.status === 'playing') return;
    if (state.status !== 'playing' || restartArmed) {
      startNewGame(state.mode);
      return;
    }
    restartArmed = true;
    const btn = el('restartBtn');
    btn.classList.add('btn-confirm');
    btn.textContent = ui().restartConfirm;
    clearTimeout(restartConfirmTimer);
    restartConfirmTimer = setTimeout(disarmRestart, 2800);
  };
  el('overlayRestart').onclick = () => startNewGame(state.mode);
  el('shareBtn').onclick = () => copyShareReport(null);
  el('overlayShare').onclick = () => copyShareReport(el('overlayToast'));

  window.addEventListener('resize', resizeCanvas);

  buildCreaseHandles();
  translate();
  resizeCanvas();
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
