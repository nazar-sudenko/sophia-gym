/* Sophi's workout tracker. Everything is saved on the phone (localStorage). */
(function () {
  'use strict';

  const KEY = 'sophi-gym-v1';
  const LB_PER_KG = 2.20462262;
  const GREETING = 'Hey, my sweet Sophi';

  // ---------- Storage ----------
  function blank() { return { history: [], active: null, custom: [], myWorkouts: [] }; }
  function load() {
    try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); }
    catch (e) { return blank(); }
  }
  let S = load();
  // Shoulders used to be one group; her own exercises that used it now count front + side delts.
  S.custom.forEach(function (e) {
    if (!e.loads) return;
    ['p', 's'].forEach(function (k) {
      const i = e.loads[k].indexOf('shoulders');
      if (i < 0) return;
      e.loads[k].splice(i, 1, 'frontdelts', 'sidedelts');
      e.loads[k] = e.loads[k].filter(function (m, n, a) { return a.indexOf(m) === n; });
    });
  });
  function save() { localStorage.setItem(KEY, JSON.stringify(S)); }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});

  // ---------- Helpers ----------
  const $ = function (sel) { return document.querySelector(sel); };
  const esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  const uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };
  const num = function (v) { const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; };
  const r1 = function (n) { return Math.round(n * 10) / 10; };
  const fmtN = function (n) { return Math.round(n).toLocaleString('en-US'); };
  const energyName = ['', 'Low', 'Medium', 'High'];
  function allExercises() { return EXERCISES.concat(S.custom); }
  function ex(id) { return allExercises().find(function (e) { return e.id === id; }) || { id: id, name: 'Exercise', targets: [], energy: 1, kind: 'weight', equip: '' }; }
  function allWorkouts() { return S.myWorkouts; }

  function day(ts) { return new Date(ts).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); }
  function shortDay(ts) { return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
  function ago(ts) {
    const d = Math.floor((Date.now() - ts) / 86400000);
    return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago';
  }
  function meter(e) { return '<span class="meter" aria-hidden="true">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= e ? 'on' : '') + '"></i>'; }).join('') + '</span>'; }
  function bars(list) { return '<span class="bars" aria-hidden="true">' + list.map(function (e) { return '<i class="e' + e + '"></i>'; }).join('') + '</span>'; }
  const ICON = {
    back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
    play: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 5l12 7-12 7z"/></svg>',
    plus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',
    close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A79CC4" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    trophy: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FDE68A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/></svg>',
    home: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
    dumbbell: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/></svg>',
    bulb: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/></svg>',
    chart: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>'
  };

  // ---------- Stats ----------
  function setsOf(w) { const out = []; w.items.forEach(function (it) { it.sets.forEach(function (s) { out.push({ exId: it.exId, s: s }); }); }); return out; }
  function isLogged(s) { return num(s.reps) != null || num(s.lb) != null; }
  function volume(w) {
    let v = 0;
    setsOf(w).forEach(function (x) { const lb = num(x.s.lb), reps = num(x.s.reps); if (lb != null && reps != null) v += lb * reps; });
    return v;
  }
  function exCount(w) { return w.items.filter(function (it) { return it.sets.some(isLogged) || (it.cardio && num(it.cardio.min) != null); }).length; }
  function minutes(w) { return Math.max(1, Math.round(((w.endedAt || Date.now()) - w.startedAt) / 60000)); }
  // Per-exercise sessions from history: [{at, best (lb), reps, vol, min, level, km}]
  function sessionsFor(exId, hist) {
    const out = [];
    (hist || S.history).forEach(function (w) {
      w.items.forEach(function (it) {
        if (it.exId !== exId) return;
        if (it.cardio && num(it.cardio.min) != null) { out.push({ at: w.startedAt, min: num(it.cardio.min), level: num(it.cardio.level), km: num(it.cardio.km) }); return; }
        let best = null, bestReps = null, mostReps = null, mostRepsLb = null, vol = 0, any = false;
        it.sets.forEach(function (s) {
          const lb = num(s.lb), reps = num(s.reps);
          if (reps == null && lb == null) return;
          any = true;
          if (lb != null && (best == null || lb > best || (lb === best && (reps || 0) > (bestReps || 0)))) { best = lb; bestReps = reps; }
          if (reps != null && (mostReps == null || reps > mostReps)) { mostReps = reps; mostRepsLb = lb; }
          if (lb != null && reps != null) vol += lb * reps;
        });
        if (any) out.push({ at: w.startedAt, best: best, bestReps: bestReps, mostReps: mostReps, mostRepsLb: mostRepsLb, vol: vol });
      });
    });
    return out.sort(function (a, b) { return a.at - b.at; });
  }
  function lastTime(exId) {
    const s = sessionsFor(exId);
    if (!s.length) return '';
    const l = s[s.length - 1];
    if (l.min != null) return l.min + ' min' + (l.level != null ? ' · level ' + l.level : '');
    if (l.best != null) return l.best + ' lb' + (l.bestReps != null ? ' × ' + l.bestReps : '');
    if (l.mostReps != null) return l.mostReps + ' reps';
    return '';
  }
  function bestLb(exId) {
    let b = null;
    sessionsFor(exId).forEach(function (x) { if (x.best != null && (b == null || x.best > b)) b = x.best; });
    return b;
  }


  // ---------- Body load ----------
  const TARGET_MUSCLES = { Glutes: ['glutes'], Legs: ['quads'], Back: ['lats'], Chest: ['chest'], Shoulders: ['frontdelts', 'sidedelts'], Arms: ['biceps', 'triceps'], Core: ['abs'], Cardio: [] };
  function loadsOf(exId) {
    if (LOADS[exId]) return LOADS[exId];
    const e = ex(exId);
    if (e.loads) return e.loads;
    if (e.kind === 'cardio') return { p: [], s: [] };
    const p = []; e.targets.forEach(function (t) { (TARGET_MUSCLES[t] || []).forEach(function (m) { if (p.indexOf(m) < 0) p.push(m); }); });
    return { p: p, s: [] };
  }
  // Every set row counts, so she can plan before she lifts: 1 for main muscles, 0.5 for helpers.
  function workoutLoad(w) {
    const load = {};
    if (!w) return load;
    w.items.forEach(function (it) {
      if (it.cardio) return;
      const n = it.sets.length, l = loadsOf(it.exId);
      l.p.forEach(function (m) { load[m] = (load[m] || 0) + n; });
      l.s.forEach(function (m) { load[m] = (load[m] || 0) + n / 2; });
    });
    return load;
  }
  function planAsWorkout(plan) { return { items: plan.map(function (p) { return { exId: p[0], sets: new Array(p[1]).fill(0), cardio: ex(p[0]).kind === 'cardio' ? {} : null }; }) }; }
  const LOAD_COLORS = ['#4ADE80', '#FDE047', '#FB923C', '#F87171'];
  function loadLevel(m, load) { const v = load[m] || 0, r = v / MUSCLES[m].limit; return !v ? 0 : r >= 1 ? 3 : r >= 0.6 ? 2 : 1; }
  function loadColor(m, load) { return LOAD_COLORS[loadLevel(m, load)]; }
  const fmtSets = function (v) { return v % 1 ? v.toFixed(1) : String(v); };
  function bodySvg(load, w, side) {
    const c = function (m) { return loadColor(m, load); };
    const base = '<ellipse cx="70" cy="24" rx="12" ry="14" fill="#1C1826"/><circle cx="70" cy="9" r="8" fill="#2A2238"/><rect x="65" y="36" width="10" height="12" fill="#1C1826"/>' +
      '<path d="M50 52 Q70 46 90 52 Q96 56 94 70 L90 92 Q86 104 86 114 Q94 132 97 150 L43 150 Q46 132 54 114 Q54 104 50 92 L46 70 Q44 56 50 52 Z" fill="#1C1826"/>' +
      '<line x1="44" y1="60" x2="36" y2="104" stroke="#1C1826" stroke-width="11" stroke-linecap="round"/><line x1="36" y1="106" x2="31" y2="146" stroke="#1C1826" stroke-width="8" stroke-linecap="round"/>' +
      '<line x1="96" y1="60" x2="104" y2="104" stroke="#1C1826" stroke-width="11" stroke-linecap="round"/><line x1="104" y1="106" x2="109" y2="146" stroke="#1C1826" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M43 146 L69 146 L66 214 Q60 222 54 214 Q42 180 43 146 Z" fill="#1C1826"/><path d="M97 146 L71 146 L74 214 Q80 222 86 214 Q98 180 97 146 Z" fill="#1C1826"/>' +
      '<path d="M53 216 L66 216 L63 282 L57 282 Q50 250 53 216 Z" fill="#1C1826"/><path d="M87 216 L74 216 L77 282 L83 282 Q90 250 87 216 Z" fill="#1C1826"/>';
    let m;
    if (side === 'front') {
      m = '<path d="M58 14 Q60 34 56 50 L60 50 Q64 36 63 22 Z M82 14 Q80 34 84 50 L80 50 Q76 36 77 22 Z" fill="#2A2238"/>' +
        '<ellipse cx="42.5" cy="60" rx="3.6" ry="7" fill="' + c('sidedelts') + '"/><ellipse cx="97.5" cy="60" rx="3.6" ry="7" fill="' + c('sidedelts') + '"/>' +
        '<ellipse cx="50" cy="61" rx="4.8" ry="7" fill="' + c('frontdelts') + '"/><ellipse cx="90" cy="61" rx="4.8" ry="7" fill="' + c('frontdelts') + '"/>' +
        '<ellipse cx="61" cy="73" rx="9.5" ry="7.5" fill="' + c('chest') + '"/><ellipse cx="79" cy="73" rx="9.5" ry="7.5" fill="' + c('chest') + '"/>' +
        '<line x1="43" y1="68" x2="37" y2="98" stroke="' + c('biceps') + '" stroke-width="7" stroke-linecap="round"/><line x1="97" y1="68" x2="103" y2="98" stroke="' + c('biceps') + '" stroke-width="7" stroke-linecap="round"/>' +
        '<line x1="35" y1="112" x2="32" y2="136" stroke="' + c('forearms') + '" stroke-width="5" stroke-linecap="round"/><line x1="105" y1="112" x2="108" y2="136" stroke="' + c('forearms') + '" stroke-width="5" stroke-linecap="round"/>' +
        '<rect x="63" y="88" width="14" height="38" rx="6" fill="' + c('abs') + '"/>' +
        '<path d="M54 92 L61 92 L61 124 L57 122 Q52 108 54 92 Z" fill="' + c('obliques') + '"/><path d="M86 92 L79 92 L79 124 L83 122 Q88 108 86 92 Z" fill="' + c('obliques') + '"/>' +
        '<ellipse cx="56" cy="182" rx="8.5" ry="27" fill="' + c('quads') + '"/><ellipse cx="84" cy="182" rx="8.5" ry="27" fill="' + c('quads') + '"/>' +
        '<ellipse cx="66" cy="166" rx="3" ry="15" fill="' + c('adductors') + '"/><ellipse cx="74" cy="166" rx="3" ry="15" fill="' + c('adductors') + '"/>';
    } else {
      m = '<path d="M58 12 Q70 4 82 12 L84 40 Q70 46 56 40 Z" fill="#2A2238"/>' +
        '<polygon points="70,48 86,54 82,76 70,84 58,76 54,54" fill="' + c('upperback') + '"/>' +
        '<ellipse cx="42.5" cy="60" rx="3.6" ry="7" fill="' + c('sidedelts') + '"/><ellipse cx="97.5" cy="60" rx="3.6" ry="7" fill="' + c('sidedelts') + '"/>' +
        '<ellipse cx="50" cy="61" rx="4.8" ry="7" fill="' + c('reardelts') + '"/><ellipse cx="90" cy="61" rx="4.8" ry="7" fill="' + c('reardelts') + '"/>' +
        '<polygon points="55,80 66,88 65,110 57,102" fill="' + c('lats') + '"/><polygon points="85,80 74,88 75,110 83,102" fill="' + c('lats') + '"/>' +
        '<line x1="43" y1="68" x2="37" y2="98" stroke="' + c('triceps') + '" stroke-width="7" stroke-linecap="round"/><line x1="97" y1="68" x2="103" y2="98" stroke="' + c('triceps') + '" stroke-width="7" stroke-linecap="round"/>' +
        '<rect x="63" y="104" width="14" height="22" rx="6" fill="' + c('lowerback') + '"/>' +
        '<ellipse cx="47" cy="138" rx="4.5" ry="10" fill="' + c('sideglutes') + '"/><ellipse cx="93" cy="138" rx="4.5" ry="10" fill="' + c('sideglutes') + '"/>' +
        '<ellipse cx="59" cy="151" rx="11.5" ry="13" fill="' + c('glutes') + '"/><ellipse cx="81" cy="151" rx="11.5" ry="13" fill="' + c('glutes') + '"/>' +
        '<ellipse cx="56" cy="192" rx="8.5" ry="21" fill="' + c('hamstrings') + '"/><ellipse cx="84" cy="192" rx="8.5" ry="21" fill="' + c('hamstrings') + '"/>' +
        '<ellipse cx="58" cy="240" rx="5.5" ry="17" fill="' + c('calves') + '"/><ellipse cx="82" cy="240" rx="5.5" ry="17" fill="' + c('calves') + '"/>';
    }
    return '<svg width="' + w + '" height="' + Math.round(w * 300 / 140) + '" viewBox="0 0 140 300" aria-hidden="true">' + base + m + '</svg>';
  }
  function legendHtml() {
    return '<div class="row small" style="flex-wrap:wrap;gap:10px;color:var(--muted);font-size:11px">' + [['Fresh', 0], ['Working', 1], ['Almost done', 2], ['Done for today', 3]].map(function (x) {
      return '<span class="row" style="gap:5px"><i style="width:10px;height:10px;border-radius:3px;background:' + LOAD_COLORS[x[1]] + '"></i>' + x[0] + '</span>'; }).join('') + '</div>';
  }
  function loadBars(load, max) {
    const ms = Object.keys(load).sort(function (a, b) { return load[b] / MUSCLES[b].limit - load[a] / MUSCLES[a].limit; });
    return ms.slice(0, max || ms.length).map(function (m) {
      const r = load[m] / MUSCLES[m].limit;
      return '<div class="stack" style="gap:4px"><div class="between small"><span style="font-weight:600">' + MUSCLES[m].name + '</span><span style="color:' + (r >= 1 ? '#FCA5A5' : 'var(--soft)') + ';font-weight:600">' + setsLeft(m, load) + '</span></div>' +
        '<div style="height:6px;border-radius:3px;background:#241E31;overflow:hidden"><div style="height:6px;border-radius:3px;width:' + Math.min(100, r * 100) + '%;background:' + loadColor(m, load) + '" class="bar-fill"></div></div></div>';
    }).join('');
  }
  function setsLeft(m, load) {
    const v = load[m] || 0, left = MUSCLES[m].limit - v;
    if (!v) return 'Fresh';
    if (left <= 0) return 'Done for today';
    const whole = Math.floor(left), half = left - whole >= 0.5;
    const txt = (whole ? whole : '') + (half ? '½' : '');
    return txt + (left <= 1 ? ' set left' : ' sets left');
  }
  function bodyCard(w, still) {
    const load = workoutLoad(w);
    const n = Object.keys(load).length;
    const label = 'Body load: ' + (n ? Object.keys(load).map(function (m) { return MUSCLES[m].name + ', ' + setsLeft(m, load); }).join('; ') : 'every muscle is ready');
    return (still ? '<div class="card stack" style="gap:10px;padding:12px 14px" role="img" aria-label="' + esc(label) + '">' : '<button class="card" data-act="body" style="flex-direction:column;gap:10px;padding:12px 14px" aria-label="' + esc(label) + '. Open the full body view">') +
      '<div class="between" style="width:100%"><span class="label">Body load</span>' + (still ? '' : '<span class="small" style="color:var(--soft)">See all</span>') + '</div>' +
      '<div class="row" style="width:100%;align-items:flex-start;gap:12px"><div class="row" style="gap:2px;flex-shrink:0">' + bodySvg(load, 56, 'front') + bodySvg(load, 56, 'back') + '</div>' +
      '<div class="stack grow" style="gap:8px;text-align:left">' + (n ? loadBars(load, 4) : '<span class="small muted">Everything is green and ready. Add exercises and watch the muscles fill up.</span>') + '</div></div>' + (still ? '</div>' : '</button>');
  }
  function bodySheet() {
    const load = workoutLoad(S.active);
    return '<div class="sheet-bg" data-act="close-sheet"><div class="sheet" role="dialog" aria-modal="true" aria-label="Body load" style="max-height:90dvh;overflow-y:auto">' +
      '<div class="between"><h2 class="title" style="font-size:30px">Body load</h2><button class="icon-btn" data-act="close-sheet" aria-label="Close">' + ICON.close + '</button></div>' +
      '<div class="row" style="justify-content:space-around"><div class="stack" style="align-items:center;gap:4px">' + bodySvg(load, 120, 'front') + '<span class="small muted">Front</span></div>' +
      '<div class="stack" style="align-items:center;gap:4px">' + bodySvg(load, 120, 'back') + '<span class="small muted">Back</span></div></div>' + legendHtml() +
      '<details class="small muted"><summary style="cursor:pointer;color:var(--soft)">How does this work?</summary><p style="margin:8px 0 0;line-height:1.5">Every set you add counts for the muscles it works: a full set for the main muscle, half a set for the helpers. Each muscle can take a certain number of sets in one workout before extra sets stop helping it grow, so the app shows how many are left. Green is fresh, yellow is working, orange is almost done, red is done for today.</p></details>' +
      '<div class="stack" style="gap:10px">' + (Object.keys(load).length ? loadBars(load) : '<span class="small muted">Nothing worked yet.</span>') + '</div></div></div>';
  }
  function muscleLine(exId) {
    const l = loadsOf(exId), load = ui.pickFor === 'build' && S.draft ? workoutLoad(planAsWorkout(S.draft.plan)) : workoutLoad(S.active);
    const dot = function (m, half) { return '<span class="row" style="gap:4px;display:inline-flex"><i style="width:8px;height:8px;border-radius:50%;background:' + loadColor(m, load) + '"></i>' + MUSCLES[m].name + (half ? ' ½' : '') + '</span>'; };
    return l.p.map(function (m) { return dot(m); }).concat(l.s.map(function (m) { return dot(m, true); })).join('');
  }

  // ---------- Routing ----------
  let ui = { target: 'All', energy: 'Any', q: '', progTarget: 'All', pq: '', ideaTab: 'All', progEx: null, progIdx: null, sheet: null, summary: null };
  function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
  window.addEventListener('hashchange', function () { const r = location.hash.slice(2).split('/')[0]; if (r === 'build') ui.pickFor = 'build'; else if (r !== 'pick' && r !== 'new-exercise') ui.pickFor = null; ui.sheet = null; ui.progIdx = null; render(); window.scrollTo(0, 0); });

  function nav(cur) {
    const items = [['#/home', 'Home', ICON.home], ['#/exercises', 'Exercises', ICON.dumbbell], ['#/ideas', 'Workouts', ICON.bulb], ['#/progress', 'Progress', ICON.chart]];
    return '<nav class="tabs" aria-label="Main">' + items.map(function (i) {
      return '<a href="' + i[0] + '"' + (cur === i[0] ? ' aria-current="page"' : '') + '>' + i[2] + i[1] + '</a>';
    }).join('') + '</nav>';
  }

  // ---------- Screens ----------
  function homeScreen() {
    const last = S.history[S.history.length - 1];
    const recent = S.history.slice(-3).reverse();
    const dateLine = new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' });
    return '<main class="screen with-nav">' +
      '<div class="stack" style="gap:4px"><span class="eyebrow">' + esc(dateLine) + '</span><h1 class="title sheen">' + esc(GREETING) + '</h1></div>' +
      '<div class="start-wrap">' +
        '<div class="orb"><span class="halo"></span><span class="orbit"><i></i></span><button class="start" data-act="start">' + ICON.play.replace('width="18" height="18"', 'width="40" height="40"') + (S.active ? 'Continue workout' : 'Start workout') + '</button></div>' +
        '<div class="muted" style="font-size:14px">' + (last ? 'Last time: ' + esc(last.name || 'Workout') + ', ' + ago(last.startedAt) : 'Your first workout is waiting') + '</div>' +
      '</div>' +
      (needsBackup() ? backupNudge() : '') +
      (recent.length ? '<div class="stack" style="gap:12px"><div class="between"><h2 class="sub">Recent workouts</h2><a href="#/history" style="font-size:13px">See all</a></div>' +
        recent.map(workoutRow).join('') + '</div>' : '') +
      '</main>' + nav('#/home');
  }
  function workoutRow(w) {
    const v = volume(w);
    return '<a class="card between" href="#/past/' + w.id + '"><div class="stack" style="gap:2px"><span style="font-size:15px;font-weight:600">' + esc(w.name || 'Workout') + '</span>' +
      '<span class="small muted">' + day(w.startedAt) + ' · ' + exCount(w) + ' exercises · ' + minutes(w) + ' min</span></div>' +
      (v ? '<span style="font-size:13px;color:var(--soft);font-weight:600">' + fmtN(v) + ' lb</span>' : '') + '</a>';
  }

  function historyScreen() {
    const list = S.history.slice().reverse();
    return '<main class="screen"><div class="row"><a class="icon-btn" href="#/home" aria-label="Back">' + ICON.back + '</a><h1 class="title" style="font-size:32px">All workouts</h1></div>' +
      (list.length ? '<div class="stack">' + list.map(workoutRow).join('') + '</div>' : '<div class="empty">No workouts yet.</div>') + '</main>';
  }

  function pastScreen(id) {
    const w = S.history.find(function (x) { return x.id === id; });
    if (!w) return historyScreen();
    return '<main class="screen"><div class="row"><a class="icon-btn" href="#/history" aria-label="Back">' + ICON.back + '</a>' +
      '<div class="stack grow" style="gap:2px"><h1 class="title" style="font-size:30px">' + esc(w.name || 'Workout') + '</h1><span class="small muted">' + day(w.startedAt) + ' · ' + minutes(w) + ' min</span></div></div>' +
      w.items.map(function (it, i) {
        const e = ex(it.exId);
        let body;
        if (it.cardio) body = '<span class="muted small">' + [num(it.cardio.min) != null ? it.cardio.min + ' min' : '', it.cardio.level ? 'level ' + esc(it.cardio.level) : '', it.cardio.km ? esc(it.cardio.km) + ' km' : ''].filter(Boolean).join(' · ') + '</span>';
        else body = it.sets.filter(isLogged).map(function (s, j) { return '<div class="between small"><span class="muted">Set ' + (j + 1) + '</span><span>' + (s.lb ? esc(s.lb) + ' lb (' + esc(s.kg) + ' kg)' : (e.kind === 'time' ? '' : 'bodyweight')) + (s.reps ? ' × ' + esc(s.reps) + (e.kind === 'time' ? ' sec' : '') : '') + '</span></div>'; }).join('');
        return '<div class="card stack"><span class="small muted">Exercise ' + (i + 1) + '</span><span style="font-weight:600">' + esc(e.name) + '</span>' + body + '</div>';
      }).join('') +
      '<button class="btn quiet" data-act="save-template" data-id="' + w.id + '">Save as my workout</button>' +
      '<button class="btn danger" data-act="delete-past" data-id="' + w.id + '">Delete this workout</button></main>';
  }

  function workoutScreen() {
    const w = S.active;
    if (!w) { return homeScreen(); }
    let html = '<main class="screen" style="padding-top:20px">' +
      '<div class="topbar"><a class="icon-btn" href="#/home" aria-label="Back to home">' + ICON.back + '</a>' +
      '<div class="stack" style="gap:2px;align-items:center"><span class="eyebrow" style="font-size:11px">' + esc(w.name || 'Workout in progress') + '</span><span class="timer" id="timer">' + clock(w) + '</span></div>' +
      '<button class="btn" style="height:44px" data-act="finish">Finish</button></div>';
    html += bodyCard(w);
    if (!w.items.length) html += '<div class="empty">Pick your first exercise to get going.</div>';
    w.items.forEach(function (it, i) { html += exerciseCard(it, i, i === w.items.length - 1); });
    html += '<a class="btn big light" href="#/pick">' + ICON.plus + 'Add exercise ' + (w.items.length + 1) + '</a>' +
      (w.items.length ? '<button class="btn quiet" data-act="save-active">Save as my workout</button>' : '') + '</main>';
    return html;
  }
  function clock(w) {
    const s = Math.floor((Date.now() - w.startedAt) / 1000);
    const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, sec = s % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(sec).padStart(2, '0');
  }
  function exerciseCard(it, i, open) {
    const e = ex(it.exId);
    const prev = lastTime(it.exId);
    const best = bestLb(it.exId);
    let html = '<section class="card hi stack' + (open ? ' live' : '') + '" style="gap:12px" data-i="' + i + '">' +
      '<div class="between" style="align-items:flex-start"><div class="stack grow" style="gap:4px">' +
        '<span class="label" style="color:var(--soft)">Exercise ' + (i + 1) + '</span>' +
        '<h2 class="ex-name">' + esc(e.name) + '</h2>' +
        '<div class="row" style="gap:6px;flex-wrap:wrap">' + e.targets.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + '<span class="tag">' + energyName[e.energy] + ' energy</span></div>' +
      '</div>' +
      '<div class="stack" style="gap:6px;align-items:flex-end">' +
        (prev ? '<span class="small muted" style="text-align:right">Last time<br><span style="color:var(--ink);font-weight:600">' + esc(prev) + '</span></span>' : '') +
        '<button class="btn sm quiet" data-act="remove-ex" data-i="' + i + '" aria-label="Remove ' + esc(e.name) + '">Remove</button>' +
      '</div></div>';
    if (e.kind === 'cardio') {
      const c = it.cardio || {};
      html += '<div class="set-grid cardio"><label class="stack" style="gap:4px"><span class="set-head">Minutes</span><input class="field" inputmode="decimal" data-f="min" data-i="' + i + '" value="' + esc(c.min) + '" placeholder="' + esc(it.goal || '') + '"></label>' +
        '<label class="stack" style="gap:4px"><span class="set-head">Level</span><input class="field" inputmode="decimal" data-f="level" data-i="' + i + '" value="' + esc(c.level) + '"></label>' +
        '<label class="stack" style="gap:4px"><span class="set-head">Distance km</span><input class="field" inputmode="decimal" data-f="km" data-i="' + i + '" value="' + esc(c.km) + '"></label></div>';
    } else {
      const timeKind = e.kind === 'time';
      html += '<div class="set-grid set-head"><span>Set</span><span>lb</span><span>kg</span><span>' + (timeKind ? 'Sec' : 'Reps') + '</span><span style="text-align:center">Done</span></div>';
      it.sets.forEach(function (s, j) {
        const lb = num(s.lb);
        const isPb = lb != null && (best == null || lb > best) && S.history.length > 0 && best != null;
        html += '<div class="set-grid">' +
          '<span class="set-n">' + (j + 1) + '</span>' +
          '<input class="field" inputmode="decimal" aria-label="Set ' + (j + 1) + ' pounds" data-f="lb" data-i="' + i + '" data-j="' + j + '" value="' + esc(s.lb) + '" placeholder="' + (e.kind === 'weight' ? '' : 'opt.') + '">' +
          '<input class="field" inputmode="decimal" aria-label="Set ' + (j + 1) + ' kilograms" data-f="kg" data-i="' + i + '" data-j="' + j + '" value="' + esc(s.kg) + '">' +
          '<input class="field" inputmode="numeric" style="text-align:center" aria-label="Set ' + (j + 1) + (timeKind ? ' seconds' : ' reps') + '" data-f="reps" data-i="' + i + '" data-j="' + j + '" value="' + esc(s.reps) + '" placeholder="' + esc(it.goal || '') + '">' +
          '<button class="done" data-act="done" data-i="' + i + '" data-j="' + j + '" aria-pressed="' + (s.done ? 'true' : 'false') + '" aria-label="Set ' + (j + 1) + ' done">' + ICON.check + '</button>' +
          '</div>' + (isPb ? '<div class="pb" style="padding-left:34px">New best weight!</div>' : '');
      });
      html += '<div class="row"><button class="btn ghost grow" style="height:44px" data-act="add-set" data-i="' + i + '">+ Add set</button>' +
        (it.sets.length > 1 ? '<button class="btn sm quiet" style="height:44px" data-act="del-set" data-i="' + i + '" aria-label="Remove last set">− Set</button>' : '') + '</div>';
      if (open) html += '<div class="small muted" style="text-align:center">Type lb or kg, the other fills in by itself.</div>';
    }
    return html + '</section>';
  }

  function filterList() {
    const q = ui.q.trim().toLowerCase();
    return allExercises().filter(function (e) {
      return (ui.target === 'All' || e.targets.indexOf(ui.target) >= 0) &&
        (ui.energy === 'Any' || energyName[e.energy] === ui.energy) &&
        (!q || e.name.toLowerCase().indexOf(q) >= 0);
    }).sort(function (a, b) { return (ui.energy === 'Any' ? b.energy - a.energy : 0) || a.name.localeCompare(b.name); });
  }
  function listHtml(picking) {
    const list = filterList();
    return '<span class="small muted" style="padding:0 4px">' + list.length + (list.length === 1 ? ' exercise' : ' exercises') + (ui.energy === 'Any' && list.length > 1 ? ', most energy first' : '') + '</span>' +
      list.map(function (e) {
        const ml = e.kind === 'cardio' ? '' : muscleLine(e.id);
        const inner = '<div class="stack grow" style="gap:4px"><span style="font-size:15px;font-weight:600">' + esc(e.name) + '</span>' +
          (ml ? '<span class="small muted" style="display:flex;flex-wrap:wrap;gap:4px 10px">' + ml + '</span>' : '<span class="small muted">' + esc(e.targets.join(', ')) + '</span>') +
          (e.equip ? '<span class="small muted">' + esc(e.equip) + '</span>' : '') + '</div>' +
          '<div class="stack" style="gap:4px;align-items:flex-end;flex-shrink:0">' + meter(e.energy) + '<span style="font-size:11px;color:var(--soft)">' + energyName[e.energy] + ' energy</span></div>';
        return picking ? '<button class="card between" data-act="pick" data-id="' + esc(e.id) + '">' + inner + '</button>' : '<div class="card between">' + inner + '</div>';
      }).join('');
  }
  function filtersHtml() {
    return '<label class="search">' + ICON.search + '<span class="sr">Search exercises</span><input id="q" type="search" placeholder="Search exercises" value="' + esc(ui.q) + '" autocomplete="off"></label>' +
      '<div class="stack"><span class="label">Targets</span><div class="chips">' + ['All'].concat(TARGETS).map(function (t) {
        return '<button class="chip" data-act="target" data-v="' + t + '" aria-pressed="' + (ui.target === t) + '">' + t + '</button>'; }).join('') + '</div>' +
      '<span class="label" style="margin-top:4px">Energy it takes</span><div class="chips">' + ['Any', 'Low', 'Medium', 'High'].map(function (t) {
        return '<button class="chip" data-act="energy" data-v="' + t + '" aria-pressed="' + (ui.energy === t) + '">' + t + '</button>'; }).join('') + '</div></div>';
  }
  function pickScreen() {
    const building = ui.pickFor === 'build' && S.draft;
    const n = building ? S.draft.plan.length + 1 : S.active ? S.active.items.length + 1 : 1;
    return '<main class="screen"><div class="between"><h1 class="title" style="font-size:34px">Choose exercise ' + n + '</h1><a class="icon-btn" href="' + (building ? '#/build' : '#/workout') + '" aria-label="Close">' + ICON.close + '</a></div>' +
      filtersHtml() + '<div class="stack" id="list">' + listHtml(true) + '</div>' +
      '<a class="btn ghost" href="#/new-exercise">+ Add my own exercise</a></main>';
  }
  function exercisesScreen() {
    return '<main class="screen with-nav"><div class="stack" style="gap:4px"><span class="eyebrow">Everything you can do</span><h1 class="title">Exercises</h1></div>' +
      filtersHtml() + '<div class="stack" id="list">' + listHtml(false) + '</div>' +
      '<a class="btn ghost" href="#/new-exercise">+ Add my own exercise</a></main>' + nav('#/exercises');
  }

  const MUSCLE_TARGET = { glutes: 'Glutes', sideglutes: 'Glutes', quads: 'Legs', hamstrings: 'Legs', adductors: 'Legs', calves: 'Legs', lats: 'Back', upperback: 'Back', lowerback: 'Back', chest: 'Chest', frontdelts: 'Shoulders', sidedelts: 'Shoulders', reardelts: 'Shoulders', biceps: 'Arms', triceps: 'Arms', forearms: 'Arms', abs: 'Core', obliques: 'Core' };
  function newExerciseScreen() {
    const f = ui.newEx || (ui.newEx = { name: '', p: [], s: [], energy: 2, kind: 'weight' });
    const chips = function (key, act) {
      return '<div class="chips">' + Object.keys(MUSCLES).map(function (m) {
        const other = key === 'p' ? f.s : f.p;
        return '<button class="chip" data-act="' + act + '" data-v="' + m + '" aria-pressed="' + (f[key].indexOf(m) >= 0) + '"' + (other.indexOf(m) >= 0 ? ' disabled style="opacity:.35"' : '') + '>' + MUSCLES[m].name + '</button>'; }).join('') + '</div>';
    };
    return '<main class="screen"><div class="row"><button class="icon-btn" data-act="back" aria-label="Back">' + ICON.back + '</button><h1 class="title" style="font-size:32px">New exercise</h1></div>' +
      '<label class="stack"><span class="label">Name</span><input class="field" id="nx-name" value="' + esc(f.name) + '" placeholder="e.g. Cable pull-through"></label>' +
      '<div class="stack"><span class="label">What do you want to track?</span><div class="chips">' + [['weight', 'Weight + reps'], ['body', 'Reps only'], ['time', 'Seconds'], ['cardio', 'Cardio']].map(function (k) {
        return '<button class="chip" data-act="nx-kind" data-v="' + k[0] + '" aria-pressed="' + (f.kind === k[0]) + '">' + k[1] + '</button>'; }).join('') + '</div></div>' +
      (f.kind === 'cardio' ? '' :
        '<div class="stack"><span class="label">Main muscles</span><span class="small muted">The ones you feel working the most. Each set counts fully for them.</span>' + chips('p', 'nx-p') + '</div>' +
        '<div class="stack"><span class="label">Helper muscles</span><span class="small muted">The ones that help out. Each set counts half for them.</span>' + chips('s', 'nx-s') + '</div>') +
      '<div class="stack"><span class="label">Energy it takes</span><div class="chips">' + [1, 2, 3].map(function (e) {
        return '<button class="chip" data-act="nx-energy" data-v="' + e + '" aria-pressed="' + (f.energy === e) + '">' + energyName[e] + '</button>'; }).join('') + '</div></div>' +
      '<button class="btn big" data-act="nx-save">Save exercise</button></main>';
  }

  function ideasScreen() {
    const list = allWorkouts();
    return '<main class="screen with-nav"><div class="stack" style="gap:4px"><span class="eyebrow">Your own plans</span><h1 class="title">My workouts</h1></div>' +
      '<button class="btn big" data-act="build-new">' + ICON.plus + 'Build a workout</button>' +
      '<div class="stack">' + (list.length ? list.map(function (w) {
        const load = workoutLoad(planAsWorkout(w.plan));
        const top = Object.keys(load).sort(function (a, b) { return load[b] / MUSCLES[b].limit - load[a] / MUSCLES[a].limit; }).slice(0, 3).map(function (m) { return MUSCLES[m].name; });
        return '<a class="card between" href="#/idea/' + esc(w.id) + '"><div class="stack" style="gap:3px;min-width:0"><span style="font-size:16px;font-weight:600">' + esc(w.name) + '</span><span class="small muted">' + w.plan.length + ' exercises' + (top.length ? ' · ' + esc(top.join(', ')) : '') + '</span></div>' +
          '<div class="row" style="gap:1px;flex-shrink:0">' + bodySvg(load, 22, 'front') + bodySvg(load, 22, 'back') + '</div></a>';
      }).join('') : '<div class="card empty">No saved workouts yet. Build one here, or save one you just did from its summary.</div>') + '</div></main>' + nav('#/ideas');
  }
  function planRows(plan, editable) {
    return plan.map(function (p, i) {
      const e = ex(p[0]);
      const right = e.kind === 'cardio' ? '<span style="font-weight:700;font-size:14px">' + esc(p[2] || '') + (p[2] ? ' min' : 'Cardio') + '</span>' :
        (editable ? '<div class="row" style="gap:6px"><button class="icon-btn" style="width:36px;height:36px" data-act="plan-sets" data-i="' + i + '" data-v="-1" aria-label="One set less">−</button><span style="font-weight:700;min-width:44px;text-align:center">' + p[1] + ' sets</span><button class="icon-btn" style="width:36px;height:36px" data-act="plan-sets" data-i="' + i + '" data-v="1" aria-label="One set more">+</button></div>'
          : '<span style="font-weight:700;font-size:14px">' + p[1] + ' sets</span>');
      return '<div class="card stack" style="gap:8px"><div class="between"><div class="row" style="min-width:0"><span style="width:26px;height:26px;border-radius:50%;background:var(--chip);color:var(--soft-2);font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0">' + (i + 1) + '</span>' +
        '<span style="font-size:15px;font-weight:600">' + esc(e.name) + '</span></div>' + (editable ? '<button class="btn sm quiet" data-act="plan-remove" data-i="' + i + '" aria-label="Remove ' + esc(e.name) + '">Remove</button>' : '') + '</div>' +
        '<div class="between"><span class="small muted">' + energyName[e.energy] + ' energy</span>' + right + '</div></div>';
    }).join('');
  }
  function ideaScreen(id) {
    const w = allWorkouts().find(function (x) { return x.id === id; });
    if (!w) return ideasScreen();
    return '<main class="screen"><a class="icon-btn" href="#/ideas" aria-label="Back to my workouts">' + ICON.back + '</a>' +
      '<div class="stack" style="gap:4px"><h1 class="title">' + esc(w.name) + '</h1><span class="muted" style="font-size:13px">' + w.plan.length + ' exercises</span></div>' +
      bodyCard(planAsWorkout(w.plan), true) +
      '<div class="stack">' + planRows(w.plan, false) + '</div>' +
      '<button class="btn big" data-act="start-idea" data-id="' + esc(w.id) + '">' + ICON.play + 'Start this workout</button>' +
      '<div class="row"><button class="btn quiet grow" data-act="edit-idea" data-id="' + esc(w.id) + '">Edit</button><button class="btn danger grow" data-act="delete-idea" data-id="' + esc(w.id) + '">Delete</button></div></main>';
  }
  function buildScreen() {
    const d = S.draft;
    if (!d) return ideasScreen();
    return '<main class="screen"><div class="row"><a class="icon-btn" href="#/ideas" aria-label="Back to my workouts">' + ICON.back + '</a><h1 class="title" style="font-size:32px">' + (d.editing ? 'Edit workout' : 'Build a workout') + '</h1></div>' +
      '<label class="stack"><span class="label">Name</span><input class="field" id="draft-name" value="' + esc(d.name) + '" placeholder="e.g. Glutes and back"></label>' +
      bodyCard(planAsWorkout(d.plan), true) +
      '<div class="stack">' + (d.plan.length ? planRows(d.plan, true) : '<div class="empty">Add exercises and watch the body fill up.</div>') + '</div>' +
      '<a class="btn big light" href="#/pick">' + ICON.plus + 'Add exercise ' + (d.plan.length + 1) + '</a>' +
      '<button class="btn big" data-act="draft-save">Save workout</button></main>';
  }
  function saveNameSheet() {
    return '<div class="sheet-bg" data-act="close-sheet"><div class="sheet" role="dialog" aria-modal="true" aria-label="Save as my workout">' +
      '<h2 class="sub" style="font-size:18px">Save as my workout</h2><label class="stack"><span class="label">Name</span><input class="field" id="save-name" value="' + esc(ui.saveName || '') + '"></label>' +
      '<button class="btn big" data-act="save-name-ok">Save</button><button class="btn quiet" data-act="close-sheet">Cancel</button></div></div>';
  }
  function progressRows() {
    const info = {};
    S.history.forEach(function (w) { w.items.forEach(function (it) {
      if (!(it.sets.some(isLogged) || (it.cardio && num(it.cardio.min) != null))) return;
      const r = info[it.exId] || (info[it.exId] = { id: it.exId, n: 0, last: 0 });
      r.n++; if (w.startedAt > r.last) r.last = w.startedAt;
    }); });
    return Object.keys(info).map(function (k) { return info[k]; });
  }
  function rowStats(id) {
    const e = ex(id), all = sessionsFor(id), cardio = e.kind === 'cardio';
    const val = function (s) { return cardio ? s.min : (s.best != null ? s.best : s.mostReps); };
    const unit = cardio ? 'min' : (all.some(function (s) { return s.best != null; }) ? 'lb' : 'reps');
    const vals = all.map(val).filter(function (v) { return v != null; });
    const last = vals[vals.length - 1], first = vals[0];
    const pts = vals.slice(-8);
    let spark = '';
    if (pts.length > 1) {
      const lo = Math.min.apply(null, pts), hi = Math.max.apply(null, pts), sp = Math.max(hi - lo, 1);
      spark = '<svg width="64" height="26" viewBox="0 0 64 26" aria-hidden="true"><path d="' + pts.map(function (v, i) { return (i ? 'L' : 'M') + (2 + i * 60 / (pts.length - 1)).toFixed(1) + ' ' + (23 - (v - lo) / sp * 20).toFixed(1); }).join(' ') + '" fill="none" stroke="#A78BFA" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>';
    }
    const diff = last != null && first != null ? r1(last - first) : 0;
    return { now: last != null ? last + ' ' + unit : '', diff: diff > 0 ? '+' + diff + ' ' + unit : '', spark: spark };
  }
  function progressScreen() {
    const rows = progressRows();
    let html = '<main class="screen with-nav"><div class="stack" style="gap:4px"><span class="eyebrow">Look how far you\'ve come</span><h1 class="title">Progress</h1></div>';
    if (!rows.length) {
      html += '<div class="card empty">Finish a workout and your charts and personal bests show up here.</div>';
    } else {
      const present = TARGETS.filter(function (t) { return rows.some(function (r) { return ex(r.id).targets.indexOf(t) >= 0; }); });
      if (ui.progTarget !== 'All' && present.indexOf(ui.progTarget) < 0) ui.progTarget = 'All';
      html += '<label class="search">' + ICON.search + '<span class="sr">Find an exercise</span><input id="pq" type="search" placeholder="Find an exercise" value="' + esc(ui.pq) + '" autocomplete="off"></label>' +
        '<div class="chips">' + ['All'].concat(present).map(function (t) { return '<button class="chip" data-act="prog-target" data-v="' + t + '" aria-pressed="' + (ui.progTarget === t) + '">' + t + '</button>'; }).join('') + '</div>' +
        '<div class="stack" id="plist">' + progressList() + '</div>';
    }
    html += '<div class="card stack" style="margin-top:8px"><h2 class="sub">Backup</h2><span class="small muted">Your workouts are saved only on this phone. Save a backup file now and then, so nothing is lost if you change phones.</span>' +
      '<div class="row"><button class="btn sm quiet grow" data-act="export">Save backup file</button><label class="btn sm quiet grow" style="cursor:pointer">Restore backup<input type="file" accept="application/json,.json" id="import" class="sr"></label></div></div>';
    return html + '</main>' + nav('#/progress');
  }
  function progressList() {
    const q = ui.pq.trim().toLowerCase();
    const rows = progressRows().filter(function (r) {
      const e = ex(r.id);
      return (ui.progTarget === 'All' || e.targets.indexOf(ui.progTarget) >= 0) && (!q || e.name.toLowerCase().indexOf(q) >= 0);
    }).sort(function (a, b) { return b.last - a.last; });
    if (!rows.length) return '<div class="empty">No exercises match.</div>';
    return '<span class="small muted" style="padding:0 4px">Most recent first</span>' + rows.map(function (r) {
      const st = rowStats(r.id);
      return '<a class="card between" href="#/progress/' + encodeURIComponent(r.id) + '"><div class="stack grow" style="gap:3px"><span style="font-size:15px;font-weight:600">' + esc(ex(r.id).name) + '</span>' +
        '<span class="small muted">' + esc(st.now) + ' · ' + shortDay(r.last) + '</span></div>' +
        '<div class="row" style="flex-shrink:0;gap:8px">' + (st.diff ? '<span style="font-size:12px;font-weight:700;color:#C4B5FD">' + esc(st.diff) + '</span>' : '') + st.spark + '</div></a>';
    }).join('');
  }
  function progressExScreen(id) {
    return '<main class="screen"><div class="row"><a class="icon-btn" href="#/progress" aria-label="Back to progress">' + ICON.back + '</a><h1 class="title" style="font-size:32px">' + esc(ex(id).name) + '</h1></div>' + progressDetail(id) + '</main>';
  }
  function progressDetail(id) {
    const e = ex(id);
    const all = sessionsFor(id);
    const cardio = e.kind === 'cardio';
    const val = function (s) { return cardio ? s.min : (s.best != null ? s.best : s.mostReps); };
    const unit = cardio ? 'min' : (all.some(function (s) { return s.best != null; }) ? 'lb' : 'reps');
    const pts = all.filter(function (s) { return val(s) != null; }).slice(-8);
    let html = '';
    if (pts.length) {
      const idx = ui.progIdx != null && ui.progIdx < pts.length ? ui.progIdx : pts.length - 1;
      const vals = pts.map(val);
      const lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), span = Math.max(hi - lo, 1);
      const W = 326, x0 = 44, x1 = 314;
      const xy = pts.map(function (p, i) { return { x: pts.length === 1 ? (x0 + x1) / 2 : x0 + i * (x1 - x0) / (pts.length - 1), y: hi === lo ? 20 : 120 - ((val(p) - lo) / span) * 100 }; });
      const path = xy.map(function (p, i) { return (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }).join(' ');
      html += '<section class="card stack"><div class="between"><h2 class="sub muted">Your trend</h2><span class="small muted">Last ' + pts.length + (pts.length === 1 ? ' session' : ' sessions') + '</span></div>' +
        '<div class="row" style="align-items:baseline"><span class="big-num">' + vals[idx] + ' ' + unit + '</span><span class="muted" style="font-size:13px">' + shortDay(pts[idx].at) + '</span></div>' +
        '<svg class="chart" viewBox="0 0 ' + W + ' 150" role="img" aria-label="' + esc(e.name) + ' from ' + lo + ' to ' + hi + ' ' + unit + '">' +
        '<line x1="0" y1="20" x2="' + W + '" y2="20" stroke="#241E31"/><line x1="0" y1="70" x2="' + W + '" y2="70" stroke="#241E31"/><line x1="0" y1="120" x2="' + W + '" y2="120" stroke="#3A3150"/>' +
        '<text x="0" y="14" fill="#A79CC4" font-size="10">' + hi + ' ' + unit + '</text>' + (hi !== lo ? '<text x="0" y="114" fill="#A79CC4" font-size="10">' + lo + ' ' + unit + '</text>' : '') +
        '<path d="' + path + '" fill="none" stroke="#A78BFA" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' +
        xy.map(function (p, i) { return '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + (i === idx ? 6 : 4) + '" fill="#A78BFA" stroke="#15121E" stroke-width="2"/><rect x="' + (p.x - 18) + '" y="0" width="36" height="140" fill="transparent" data-act="prog-pt" data-v="' + i + '" style="cursor:pointer"/>'; }).join('') +
        '<text x="' + xy[0].x + '" y="140" fill="#A79CC4" font-size="10" text-anchor="middle">' + shortDay(pts[0].at) + '</text>' +
        (pts.length > 1 ? '<text x="' + x1 + '" y="140" fill="#A79CC4" font-size="10" text-anchor="end">' + shortDay(pts[pts.length - 1].at) + '</text>' : '') +
        '</svg><span class="small muted">' + (cardio ? 'Minutes each session.' : unit === 'lb' ? 'Heaviest set each session.' : 'Most reps each session.') + ' Tap a dot to see it.</span></section>';
    }
    // Personal bests
    const pb = [];
    if (cardio) {
      const longest = all.reduce(function (a, s) { return s.min != null && (!a || s.min > a.min) ? s : a; }, null);
      const lvl = all.reduce(function (a, s) { return s.level != null && (!a || s.level > a.level) ? s : a; }, null);
      const far = all.reduce(function (a, s) { return s.km != null && (!a || s.km > a.km) ? s : a; }, null);
      if (longest) pb.push(['Longest session', longest.min + ' min', shortDay(longest.at)]);
      if (lvl) pb.push(['Highest level', 'Level ' + lvl.level, shortDay(lvl.at)]);
      if (far) pb.push(['Farthest', far.km + ' km', shortDay(far.at)]);
      pb.push(['Sessions', String(all.length), 'Since ' + shortDay(all[0].at)]);
    } else {
      const heavy = all.reduce(function (a, s) { return s.best != null && (!a || s.best > a.best) ? s : a; }, null);
      const reps = all.reduce(function (a, s) { return s.mostReps != null && (!a || s.mostReps > a.mostReps) ? s : a; }, null);
      const vol = all.reduce(function (a, s) { return s.vol && (!a || s.vol > a.vol) ? s : a; }, null);
      if (heavy) pb.push(['Heaviest weight', heavy.best + ' lb', shortDay(heavy.at) + ' · ' + r1(heavy.best / LB_PER_KG) + ' kg']);
      if (reps) pb.push(['Most reps', reps.mostReps + (reps.mostRepsLb != null ? ' at ' + reps.mostRepsLb + ' lb' : ''), shortDay(reps.at)]);
      if (vol) pb.push(['Best total in a session', fmtN(vol.vol) + ' lb', shortDay(vol.at)]);
      const firstW = all.find(function (s) { return s.best != null; });
      if (heavy && firstW && heavy.best > firstW.best) pb.push(['Up since first log', '+' + r1(heavy.best - firstW.best) + ' lb', 'Since ' + shortDay(firstW.at)]);
      else pb.push(['Sessions', String(all.length), 'Since ' + shortDay(all[0].at)]);
    }
    html += '<h2 class="sub" style="margin:4px 4px 0">Personal bests</h2><div class="pb-grid">' + pb.map(function (p) {
      return '<div class="card stack" style="gap:4px;padding:12px 14px"><span class="small muted">' + esc(p[0]) + '</span><span style="font-size:18px;font-weight:700">' + esc(p[1]) + '</span><span style="font-size:11px;color:var(--soft)">' + esc(p[2]) + '</span></div>';
    }).join('') + '</div>';
    return html;
  }

  const BACKUP_MSG = "Please save your data so it doesn't get wiped accidentally my love!";
  function needsBackup() { return S.history.length - (S.backupCount || 0) >= 3; }
  function backupNudge() {
    return '<div class="card stack nudge" style="border-color:var(--purple-line);gap:10px"><span style="font-size:14px;line-height:1.45">' + esc(BACKUP_MSG) + '</span><button class="btn sm" data-act="export">Save backup file</button></div>';
  }
  function summarySheet() {
    const w = ui.summary;
    const v = volume(w);
    const pbs = [];
    w.items.forEach(function (it) {
      const before = S.history.filter(function (h) { return h.id !== w.id; });
      const prior = sessionsFor(it.exId, before).reduce(function (b, s) { return s.best != null && (b == null || s.best > b) ? s.best : b; }, null);
      const now = sessionsFor(it.exId, [w])[0];
      if (now && now.best != null && prior != null && now.best > prior) pbs.push(ex(it.exId).name + ': ' + now.best + ' lb');
    });
    return '<div class="sheet-bg"><div class="sheet" role="dialog" aria-modal="true" aria-label="Workout done">' +
      '<h2 class="title celebrate-title" style="font-size:32px">Well done, Sophi!</h2>' +
      '<div class="pb-grid"><div class="card stack" style="gap:2px"><span class="small muted">Time</span><span style="font-size:20px;font-weight:700" data-count="' + minutes(w) + '" data-suffix=" min">' + minutes(w) + ' min</span></div>' +
      '<div class="card stack" style="gap:2px"><span class="small muted">Lifted</span><span style="font-size:20px;font-weight:700" data-count="' + v + '" data-suffix=" lb">' + fmtN(v) + ' lb</span></div></div>' +
      (pbs.length ? '<div class="card stack pb-card" style="border-color:#6B5A1E"><div class="row">' + ICON.trophy + '<span style="font-weight:700">New personal bests</span></div>' + pbs.map(function (p) { return '<span class="small">' + esc(p) + '</span>'; }).join('') + '</div>' : '') +
      (needsBackup() ? backupNudge() : '') +
      '<button class="btn big" data-act="summary-done">Done</button>' +
      '<button class="btn quiet" data-act="save-template" data-id="' + w.id + '">Save as my workout</button></div></div>';
  }

  function finishSheet() {
    return '<div class="sheet-bg" data-act="close-sheet"><div class="sheet" role="dialog" aria-modal="true" aria-label="Finish workout">' +
      '<h2 class="sub" style="font-size:18px">Finish this workout?</h2>' +
      '<button class="btn big" data-act="finish-save">Finish and save</button>' +
      '<button class="btn quiet" data-act="close-sheet">Keep going</button>' +
      '<button class="btn danger" data-act="discard">Throw this workout away</button></div></div>';
  }

  // ---------- Render ----------
  let timerId = null, lastRoute = null, lastSheet = null;
  function render() {
    const h = location.hash || '#/home';
    const parts = h.slice(2).split('/');
    let html;
    switch (parts[0]) {
      case 'workout': html = S.active ? workoutScreen() : homeScreen(); break;
      case 'pick': html = pickScreen(); break;
      case 'exercises': html = exercisesScreen(); break;
      case 'new-exercise': html = newExerciseScreen(); break;
      case 'ideas': html = ideasScreen(); break;
      case 'idea': html = ideaScreen(decodeURIComponent(parts[1] || '')); break;
      case 'build': html = buildScreen(); break;
      case 'progress': html = parts[1] ? progressExScreen(decodeURIComponent(parts[1])) : progressScreen(); break;
      case 'history': html = historyScreen(); break;
      case 'past': html = pastScreen(parts[1]); break;
      default: html = homeScreen();
    }
    if (ui.sheet === 'finish') html += finishSheet();
    if (ui.sheet === 'summary') html += summarySheet();
    if (ui.sheet === 'body' && S.active) html += bodySheet();
    if (ui.sheet === 'save-name') html += saveNameSheet();
    $('#app').innerHTML = html;
    const route = parts.join('/');
    if (route !== lastRoute) {
      const main = $('#app main');
      if (main) { main.classList.add('enter'); main.querySelectorAll('.card, .chips, .start-wrap, .btn.big').forEach(function (el, n) { el.style.setProperty('--i', Math.min(n, 12)); }); }
    }
    if (ui.sheet && ui.sheet !== lastSheet) { const sb = $('#app .sheet-bg'); if (sb) sb.classList.add('enter'); }
    lastRoute = route; lastSheet = ui.sheet;
    clearInterval(timerId);
    if (parts[0] === 'workout' && S.active) timerId = setInterval(function () { const t = $('#timer'); if (t && S.active) t.textContent = clock(S.active); }, 1000);
  }
  function celebrate() { FX.countUp($('#app .sheet')); }
  function toast(msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; t.setAttribute('role', 'status');
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2200);
  }

  // ---------- Actions ----------
  function newWorkout(name) { return { id: uid(), name: name || '', startedAt: Date.now(), items: [] }; }
  function addItem(w, exId, nSets, goal) {
    const e = ex(exId);
    const it = { exId: exId, sets: [], goal: goal || '' };
    if (e.kind === 'cardio') it.cardio = { min: '', level: '', km: '' };
    else {
      // Pre-fill the weight she used last time, so she only has to type reps.
      const prev = sessionsFor(exId);
      const last = prev.length ? prev[prev.length - 1] : null;
      const lb = last && last.best != null ? String(last.best) : '';
      for (let k = 0; k < (nSets || 1); k++) it.sets.push({ lb: lb, kg: lb ? String(r1(num(lb) / LB_PER_KG)) : '', reps: '', done: false });
    }
    w.items.push(it);
  }
  function cleanWorkout(w) {
    w.items = w.items.filter(function (it) { return (it.cardio && (num(it.cardio.min) != null || num(it.cardio.km) != null)) || it.sets.some(isLogged); });
    w.items.forEach(function (it) { if (!it.cardio) it.sets = it.sets.filter(isLogged); });
    return w;
  }

  document.addEventListener('click', function (ev) {
    const el = ev.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    if (act === 'close-sheet' && el.classList.contains('sheet-bg') && ev.target !== el) return; // click inside sheet
    const i = +el.dataset.i, j = +el.dataset.j, v = el.dataset.v, id = el.dataset.id;
    switch (act) {
      case 'start':
        ui.pickFor = null;
        if (!S.active) { S.active = newWorkout(); save(); go('#/pick'); } else go('#/workout');
        break;
      case 'pick':
        if (ui.pickFor === 'build' && S.draft) { S.draft.plan.push([id, ex(id).kind === 'cardio' ? 1 : 2, '']); save(); go('#/build'); break; }
        if (!S.active) S.active = newWorkout();
        addItem(S.active, id, ex(id).kind === 'cardio' ? 1 : 2);
        save(); go('#/workout');
        setTimeout(function () { window.scrollTo(0, document.body.scrollHeight); }, 30);
        break;
      case 'target': ui.target = v; render(); break;
      case 'energy': ui.energy = v; render(); break;
      case 'done': S.active.items[i].sets[j].done = !S.active.items[i].sets[j].done; save(); el.setAttribute('aria-pressed', S.active.items[i].sets[j].done); el.classList.remove('pop'); void el.offsetWidth; if (S.active.items[i].sets[j].done) { el.classList.add('pop'); FX.buzz(8); if (S.active.items[i].sets.every(function (x) { return x.done; })) { const card = el.closest('.card'); if (card) { card.classList.remove('all-done'); void card.offsetWidth; card.classList.add('all-done'); } } } break;
      case 'add-set': {
        const sets = S.active.items[i].sets; const last = sets[sets.length - 1] || {};
        sets.push({ lb: last.lb || '', kg: last.kg || '', reps: '', done: false }); save(); keepScroll(render); break;
      }
      case 'del-set': S.active.items[i].sets.pop(); save(); keepScroll(render); break;
      case 'remove-ex': S.active.items.splice(i, 1); save(); keepScroll(render); break;
      case 'finish': ui.sheet = 'finish'; render(); break;
      case 'body': ui.sheet = 'body'; keepScroll(render); break;
      case 'close-sheet': ui.sheet = null; keepScroll(render); break;
      case 'discard': S.active = null; save(); ui.sheet = null; go('#/home'); break;
      case 'finish-save': {
        const w = cleanWorkout(S.active); w.endedAt = Date.now();
        if (!w.name) w.name = guessName(w);
        S.active = null;
        if (w.items.length) { S.history.push(w); save(); ui.summary = w; ui.sheet = 'summary'; render(); celebrate(); }
        else { save(); ui.sheet = null; toast('Nothing was logged, so nothing was saved'); go('#/home'); }
        break;
      }
      case 'summary-done': ui.sheet = null; ui.summary = null; go('#/home'); break;
      case 'save-template': {
        const w = S.history.find(function (x) { return x.id === id; }) || ui.summary;
        if (!w) break;
        S.myWorkouts.push({ id: 'my-' + uid(), name: (w.name || 'My workout'), plan: w.items.map(function (it) { return it.cardio ? [it.exId, 1, it.cardio.min || ''] : [it.exId, Math.max(1, it.sets.length), '']; }) });
        save(); toast('Saved to My workouts');
        break;
      }
      case 'save-active': ui.saveName = S.active.name || guessName(S.active); ui.sheet = 'save-name'; keepScroll(render); break;
      case 'save-name-ok': {
        const name = ($('#save-name').value || '').trim() || 'My workout';
        S.myWorkouts.push({ id: 'my-' + uid(), name: name, plan: S.active.items.map(function (it) { return it.cardio ? [it.exId, 1, it.cardio.min || ''] : [it.exId, Math.max(1, it.sets.length), '']; }) });
        if (!S.active.name) S.active.name = name;
        save(); ui.sheet = null; keepScroll(render); toast('Saved to My workouts'); break;
      }
      case 'build-new': S.draft = { name: '', plan: [] }; save(); go('#/build'); break;
      case 'edit-idea': { const w = S.myWorkouts.find(function (x) { return x.id === id; }); S.draft = { id: w.id, editing: true, name: w.name, plan: w.plan.map(function (p) { return p.slice(); }) }; save(); go('#/build'); break; }
      case 'plan-sets': { const p = S.draft.plan[i]; p[1] = Math.max(1, Math.min(8, p[1] + (+v))); save(); keepScroll(render); break; }
      case 'plan-remove': S.draft.plan.splice(i, 1); save(); keepScroll(render); break;
      case 'draft-save': {
        const d = S.draft; d.name = ($('#draft-name').value || '').trim();
        if (!d.plan.length) { toast('Add at least one exercise'); break; }
        if (!d.name) { toast('Give it a name first'); $('#draft-name').focus(); break; }
        const rec = { id: d.id || 'my-' + uid(), name: d.name, plan: d.plan };
        const k = S.myWorkouts.findIndex(function (x) { return x.id === rec.id; });
        if (k >= 0) S.myWorkouts[k] = rec; else S.myWorkouts.push(rec);
        S.draft = null; ui.pickFor = null; save(); toast('Workout saved'); go('#/idea/' + rec.id); break;
      }
      case 'delete-past': S.history = S.history.filter(function (x) { return x.id !== id; }); save(); go('#/history'); break;
      case 'idea-tab': ui.ideaTab = v; render(); break;
      case 'start-idea': {
        const t = allWorkouts().find(function (x) { return x.id === id; });
        if (S.active && S.active.items.length) { toast('Finish the current workout first'); go('#/workout'); break; }
        S.active = newWorkout(t.name);
        t.plan.forEach(function (p) { addItem(S.active, p[0], p[1], String(p[2] || '')); });
        save(); go('#/workout'); break;
      }
      case 'delete-idea': S.myWorkouts = S.myWorkouts.filter(function (x) { return x.id !== id; }); save(); go('#/ideas'); break;
      case 'prog-target': ui.progTarget = v; render(); break;
      case 'prog-pt': ui.progIdx = +v; keepScroll(render); break;
      case 'export': exportData(); keepScroll(render); toast('Backup saved'); break;
      case 'back': history.back(); break;
      case 'nx-p': case 'nx-s': { const arr = ui.newEx[act === 'nx-p' ? 'p' : 's'], x = arr.indexOf(v); if (x >= 0) arr.splice(x, 1); else arr.push(v); keepScroll(render); break; }
      case 'nx-energy': ui.newEx.energy = +v; keepScroll(render); break;
      case 'nx-kind': ui.newEx.kind = v; keepScroll(render); break;
      case 'nx-save': {
        const f = ui.newEx; f.name = ($('#nx-name').value || '').trim();
        if (!f.name) { toast('Give it a name first'); break; }
        if (f.kind !== 'cardio' && !f.p.length) { toast('Pick at least one main muscle'); break; }
        const targets = f.kind === 'cardio' ? ['Cardio'] : f.p.concat(f.s).map(function (m) { return MUSCLE_TARGET[m]; }).filter(function (t, n, a) { return a.indexOf(t) === n; });
        S.custom.push({ id: 'c-' + uid(), name: f.name, targets: targets, energy: f.energy, equip: 'Your exercise', kind: f.kind, loads: f.kind === 'cardio' ? { p: [], s: [] } : { p: f.p.slice(), s: f.s.slice() } });
        save(); ui.newEx = null; toast('Exercise added'); history.back(); break;
      }
    }
  });
  function keepScroll(fn) { const y = window.scrollY; fn(); window.scrollTo(0, y); }
  function guessName(w) {
    const t = {};
    w.items.forEach(function (it) { ex(it.exId).targets.forEach(function (x) { t[x] = (t[x] || 0) + 1; }); });
    const keys = Object.keys(t).sort(function (a, b) { return t[b] - t[a]; });
    if (keys.length >= 4) return 'Full body';
    return keys.slice(0, 2).join(' & ') || 'Workout';
  }

  document.addEventListener('input', function (ev) {
    const el = ev.target;
    if (el.id === 'q') { ui.q = el.value; const l = $('#list'); if (l) l.innerHTML = listHtml(location.hash.indexOf('pick') >= 0); return; }
    if (el.id === 'pq') { ui.pq = el.value; const l = $('#plist'); if (l) l.innerHTML = progressList(); return; }
    if (el.id === 'draft-name' && S.draft) { S.draft.name = el.value; save(); return; }
    if (el.id === 'nx-name') { ui.newEx.name = el.value; return; }
    const f = el.dataset.f;
    if (!f || !S.active) return;
    const it = S.active.items[+el.dataset.i];
    if (f === 'min' || f === 'level' || f === 'km') { it.cardio[f] = el.value; save(); return; }
    const s = it.sets[+el.dataset.j];
    const row = el.parentNode;
    if (f === 'lb' || f === 'kg') {
      s[f] = el.value;
      const n = num(el.value);
      const other = f === 'lb' ? 'kg' : 'lb';
      s[other] = n == null ? '' : String(f === 'lb' ? r1(n / LB_PER_KG) : r1(n * LB_PER_KG));
      const o = row.querySelector('[data-f="' + other + '"]'); if (o) o.value = s[other];
    } else if (f === 'reps') {
      s.reps = el.value.replace(/[^0-9]/g, ''); if (el.value !== s.reps) el.value = s.reps;
    }
    save();
  });
  document.addEventListener('change', function (ev) {
    if (ev.target.id !== 'import' || !ev.target.files[0]) return;
    const rd = new FileReader();
    rd.onload = function () {
      try {
        const d = JSON.parse(rd.result);
        if (!d || !Array.isArray(d.history)) throw new Error('bad');
        S = Object.assign(blank(), d); save(); toast('Backup restored'); render();
      } catch (e) { toast('That file is not a backup from this app'); }
    };
    rd.readAsText(ev.target.files[0]);
  });
  function exportData() {
    S.backupCount = S.history.length; save();
    const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sophi-gym-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () {});
  render();
})();
