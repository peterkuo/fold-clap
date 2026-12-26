'use strict';

(function (root) {
  const SIZE = 6;
  const MAX_LIFE = 4;

  // Mulberry32 deterministic PRNG
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hashString(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function getTodayKey(date) {
    const d = date instanceof Date ? date : new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function createEmptyGrid() {
    return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
  }

  function cloneGrid(grid) {
    return grid.map(row => row.slice());
  }

  function countDots(grid) {
    let n = 0;
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (grid[r][c] > 0) n++;
      }
    }
    return n;
  }

  function listEmptyCells(grid) {
    const out = [];
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (grid[r][c] === 0) out.push([r, c]);
      }
    }
    return out;
  }

  function isValidFold(axis, line, dir) {
    if (axis === 'h') {
      if (dir === 'down') return line >= 1 && line <= 3;
      if (dir === 'up') return line >= 3 && line <= 5;
    } else if (axis === 'v') {
      if (dir === 'right') return line >= 1 && line <= 3;
      if (dir === 'left') return line >= 3 && line <= 5;
    }
    return false;
  }

  function isOnFlap(r, c, axis, line, dir) {
    if (axis === 'h') {
      return dir === 'down' ? r < line : r >= line;
    }
    return dir === 'right' ? c < line : c >= line;
  }

  function mirrorCell(r, c, axis, line) {
    if (axis === 'h') {
      return [2 * line - 1 - r, c];
    }
    return [r, 2 * line - 1 - c];
  }

  /**
   * Preview a fold without mutating the input grid.
   * Returns exact collisions (smashes), transfers (stamps), and flap dot count.
   */
  function previewFold(grid, axis, line, dir) {
    if (!isValidFold(axis, line, dir)) {
      return {
        valid: false,
        axis,
        line,
        dir,
        flapDotCount: 0,
        smashes: [],
        transfers: [],
        shockwaveTarget: null,
        nextGrid: cloneGrid(grid)
      };
    }

    const nextGrid = cloneGrid(grid);
    const smashes = [];
    const transfers = [];
    let flapDotCount = 0;

    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const life = grid[r][c];
        if (life <= 0) continue;
        if (!isOnFlap(r, c, axis, line, dir)) continue;

        flapDotCount++;
        const [mr, mc] = mirrorCell(r, c, axis, line);
        nextGrid[r][c] = 0;

        if (grid[mr][mc] > 0) {
          // Collision: both dots shatter regardless of life
          nextGrid[mr][mc] = 0;
          smashes.push({
            from: [r, c],
            to: [mr, mc],
            fromLife: life,
            toLife: grid[mr][mc]
          });
        } else {
          // Lone dot transfers/stamps onto mirror cell (no duplication)
          nextGrid[mr][mc] = life;
          transfers.push({
            from: [r, c],
            to: [mr, mc],
            life
          });
        }
      }
    }

    const shockwaveTarget = smashes.length >= 3 ? findLowestLifeDot(nextGrid) : null;

    return {
      valid: flapDotCount > 0,
      axis,
      line,
      dir,
      flapDotCount,
      smashes,
      transfers,
      shockwaveTarget,
      nextGrid
    };
  }

  function spawnDots(grid, count, rng) {
    const spawned = [];
    for (let i = 0; i < count; i++) {
      const empties = listEmptyCells(grid);
      if (empties.length === 0) break;
      const idx = Math.floor(rng() * empties.length);
      const [r, c] = empties[idx];
      grid[r][c] = MAX_LIFE;
      spawned.push([r, c]);
    }
    return spawned;
  }

  function findLowestLifeDot(grid) {
    let best = null;
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const life = grid[r][c];
        if (life <= 0) continue;
        if (!best || life < best.life) {
          best = { r, c, life };
        }
      }
    }
    return best;
  }

  /**
   * Apply a fold turn with all rules:
   * - Collision smash (both cleared)
   * - Lone transfer (moved, no copy)
   * - 0 or 1 pair smashed: surviving dots -1 life; any reaching 0 -> Game Over
   * - >=2 pairs smashed (Time Resonance): NO countdown; surviving dots +1 life (hard cap 4)
   * - >=3 pairs smashed (Paper Shockwave): additionally shatter 1 lowest-life surviving dot
   * - Endless mode: spawn 1 new dot (life 4), or top up to 2 dots if <= 1 remain
   * - Daily mode: fixed board, no new spawns; if 1 lone dot remains after smash/shockwave,
   *   Final Echo clears it so parity can never deadlock.
   */
  function applyFold(state, axis, line, dir, rng) {
    const rand = rng || Math.random;
    const prev = previewFold(state.grid, axis, line, dir);
    if (!prev.valid) {
      return { moved: false, state, preview: prev };
    }

    const grid = prev.nextGrid;
    const pairCount = prev.smashes.length;
    const resonance = pairCount >= 2;
    let shockwaveTarget = null;
    let finalEchoTarget = null;
    let exploded = [];
    let spawned = [];
    let scoreDelta = 0;

    if (pairCount === 1) {
      scoreDelta = 100;
    } else if (pairCount >= 2) {
      // Quadratic score multiplier for multi-pair resonance
      scoreDelta = pairCount * pairCount * 100;
    }

    // 1. Shockwave for >= 3 pairs smashed
    if (pairCount >= 3) {
      const target = findLowestLifeDot(grid);
      if (target) {
        grid[target.r][target.c] = 0;
        shockwaveTarget = [target.r, target.c];
        scoreDelta += 150;
      }
    }

    // 2. Daily mode parity guard: if a lone dot remains after any smash, clear it via Final Echo
    if (state.mode === 'daily' && pairCount > 0 && countDots(grid) === 1) {
      const lone = findLowestLifeDot(grid);
      if (lone) {
        grid[lone.r][lone.c] = 0;
        finalEchoTarget = [lone.r, lone.c];
      }
    }

    // 3. Life update: Resonance (+1, cap 4) vs Countdown (-1)
    if (resonance) {
      for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
          if (grid[r][c] > 0) {
            grid[r][c] = Math.min(MAX_LIFE, grid[r][c] + 1);
          }
        }
      }
    } else {
      for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
          if (grid[r][c] > 0) {
            grid[r][c] -= 1;
            if (grid[r][c] <= 0) {
              grid[r][c] = 0;
              exploded.push([r, c]);
            }
          }
        }
      }
    }

    const gameOver = exploded.length > 0;
    let cleared = false;

    // 4. Spawning / Victory check
    if (!gameOver) {
      const remaining = countDots(grid);
      if (state.mode === 'daily') {
        if (remaining === 0) {
          cleared = true;
        }
      } else {
        // Endless mode: spawn 1 dot, or top up to 2 if <= 1 remain
        const toSpawn = remaining <= 1 ? Math.max(1, 2 - remaining) : 1;
        spawned = spawnDots(grid, toSpawn, rand);
      }
    }

    const nextFolds = state.folds + 1;
    const nextScore = state.score + scoreDelta;
    const nextBestSmash = Math.max(state.bestSmash, pairCount);
    const nextBestPattern =
      pairCount > state.bestSmash
        ? { axis, line, dir, smashes: prev.smashes.map(s => ({ from: s.from, to: s.to })) }
        : state.bestPattern;

    const historyEntry = {
      axis,
      line,
      dir,
      pairs: pairCount,
      resonance,
      shockwave: Boolean(shockwaveTarget)
    };

    const nextState = {
      ...state,
      grid,
      folds: nextFolds,
      score: nextScore,
      totalSmashed: state.totalSmashed + pairCount * 2 + (shockwaveTarget ? 1 : 0) + (finalEchoTarget ? 1 : 0),
      bestSmash: nextBestSmash,
      bestPattern: nextBestPattern,
      history: state.history.concat(historyEntry),
      status: gameOver ? 'over' : cleared ? 'won' : 'playing'
    };

    return {
      moved: true,
      state: nextState,
      preview: prev,
      pairCount,
      resonance,
      shockwaveTarget,
      finalEchoTarget,
      exploded,
      spawned,
      scoreDelta
    };
  }

  /**
   * Generate initial board for Endless or Daily mode.
   * Ensures at least 1 immediate smashable pair on turn 1.
   */
  function createInitialState(mode, seedKey) {
    const isDaily = mode === 'daily';
    const dayKey = isDaily ? (seedKey || getTodayKey()) : '';
    const seed = isDaily
      ? hashString('fold-clap-daily-v1:' + dayKey)
      : (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
    const rng = mulberry32(seed);
    const grid = createEmptyGrid();

    // Place 1 guaranteed smashable mirror pair across a random valid fold first
    const axes = ['h', 'v'];
    const axis = axes[Math.floor(rng() * 2)];
    const line = 1 + Math.floor(rng() * 3); // 1, 2, or 3
    if (axis === 'h') {
      const r1 = Math.floor(rng() * line);
      const r2 = 2 * line - 1 - r1;
      const c = Math.floor(rng() * SIZE);
      grid[r1][c] = MAX_LIFE;
      grid[r2][c] = MAX_LIFE;
    } else {
      const c1 = Math.floor(rng() * line);
      const c2 = 2 * line - 1 - c1;
      const r = Math.floor(rng() * SIZE);
      grid[r][c1] = MAX_LIFE;
      grid[r][c2] = MAX_LIFE;
    }

    const targetDots = isDaily ? 10 : 6;
    spawnDots(grid, targetDots - 2, rng);

    return {
      mode: isDaily ? 'daily' : 'endless',
      dayKey,
      seed,
      grid,
      initialDots: targetDots,
      folds: 0,
      score: 0,
      totalSmashed: 0,
      bestSmash: 0,
      bestPattern: null,
      history: [],
      status: 'playing'
    };
  }

  const RANKS = [
    { id: 'plane', emoji: '✈️', minSmash: 0, minScore: 0 },
    { id: 'crane', emoji: '🦢', minSmash: 2, minScore: 600 },
    { id: 'lotus', emoji: '🪷', minSmash: 3, minScore: 1800 },
    { id: 'phoenix', emoji: '🔥', minSmash: 4, minScore: 4500 },
    { id: 'crown', emoji: '👑', minSmash: 5, minScore: 9000 }
  ];

  function getRank(bestSmash, score) {
    let current = RANKS[0];
    for (const r of RANKS) {
      if (bestSmash >= r.minSmash || score >= r.minScore) {
        current = r;
      }
    }
    return current;
  }

  function buildShareReport(state, lang, rankName) {
    const rank = getRank(state.bestSmash, state.score);
    const isZh = lang === 'zh-TW' || lang === 'zh-CN';
    const creaseStripBase = state.history
      .slice(0, 24)
      .map(h => {
        if (h.shockwave) return '🌊';
        if (h.resonance) return '🔥';
        if (h.pairs === 1) return '💥';
        return h.axis === 'h' ? '➖' : '➗';
      })
      .join('');
    const creaseStrip = creaseStripBase + (state.history.length > 24 ? `…(+${state.history.length - 24})` : '');

    const url = 'https://peterkuo.github.io/fold-clap/';
    if (state.mode === 'daily') {
      const cleared = state.status === 'won';
      if (isZh) {
        const headline = cleared
          ? `📄 FOLD 摺紙 · 每日一紙 ${state.dayKey}`
          : `📄 FOLD 摺紙 · 每日一紙 ${state.dayKey}（未清盤）`;
        const stats = cleared
          ? `✂️ ${state.folds} 摺清盤 · 最高單摺 ${state.bestSmash} 對 · ${rank.emoji} ${rankName}`
          : `✂️ ${state.folds} 摺 · 剩 ${countDots(state.grid)} 顆 · 最高單摺 ${state.bestSmash} 對`;
        return `${headline}\n${stats}\n${creaseStrip || '📄'}\n${url}`;
      }
      const headline = cleared
        ? `📄 FOLD CLAP · Daily ${state.dayKey}`
        : `📄 FOLD CLAP · Daily ${state.dayKey} (Incomplete)`;
      const stats = cleared
        ? `✂️ Cleared in ${state.folds} folds · Best ${state.bestSmash}× smash · ${rank.emoji} ${rankName}`
        : `✂️ ${state.folds} folds · ${countDots(state.grid)} left · Best ${state.bestSmash}× smash`;
      return `${headline}\n${stats}\n${creaseStrip || '📄'}\n${url}`;
    }

    if (isZh) {
      return `📄 FOLD 摺紙 · 無盡模式\n🏆 ${state.score} 分 · ${state.folds} 摺 · 最高單摺 ${state.bestSmash} 對 · ${rank.emoji} ${rankName}\n${creaseStrip || '📄'}\n${url}`;
    }
    return `📄 FOLD CLAP · Endless\n🏆 ${state.score} pts · ${state.folds} folds · Best ${state.bestSmash}× smash · ${rank.emoji} ${rankName}\n${creaseStrip || '📄'}\n${url}`;
  }

  const api = {
    SIZE,
    MAX_LIFE,
    RANKS,
    mulberry32,
    hashString,
    getTodayKey,
    createEmptyGrid,
    cloneGrid,
    countDots,
    findLowestLifeDot,
    isValidFold,
    isOnFlap,
    mirrorCell,
    previewFold,
    applyFold,
    createInitialState,
    getRank,
    buildShareReport
  };

  root.FoldEngine = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
