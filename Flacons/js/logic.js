/* Règles du jeu, générateur d'énigmes et solveur (aucun affichage ici).
   Un flacon = tableau de numéros de couleur, du fond vers le goulot. */
(function (root) {
  'use strict';
  const CAP = 4;

  // Générateur aléatoire reproductible : une même graine donne la même énigme.
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Nombre de doses de même couleur au sommet
  function topRun(f) {
    let n = 0;
    while (n < f.length && f[f.length - 1 - n] === f[f.length - 1]) n++;
    return n;
  }
  const isUniform = f => f.length > 0 && topRun(f) === f.length;
  const isComplete = f => f.length === CAP && isUniform(f);

  // Nombre de doses qui passeraient de a vers b (0 = interdit)
  function pourAmount(a, b) {
    if (!a.length || b.length >= CAP || isComplete(a)) return 0;
    if (b.length && b[b.length - 1] !== a[a.length - 1]) return 0;
    return Math.min(topRun(a), CAP - b.length);
  }
  // Un coup utile : vider un flacon déjà uni dans un vide ne change rien
  function isUseful(a, b) {
    return pourAmount(a, b) > 0 && !(b.length === 0 && isUniform(a));
  }
  function hasUsefulMove(t) {
    return t.some((a, i) => t.some((b, j) => i !== j && isUseful(a, b)));
  }
  const isWon = t => t.every(f => !f.length || isComplete(f));

  function countRuns(t) {
    let n = 0;
    for (const f of t) for (let i = 0; i < f.length; i++) if (!i || f[i] !== f[i - 1]) n++;
    return n;
  }
  const keyOf = t => t.map(f => f.join('.')).sort().join('|');

  /* Recherche en faisceau : explore coup par coup en gardant les positions
     les plus prometteuses. Renvoie la liste des coups [de, vers] ou null. */
  function solve(start, width) {
    width = width || 150;
    if (isWon(start)) return [];
    let level = [{ t: start, p: null, m: null }];
    const seen = new Set([keyOf(start)]);
    for (let depth = 0; depth < 120 && level.length; depth++) {
      const next = [];
      for (const node of level) {
        const t = node.t;
        for (let i = 0; i < t.length; i++) {
          let emptyTried = false;
          for (let j = 0; j < t.length; j++) {
            if (i === j || !isUseful(t[i], t[j])) continue;
            if (!t[j].length) { if (emptyTried) continue; emptyTried = true; }
            const n = pourAmount(t[i], t[j]);
            const u = t.slice();
            u[i] = t[i].slice(0, t[i].length - n);
            u[j] = t[j].concat(t[i].slice(t[i].length - n));
            const k = keyOf(u);
            if (seen.has(k)) continue;
            seen.add(k);
            const child = { t: u, p: node, m: [i, j], s: 0 };
            if (isWon(u)) {
              const path = [];
              for (let c = child; c.m; c = c.p) path.push(c.m);
              return path.reverse();
            }
            let empty = 0;
            for (const f of u) if (!f.length) empty++;
            child.s = countRuns(u) * 10 - empty * 4;
            next.push(child);
          }
        }
      }
      next.sort((a, b) => a.s - b.s);
      level = next.slice(0, width);
    }
    return null;
  }

  /* Crée une énigme : mélange au hasard, puis vérifie avec le solveur
     qu'elle a une solution. par = nombre de coups de cette solution. */
  function generate(colors, seed) {
    const rand = rng(seed);
    for (;;) {
      const pool = [];
      for (let c = 0; c < colors; c++) for (let k = 0; k < CAP; k++) pool.push(c);
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      const tubes = [];
      for (let c = 0; c < colors; c++) tubes.push(pool.slice(c * CAP, (c + 1) * CAP));
      if (tubes.some(isUniform)) continue;
      tubes.push([], []);
      const sol = solve(tubes);
      if (sol) return { tubes, par: sol.length };
    }
  }

  // Étoiles : seuils calculés à partir de la solution trouvée
  function limits(par, mystery) {
    return {
      three: par + Math.max(2, Math.ceil(par * (mystery ? 0.4 : 0.2))),
      two: Math.ceil(par * (mystery ? 1.9 : 1.6)) + 2
    };
  }
  function starsFor(moves, par, mystery, helped) {
    const l = limits(par, mystery);
    const s = moves <= l.three ? 3 : moves <= l.two ? 2 : 1;
    return helped ? Math.min(s, 2) : s;
  }

  const api = { CAP, rng, topRun, isUniform, isComplete, pourAmount, isUseful, hasUsefulMove, isWon, solve, generate, limits, starsFor };
  if (typeof module !== 'undefined') module.exports = api; else root.Logic = api;
})(this);
