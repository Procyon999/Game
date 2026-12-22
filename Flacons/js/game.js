/* Affichage, commandes, sons et sauvegarde. */
(function () {
  'use strict';
  const L = Logic, { CHAPTERS, RANKS, scene, LUMA } = Story;
  const $ = (s, e) => (e || document).querySelector(s);
  const app = $('#app'), modal = $('#modal'), toastEl = $('#toast');
  const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const COLORS = [
    ['rouge', '#e6394a', '●'], ['bleu', '#2b62e3', '■'], ['jaune', '#ffd23a', '▲'], ['vert', '#1fa35c', '★'], ['orange', '#ff8a1f', '◆'],
    ['violet', '#8a4de0', '✚'], ['rose', '#ff86c8', '○'], ['turquoise', '#35d0e6', '▼'], ['marron', '#8a5233', '□'], ['citron', '#b9ec4f', '◐']
  ];
  const DIFFS = {
    facile: { name: 'Facile', c: 4, txt: '4 couleurs, pour s’échauffer' },
    moyen: { name: 'Moyen', c: 6, txt: '6 couleurs, ça se corse' },
    difficile: { name: 'Difficile', c: 8, txt: '8 couleurs, il faut prévoir' },
    expert: { name: 'Expert', c: 10, txt: '10 couleurs, pour les as' }
  };
  const HINTS = 3;

  /* ---------- Sauvegarde (sur le téléphone uniquement) ---------- */
  const KEY = 'flacons.v1';
  const save = { stars: {}, seen: {}, wins: {}, sound: true, symbols: false, mystery: false, current: null };
  try { Object.assign(save, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* première partie */ }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* mode privé */ } };

  /* ---------- Progression ---------- */
  const lid = (ch, l) => ch + '-' + l;
  const totalStars = () => Object.values(save.stars).reduce((a, b) => a + b, 0);
  const doneIn = ch => CHAPTERS[ch].levels.filter((_, l) => save.stars[lid(ch, l)]).length;
  const chapDone = ch => doneIn(ch) === CHAPTERS[ch].levels.length;
  const chapOpen = ch => ch === 0 || (chapDone(ch - 1) && totalStars() >= CHAPTERS[ch].gate);
  const levelOpen = (ch, l) => chapOpen(ch) && (l === 0 || !!save.stars[lid(ch, l - 1)]);
  function rankOf(n) { let i = 0; while (i + 1 < RANKS.length && n >= RANKS[i + 1].at) i++; return i; }

  /* ---------- Sons ---------- */
  let ac;
  function tone(freq, at, dur, vol, type, slide) {
    if (!save.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { /* pas de son : tant pis */ }
  }
  const sfx = {
    pick: () => tone(520, 0, 0.09, 0.12, 'triangle'),
    pour: n => { for (let i = 0; i < n * 2 + 1; i++) tone(260 + i * 45, i * 0.075, 0.08, 0.14, 'sine', 420 + i * 55); },
    no: () => tone(170, 0, 0.14, 0.12, 'triangle', 120),
    cork: () => [660, 880, 1320].forEach((f, i) => tone(f, i * 0.07, 0.22, 0.12, 'triangle')),
    win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3, 0.14, 'triangle'))
  };

  /* ---------- Petits morceaux d'interface ---------- */
  const ico = n => `<svg class="ico" aria-hidden="true"><use href="#${n}"/></svg>`;
  const starRow = n => [1, 2, 3].map(i => `<svg class="star${i <= n ? ' on' : ''}" aria-hidden="true"><use href="#star"/></svg>`).join('');
  const oneStar = '<svg class="star on" aria-hidden="true"><use href="#star"/></svg>';
  let toastT;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2800); }

  function rankHTML(from) {
    const n = totalStars(), i = rankOf(n), a = RANKS[i], b = RANKS[i + 1];
    const pct = v => b ? Math.max(4, Math.min(100, (v - a.at) / (b.at - a.at) * 100)) : 100;
    return `<div class="rank"><div class="rank-top"><span><small>Rang ${i + 1}</small><br><b>${a.name}</b></span><span class="rank-stars">${oneStar}${n} / 90</span></div>
      <div class="xp"><i style="width:${pct(from == null ? n : from)}%" data-to="${pct(n)}"></i></div>
      <small>${b ? `Encore ${b.at - n} étoile${b.at - n > 1 ? 's' : ''} pour devenir « ${b.name} »` : 'Rang le plus haut atteint !'}</small></div>`;
  }

  function openModal(html, handlers, onDismiss) {
    modal.innerHTML = `<div class="card" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`;
    modal.hidden = false;
    modal.onclick = e => {
      if (e.target === modal && onDismiss) return onDismiss();
      const b = e.target.closest('[data-do]');
      if (b && handlers[b.dataset.do]) handlers[b.dataset.do](b);
    };
    $('.card', modal).focus({ preventScroll: true });
  }
  function closeModal() { modal.hidden = true; modal.innerHTML = ''; }

  function tellStory(ch, pages, progress, end, done) {
    let i = 0;
    const page = () => openModal(`<div class="card-art">${scene(ch, progress)}</div><div class="card-body"><h2>${CHAPTERS[ch].title}</h2>
      <div class="say">${LUMA}<p>${pages[i]}</p></div><button class="btn" data-do="next">${i < pages.length - 1 ? 'Continuer' : end}</button></div>`,
      { next() { if (++i < pages.length) page(); else { closeModal(); done(); } } });
    page();
  }

  /* ---------- Écrans ---------- */
  let G = null; // partie en cours
  const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };
  function route() {
    closeModal();
    const h = location.hash.slice(1);
    document.body.style.background = '';
    if (h === 'quete') quest(); else if (h === 'libre') free(); else if (h === 'jeu' && G) game(); else home();
  }

  function settings() {
    const sw = (k, t, s) => `<button class="switch" role="switch" aria-checked="${save[k]}" data-do="${k}"><span>${t}<small>${s}</small></span><i></i></button>`;
    const flip = k => b => { save[k] = !save[k]; store(); b.setAttribute('aria-checked', save[k]); if (k === 'sound') sfx.cork(); if (G) kick(); };
    openModal(`<div class="card-body"><h2>Réglages</h2>${sw('sound', 'Sons', 'Bruits de potion et musique de victoire')}${sw('symbols', 'Symboles sur les couleurs', 'Utile si certaines couleurs se ressemblent')}
      <button class="btn" data-do="ok">C’est bon</button><button class="btn line" data-do="reset">Effacer la progression</button></div>`,
      { sound: flip('sound'), symbols: flip('symbols'), ok: closeModal,
        reset() {
          openModal(`<div class="card-body"><h2>Tout effacer ?</h2><p class="center">Les étoiles, le rang et l’histoire repartiront de zéro. On ne pourra pas revenir en arrière.</p>
            <button class="btn" data-do="no">Non, je garde tout</button><button class="btn line" data-do="yes">Oui, tout effacer</button></div>`,
            { no: settings, yes() { Object.assign(save, { stars: {}, seen: {}, wins: {}, current: null }); G = null; store(); closeModal(); go('accueil'); } }, closeModal);
        } }, closeModal);
  }

  function home() {
    const n = totalStars();
    let ch = 0; while (ch < CHAPTERS.length - 1 && chapOpen(ch + 1)) ch++;
    const cur = save.current;
    app.innerHTML = `<main class="screen home"><div class="home-art">${scene(ch, 0.5 + doneIn(ch) / 10)}<button class="round" data-a="set" aria-label="Réglages">${ico('gear')}</button></div>
      <div class="home-body"><h1>Flacons</h1><p>${n ? `Rang ${rankOf(n) + 1} : ${RANKS[rankOf(n)].name}` : 'Trie les couleurs, sauve le royaume.'}</p>
      ${cur ? `<button class="btn" data-a="resume">Reprendre la partie</button>` : ''}
      <button class="btn${cur ? ' soft' : ''}" data-a="quest">${n ? 'Continuer la quête' : 'Commencer la quête'}</button><button class="btn soft" data-a="free">Partie libre</button></div></main>`;
    actions({ set: settings, quest: () => go('quete'), free: () => go('libre'), resume() { G = cur; go('jeu'); } });
  }
  function actions(map) {
    app.onclick = e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled && map[b.dataset.a]) map[b.dataset.a](b); };
  }
  const bar = t => `<header class="bar"><button class="round" data-a="home" aria-label="Retour">${ico('back')}</button><h2>${t}</h2></header>`;

  function quest() {
    let nextId = null;
    const cards = CHAPTERS.map((c, i) => {
      if (!chapOpen(i)) {
        if (!chapOpen(i - 1)) return ''; // on ne dévoile que le chapitre suivant
        const miss = c.gate - totalStars(), need = chapDone(i - 1);
        return `<section class="chap locked"><div class="chap-art">${scene(i, 0)}</div><div class="chap-body"><h3>Chapitre ${i + 1}</h3>
          <p>${ico('lock')}<span>${need ? `Il te manque ${miss} étoile${miss > 1 ? 's' : ''}. Rejoue des niveaux pour en gagner !` : 'Termine le chapitre d’avant pour découvrir la suite.'}</span></p></div></section>`;
      }
      const nodes = c.levels.map((_, l) => {
        const s = save.stars[lid(i, l)], open = levelOpen(i, l);
        const next = open && !s && !nextId; if (next) nextId = lid(i, l);
        return `<button class="node${next ? ' next' : ''}" data-a="lvl" data-ch="${i}" data-l="${l}" ${open ? '' : 'disabled'} aria-label="Niveau ${l + 1}${s ? `, ${s} étoile${s > 1 ? 's' : ''}` : open ? '' : ', verrouillé'}">${open ? l + 1 : ico('lock')}${s ? `<span class="row">${starRow(s)}</span>` : ''}</button>`;
      }).join('');
      return `<section class="chap"><div class="chap-art">${scene(i, doneIn(i) / 5)}</div><div class="chap-body"><p>Chapitre ${i + 1}</p><h3>${c.title}</h3><div class="nodes">${nodes}</div>
        ${save.seen[i] ? `<button class="link" data-a="story" data-ch="${i}">Relire l’histoire</button>` : ''}</div></section>`;
    }).join('');
    app.innerHTML = `<main class="screen">${bar('La quête des couleurs')}${rankHTML()}<div class="chapters scroll">${cards}</div></main>`;
    const target = $('.node.next') || $('.chap.locked'), box = $('.chapters');
    if (target) box.scrollTop = target.closest('.chap').offsetTop - box.offsetTop - 4;
    actions({
      home: () => go('accueil'),
      lvl: b => playLevel(+b.dataset.ch, +b.dataset.l),
      story(b) {
        const i = +b.dataset.ch, c = CHAPTERS[i], beats = c.beats.slice(0, doneIn(i));
        tellStory(i, c.intro.concat(beats, chapDone(i) ? [c.outro] : []), doneIn(i) / 5, 'Fermer', () => {});
      }
    });
  }

  function free() {
    const cards = Object.entries(DIFFS).map(([k, d]) => {
      const w = save.wins[k] || 0;
      return `<button class="diff" data-a="play" data-d="${k}"><span class="vial">${COLORS.slice(0, d.c).map(c => `<i style="background:${c[1]}"></i>`).join('')}</span>
        <span><b>${d.name}</b>${d.txt}${w ? `<br>${w} réussie${w > 1 ? 's' : ''}` : ''}</span></button>`;
    }).join('');
    app.innerHTML = `<main class="screen">${bar('Choisis ta difficulté')}<div class="free scroll">${cards}
      <button class="switch" role="switch" aria-checked="${save.mystery}" data-a="mys"><span>Couches mystère<small>Les couleurs du dessous sont cachées</small></span><i></i></button></div></main>`;
    actions({
      home: () => go('accueil'),
      mys(b) { save.mystery = !save.mystery; store(); b.setAttribute('aria-checked', save.mystery); },
      play: b => start({ mode: 'free', diff: b.dataset.d, c: DIFFS[b.dataset.d].c, m: save.mystery, seed: (Math.random() * 2 ** 32) >>> 0 })
    });
  }

  function playLevel(ch, l) {
    const lv = CHAPTERS[ch].levels[l];
    const run = () => start({ mode: 'quest', ch, l, c: lv.c, m: !!lv.m, seed: 7000 + ch * 100 + l });
    if (save.seen[ch]) return run();
    tellStory(ch, CHAPTERS[ch].intro, 0, 'C’est parti !', () => { save.seen[ch] = 1; store(); run(); });
  }

  /* ---------- Partie ---------- */
  function start(o) {
    const g = L.generate(o.c, o.seed);
    G = Object.assign(o, { first: g.tubes, par: g.par });
    reset(); go('jeu');
  }
  function reset() {
    G.t = G.first.map(f => f.slice());
    G.hid = G.t.map(f => G.m && f.length ? f.length - L.topRun(f) : 0);
    G.hist = []; G.moves = 0; G.helped = false; G.hints = HINTS; G.extra = false; G.over = false;
    keep();
  }
  const keep = () => { save.current = G.over ? null : G; store(); };

  let sel = -1, hint = null, anim = null, queue = [], shake = null, sparks = [], corks = {};
  let cv, cx, geo, boardEl, raf = 0, ro;

  function game() {
    sel = -1; hint = null; anim = null; queue = []; shake = null; sparks = []; corks = {};
    const title = G.mode === 'quest' ? `${CHAPTERS[G.ch].title}<small>Niveau ${G.l + 1} sur 5</small>` : `Partie libre<small>${DIFFS[G.diff].name}</small>`;
    const tint = G.mode === 'quest' ? CHAPTERS[G.ch].tint : ['#1d4a52', '#0e2a33'];
    app.innerHTML = `<main class="screen game"><header class="bar"><button class="round" data-a="home" aria-label="Quitter la partie">${ico('back')}</button><h2>${title}</h2><div class="goal"></div></header>
      <p class="tip"></p><div class="board"><canvas aria-hidden="true"></canvas></div>
      <nav class="tools"><button data-a="undo">${ico('undo')}Annuler</button><button data-a="again">${ico('redo')}Recommencer</button><button data-a="hint">${ico('bulb')}<span>Indice</span></button><button data-a="extra">${ico('plus')}+1 flacon</button></nav></main>`;
    document.body.style.background = `linear-gradient(${tint[0]}, ${tint[1]})`;
    boardEl = $('.board'); cv = $('canvas'); cx = cv.getContext('2d');
    actions({
      home: () => go(G.mode === 'quest' ? 'quete' : 'libre'), undo, hint: giveHint, extra: addFlask,
      again() { if (busy()) return; reset(); sel = -1; hint = null; corks = {}; layout(); hud(); }
    });
    if (ro) ro.disconnect();
    ro = new ResizeObserver(layout); ro.observe(boardEl);
    layout(); hud();
  }

  function hud() {
    const lim = L.limits(G.par, G.m), s = L.starsFor(G.moves, G.par, G.m, G.helped);
    $('.goal').innerHTML = `<div class="row" role="img" aria-label="${s} étoiles possibles">${starRow(s)}</div>${G.moves} coup${G.moves > 1 ? 's' : ''}`;
    const tip = $('.tip');
    if (hint) tip.textContent = 'Verse le flacon qui brille dans l’autre.';
    else if (sel >= 0 && G.moves < 2) tip.textContent = 'Maintenant, touche le flacon où verser.';
    else if (G.mode === 'quest' && G.ch === 0 && G.l === 0 && !G.moves) tip.textContent = 'Touche un flacon pour le prendre.';
    else if (!L.hasUsefulMove(G.t) && !L.isWon(G.t)) tip.textContent = 'Plus de coup possible : annule ou ajoute un flacon !';
    else if (!G.moves) tip.textContent = 'Une seule couleur par flacon. À toi de jouer !';
    else tip.textContent = G.helped ? 'Avec une aide, 2 étoiles au maximum' : `3 étoiles : ${lim.three} coups ou moins`;
    $('[data-a=undo]').disabled = !G.hist.length;
    $('[data-a=hint]').disabled = !G.hints; $('[data-a=hint] span').textContent = `Indice (${G.hints})`;
    $('[data-a=extra]').disabled = G.extra;
    [...boardEl.querySelectorAll('button')].forEach((b, i) => {
      const f = G.t[i].map((c, k) => k < G.hid[i] ? 'mystère' : COLORS[c][0]).reverse();
      b.setAttribute('aria-label', `Flacon ${i + 1} : ${f.length ? f.join(', ') : 'vide'}`);
      b.setAttribute('aria-pressed', i === sel);
    });
  }

  const busy = () => !!anim || G.over;

  function tap(i) {
    if (G.over) return;
    if (anim) { if (queue.length < 2) queue.push(i); return; }
    hint = null;
    if (sel < 0) {
      if (!G.t[i].length || L.isComplete(G.t[i])) { if (G.t[i].length) sfx.no(); }
      else { sel = i; sfx.pick(); }
    } else if (sel === i) sel = -1;
    else if (L.pourAmount(G.t[sel], G.t[i])) { const a = sel; sel = -1; pour(a, i); }
    else {
      shake = { i, t0: performance.now() }; sfx.no();
      sel = L.isComplete(G.t[i]) || !G.t[i].length ? -1 : i;
    }
    hud(); kick();
  }

  function pour(a, b) {
    const n = L.pourAmount(G.t[a], G.t[b]);
    G.hist.push({ t: G.t.map(f => f.slice()), hid: G.hid.slice() });
    const before = [G.t[a].slice(), G.t[b].slice()];
    for (let k = 0; k < n; k++) G.t[b].push(G.t[a].pop());
    G.moves++;
    // Le flacon s'incline du côté qui a de la place à l'écran
    const s = geo.pos[b].x + geo.k * 30 > geo.w / 2 ? 1 : -1;
    anim = { a, b, n, s, before, t0: performance.now(), move: CALM ? 1 : 190, flow: CALM ? 1 : 130 + 110 * n, snd: false };
  }

  function landed() {
    const { a, b } = anim; anim = null;
    // Découvre la couche mystère arrivée en haut
    const f = G.t[a];
    if (G.hid[a]) G.hid[a] = Math.min(G.hid[a], f.length - (f.length ? L.topRun(f) : 0));
    if (L.isComplete(G.t[b])) {
      corks[b] = performance.now(); sfx.cork(); if (navigator.vibrate) navigator.vibrate(25);
      const p = geo.pos[b];
      if (!CALM) for (let k = 0; k < 16; k++) sparks.push({ x: p.x + 30 * geo.k, y: p.y + 30 * geo.k, vx: (Math.random() - 0.5) * 0.35, vy: -0.1 - Math.random() * 0.25, t0: performance.now(), c: COLORS[G.t[b][0]][1] });
    }
    if (L.isWon(G.t)) { G.over = true; queue = []; record(); setTimeout(win, CALM ? 100 : 750); }
    keep(); hud();
    if (queue.length) tap(queue.shift());
  }

  function undo() {
    if (busy() || !G.hist.length) return;
    const h = G.hist.pop(), n = G.t.length;
    G.t = h.t; while (G.t.length < n) G.t.push([]);
    // Une couche déjà découverte le reste
    G.hid = G.t.map((f, i) => Math.min(h.hid[i] || 0, G.hid[i] < (h.hid[i] || 0) ? G.hid[i] : 9));
    G.moves--; sel = -1; hint = null;
    for (const i in corks) if (!L.isComplete(G.t[i])) delete corks[i];
    sfx.pick(); keep(); hud(); kick();
  }

  function giveHint() {
    if (busy() || !G.hints) return;
    if (hint) return;
    const sol = L.solve(G.t, 300);
    if (!sol || !sol.length) return toast('Luma ne voit pas de solution ici. Annule quelques coups !');
    if (!G.helped) toast('Avec une aide, tu peux gagner 2 étoiles au maximum.');
    G.hints--; G.helped = true; hint = sol[0]; sel = hint[0];
    sfx.pick(); keep(); hud(); kick();
  }

  function addFlask() {
    if (busy() || G.extra) return;
    if (!G.helped) toast('Avec une aide, tu peux gagner 2 étoiles au maximum.');
    G.extra = true; G.helped = true; G.t.push([]); G.hid.push(0); hint = null;
    sfx.cork(); keep(); layout(); hud();
  }

  function win() {
    if (!G || !G.over || location.hash !== '#jeu') return;
    sfx.win();
    const s = L.starsFor(G.moves, G.par, G.m, G.helped), lim = L.limits(G.par, G.m);
    const stars = `<h2>${['', 'Réussi !', 'Bien joué !', 'Magnifique !'][s]}</h2><div class="big-stars" role="img" aria-label="${s} étoiles sur 3">${starRow(s)}</div>
      <p class="center">${G.moves} coups.${s < 3 ? ` Pour 3 étoiles : ${lim.three} ou moins, sans aide.` : ''}</p>`;
    const replay = () => { closeModal(); reset(); game(); };

    // La victoire a déjà été enregistrée par record()
    const r = G.result;
    if (G.mode === 'free') {
      return openModal(`<div class="card-body">${stars}<button class="btn" data-do="next">Nouvelle énigme</button>
        <div class="pair"><button class="btn line" data-do="replay">Rejouer</button><button class="btn line" data-do="menu">Difficulté</button></div></div>`,
        { replay, menu: () => go('libre'), next: () => start({ mode: 'free', diff: G.diff, c: G.c, m: G.m, seed: (Math.random() * 2 ** 32) >>> 0 }) });
    }
    const { ch, l } = G, C = CHAPTERS[ch], last = l === C.levels.length - 1;
    const up = rankOf(r.after) > rankOf(r.before);
    openModal(`<div class="card-art low">${scene(ch, r.doneBefore / 5)}</div><div class="card-body">${stars}
      <div class="say">${LUMA}<p>${C.beats[l]}</p></div>
      ${up ? `<div class="levelup">Nouveau rang !<b>${RANKS[rankOf(r.after)].name}</b></div>` : ''}${rankHTML(up ? RANKS[rankOf(r.after)].at : r.before)}
      <button class="btn" data-do="next">${last ? 'Fin du chapitre' : 'Niveau suivant'}</button>
      <div class="pair"><button class="btn line" data-do="replay">Rejouer</button><button class="btn line" data-do="map">Carte</button></div></div>`, {
      replay, map: () => go('quete'),
      next() {
        if (!last) return playLevel(ch, l + 1);
        tellStory(ch, [C.outro], 1, ch + 1 < CHAPTERS.length ? 'Voir la suite' : 'Fin', () => {
          if (ch + 1 < CHAPTERS.length && chapOpen(ch + 1) && !save.seen[ch + 1]) playLevel(ch + 1, 0); else go('quete');
        });
      }
    });
    setTimeout(() => {
      const x = $('.xp i', modal), sc = $('.card-art .scene', modal);
      if (x) x.style.width = x.dataset.to + '%';
      if (sc) sc.style.filter = `saturate(${0.04 + 0.96 * doneIn(ch) / 5})`; // le décor se recolore
    }, 500);
  }
  // Enregistre le résultat dès le dernier coup, même si le jeu est fermé pendant l'animation
  function record() {
    const s = L.starsFor(G.moves, G.par, G.m, G.helped);
    if (G.mode === 'free') { save.wins[G.diff] = (save.wins[G.diff] || 0) + 1; return; }
    const id = lid(G.ch, G.l), before = totalStars(), doneBefore = doneIn(G.ch);
    save.stars[id] = Math.max(save.stars[id] || 0, s);
    G.result = { before, after: totalStars(), doneBefore };
  }

  /* ---------- Dessin des flacons ----------
     Repère d'un flacon : 60 de large, 170 de haut. */
  const FW = 60, FH = 170, LIP = 6, FULL = 48;
  const flask = new Path2D('M20 6 L20 24 C20 36 4 36 4 52 L4 148 Q4 166 22 166 L38 166 Q56 166 56 148 L56 52 C56 36 40 36 40 24 L40 6 Z');
  const samples = [];
  (function () {
    const c = document.createElement('canvas').getContext('2d');
    for (let y = 7; y < 166; y += 2) for (let x = 3; x < 58; x += 2) if (c.isPointInPath(flask, x, y)) samples.push([x, y]);
  })();
  const perDose = samples.filter(q => q[1] >= FULL).length / L.CAP;
  /* Hauteurs du liquide quand le flacon penche : on trie les points du flacon
     par altitude, le volume v occupe donc les plus bas. Le liquide reste horizontal. */
  const cache = {};
  function heights(th) {
    const key = Math.round(th * 100);
    if (!cache[key]) { const s = Math.sin(key / 100), k = Math.cos(key / 100); cache[key] = Float32Array.from(samples, q => q[0] * s + q[1] * k).sort().reverse(); }
    return cache[key];
  }
  const levelAt = (h, v) => h[Math.max(0, Math.min(h.length - 1, Math.round(v * perDose)))];
  // Angle à partir duquel un volume v atteint le bord du goulot
  const pourAngle = [];
  for (let i = 0; i <= 40; i++) {
    let th = 0.2;
    while (th < 1.9 && levelAt(heights(th), i / 10) > 40 * Math.sin(th) + LIP * Math.cos(th)) th += 0.02;
    pourAngle.push(th);
  }
  const angleFor = v => { const x = Math.max(0, Math.min(40, v * 10)), i = Math.floor(x); return pourAngle[i] + ((pourAngle[i + 1] || pourAngle[i]) - pourAngle[i]) * (x - i); };

  function layout() {
    if (!boardEl || !boardEl.isConnected || !G) return;
    const w = boardEl.clientWidth, h = boardEl.clientHeight, n = G.t.length;
    if (!w || !h) return;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    cv.width = w * dpr; cv.height = h * dpr;
    let best = { k: 0 };
    for (let rows = 1; rows <= 4; rows++) {
      const cols = Math.ceil(n / rows), k = Math.min((w - 12) / (cols * 74), h / (34 + rows * 206), 1.7);
      if (k > best.k) best = { k, rows, cols };
    }
    const { k, rows, cols } = best, gapX = Math.min(k * 34, (w - 12 - cols * FW * k) / cols), pitch = FW * k + gapX;
    const rowH = Math.min((h - 34 * k) / rows, k * 230), top = (h - rowH * rows - 34 * k) / 2 + 34 * k;
    const pos = [];
    for (let i = 0, r = 0; r < rows; r++) {
      const c = Math.ceil((n - i) / (rows - r)), x0 = (w - c * pitch + gapX) / 2;
      for (let j = 0; j < c; j++, i++) pos.push({ x: x0 + j * pitch, y: top + r * rowH + (rowH - 206 * k) / 2 + 18 * k, r });
    }
    geo = { w, h, k, dpr, pos, gapX };
    boardEl.querySelectorAll('button').forEach(b => b.remove());
    pos.forEach((q, i) => {
      const b = document.createElement('button');
      b.style.cssText = `left:${q.x - gapX / 2}px;top:${q.y - 14 * k}px;width:${pitch}px;height:${(FH + 24) * k}px`;
      b.onclick = () => tap(i);
      boardEl.append(b);
    });
    if ($('.tip')) hud();
    kick();
  }

  // Doses -> bandes [couleur, volume, cachée]
  function bands(f, hid) {
    const out = [];
    f.forEach((c, i) => {
      const h = i < hid, l = out[out.length - 1];
      if (!h && l && l[0] === c && !l[2]) l[1]++; else out.push([c, 1, h]);
    });
    return out;
  }
  const ease = x => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  const mix = (a, b, x) => a + (b - a) * x;

  // lx, ly : position à l'écran du bord du goulot ; th : inclinaison ; s : côté
  function drawFlask(lx, ly, th, s, segs, glow, cork) {
    const k = geo.k, lipX = s > 0 ? 40 : 20;
    const enter = () => { cx.translate(lx, ly); cx.scale(k, k); cx.rotate(th * s); cx.translate(-lipX, -LIP); };
    cx.save(); enter();
    cx.fillStyle = 'rgba(214,240,240,.13)'; cx.fill(flask);
    cx.save(); cx.clip(flask);
    // retour à l'horizontale pour le liquide
    cx.translate(lipX, LIP); cx.rotate(-th * s);
    const H = heights(th), lipY = 40 * Math.sin(th) + LIP * Math.cos(th);
    let v = 0;
    segs.forEach((g, i) => {
      const y0 = levelAt(H, v) - lipY, y1 = levelAt(H, v + g[1]) - lipY;
      cx.fillStyle = g[2] ? '#4b5a66' : COLORS[g[0]][1];
      cx.fillRect(-260, y1, 520, (i ? y0 - y1 : 300) + 0.6);
      if (g[2]) { cx.fillStyle = 'rgba(0,0,0,.25)'; cx.fillRect(-260, y1, 520, 1.2); }
      const mark = g[2] ? '?' : save.symbols ? COLORS[g[0]][2] : '';
      if (mark && th < 0.05 && g[1] > 0.6) {
        cx.fillStyle = g[2] ? 'rgba(255,255,255,.75)' : [2, 6, 7, 9, 4].includes(g[0]) ? 'rgba(0,0,0,.55)' : 'rgba(255,255,255,.85)';
        cx.font = '700 17px "Baloo 2", sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
        const m = Math.max(1, Math.round(g[1]));
        for (let d = 0; d < m; d++) cx.fillText(mark, 30 - lipX, (levelAt(H, v + d) + levelAt(H, v + d + 1)) / 2 - lipY + 1.5);
      }
      v += g[1];
      if (i === segs.length - 1) { cx.fillStyle = 'rgba(255,255,255,.38)'; cx.fillRect(-260, y1, 520, 3); }
    });
    cx.restore();
    // reflet et contour du verre
    cx.strokeStyle = 'rgba(255,255,255,.4)'; cx.lineWidth = 4; cx.lineCap = 'round';
    cx.beginPath(); cx.moveTo(12, 62); cx.lineTo(12, 128); cx.moveTo(12, 140); cx.lineTo(12, 144); cx.stroke();
    if (glow) { cx.shadowColor = '#ffd166'; cx.shadowBlur = 14 * geo.dpr; }
    cx.strokeStyle = glow ? '#ffd166' : 'rgba(232,250,248,.82)'; cx.lineWidth = glow ? 3.4 : 2.6; cx.lineJoin = 'round'; cx.stroke(flask);
    cx.beginPath(); cx.lineWidth = 6; cx.moveTo(18, LIP); cx.lineTo(42, LIP); cx.stroke();
    cx.shadowBlur = 0;
    if (cork != null) {
      cx.translate(0, -30 * (1 - cork)); cx.globalAlpha = cork;
      cx.fillStyle = '#a86a3a'; cx.beginPath(); cx.roundRect(20, -7, 20, 20, 4); cx.fill();
      cx.fillStyle = '#d29a62'; cx.beginPath(); cx.roundRect(17, -9, 26, 9, 4); cx.fill();
    }
    cx.restore();
  }

  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  let lift = [];
  function frame(now) {
    raf = 0;
    if (!cv || !cv.isConnected || !geo || !G) return;
    let more = false;
    const { k, pos, dpr } = geo;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, geo.w, geo.h);

    // étagères
    const rows = {};
    pos.forEach(q => { const r = rows[q.r] = rows[q.r] || { x0: q.x, y: q.y + FH * k }; r.x1 = q.x + FW * k; });
    for (const r of Object.values(rows)) {
      const x = r.x0 - geo.gapX * 0.45, w = r.x1 - r.x0 + geo.gapX * 0.9;
      cx.fillStyle = '#5b3820'; cx.beginPath(); cx.roundRect(x, r.y - 2 * k, w, 12 * k, 5 * k); cx.fill();
      cx.fillStyle = '#a8703f'; cx.beginPath(); cx.roundRect(x, r.y - 3 * k, w, 7 * k, 4 * k); cx.fill();
    }

    let A = null;
    if (anim) {
      if (now - anim.t0 > anim.move * 2 + anim.flow) landed();
    }
    if (anim) {
      const e = Math.max(0, now - anim.t0), { move, flow, n, a, b, s } = anim;
      const f = Math.max(0, Math.min(1, (e - move) / flow));
      const go = e < move ? ease(e / move) : e > move + flow ? 1 - ease(Math.min(1, (e - move - flow) / move)) : 1;
      A = { a, b, s, f, go, n, flowing: e >= move && e <= move + flow };
      if (A.flowing && !anim.snd) { anim.snd = true; sfx.pour(n); }
      more = true;
    }

    G.t.forEach((t, i) => {
      if (A && i === A.a) return;
      const q = pos[i], glow = i === sel || (hint && hint.includes(i));
      const want = i === sel ? 16 : 0;
      lift[i] = CALM ? want : mix(lift[i] || 0, want, 0.35);
      if (Math.abs(lift[i] - want) > 0.2) more = true; else lift[i] = want;
      let dx = 0;
      if (shake && shake.i === i) { const e = now - shake.t0; if (e < 300 && !CALM) { dx = Math.sin(e / 18) * 5 * (1 - e / 300); more = true; } else shake = null; }
      let segs;
      if (A && i === A.b) {
        segs = bands(anim.before[1], G.hid[i]); const c = t[t.length - 1], v = A.n * A.f, l = segs[segs.length - 1];
        if (l && l[0] === c && !l[2]) l[1] += v; else if (v > 0) segs.push([c, v, false]);
      } else segs = bands(t, G.hid[i]);
      let cork = null;
      if (!(A && i === A.b) && L.isComplete(t)) { cork = corks[i] && !CALM ? Math.min(1, (now - corks[i]) / 220) : 1; if (cork < 1) more = true; }
      drawFlask(q.x + 40 * k + dx, q.y + (LIP - lift[i]) * k, 0, 1, segs, glow, cork);
    });

    if (A) {
      const segs = bands(anim.before[0], G.hid[A.a]), top = segs[segs.length - 1];
      top[1] -= A.n * A.f; if (top[1] < 0.01) segs.pop();
      const vol = anim.before[0].length - A.n * A.f, from = pos[A.a], to = pos[A.b];
      const rx = from.x + (A.s > 0 ? 40 : 20) * k, ry = from.y + (LIP - 16) * k, tx = to.x + (30 - 3 * A.s) * k, ty = to.y - 12 * k;
      const lx = mix(rx, tx, A.go), ly = mix(ry, ty, A.go);
      if (A.flowing) {
        const inB = anim.before[1].length + A.n * A.f, y = to.y + levelAt(heights(0), inB) * k;
        cx.strokeStyle = COLORS[G.t[A.b][G.t[A.b].length - 1]][1]; cx.lineWidth = 6 * k; cx.lineCap = 'round';
        cx.beginPath(); cx.moveTo(lx, ly); cx.quadraticCurveTo(to.x + 30 * k, ly + 2 * k, to.x + 30 * k, ly + 14 * k); cx.lineTo(to.x + 30 * k, y); cx.stroke();
      }
      drawFlask(lx, ly, angleFor(vol) * A.go, A.s, segs, false, null);
    }

    sparks = sparks.filter(p => now - p.t0 < 800);
    for (const p of sparks) {
      const e = now - p.t0; cx.globalAlpha = 1 - e / 800; cx.fillStyle = p.c;
      cx.beginPath(); cx.arc(p.x + p.vx * e, p.y + p.vy * e + 0.0004 * e * e, 3.5 * k + 1, 0, 7); cx.fill(); more = true;
    }
    cx.globalAlpha = 1;
    if (more || anim) kick();
  }

  /* ---------- Démarrage ---------- */
  window.addEventListener('hashchange', route);
  if (document.fonts) document.fonts.ready.then(() => { if (cv && cv.isConnected) kick(); });
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  route();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
})();
