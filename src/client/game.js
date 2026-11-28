/* WhereToday? — game logic (browser client of the Devvit app).
 * Pure scoring/date helpers are kept separate from DOM code; the Devvit
 * server (src/shared/logic.ts) runs the same rules against Redis and is the
 * authority for saved scores. When the server cannot be reached this client
 * falls back to the prototype's localStorage behaviour (see syncWithServer).
 */
'use strict';
import { PLACES, placeIndexForDate, haversineKm } from './places.js';

/* ================= pure logic (portable) ================= */

const MAX_POINTS = 5000;
const FOUND_KM = 500;            // within this distance = "found" (passport stamp)
const COUNTRY_BONUS_KM = 750;    // country mode: land within this of the city…
const COUNTRY_BONUS_PTS = 750;   // …to earn the country bonus

/* Round type by weekday of the game date (UTC, so it is the same worldwide).
 * 0 Sun … 6 Sat. */
function modeForDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  switch (dow) {
    case 1: case 3: case 5:
      return { id: 'pin', label: 'Pin the City', dow,
        blurb: 'Classic round: drop your pin as close as you can.',
        scaleKm: 1500, clueMult: [1, 0.85, 0.65] };
    case 2: case 4:
      return { id: 'country', label: 'Country Bonus', dow,
        blurb: 'Land within ' + COUNTRY_BONUS_KM + ' km of the city to pocket a +' + COUNTRY_BONUS_PTS + ' country bonus.',
        scaleKm: 1500, clueMult: [1, 0.85, 0.65] };
    case 6:
      return { id: 'landmark', label: 'Landmark Saturday', dow,
        blurb: 'The clues do the talking — clue 2 is free today, but scoring is stricter.',
        scaleKm: 1200, clueMult: [1, 1, 0.7] };
    default:
      return { id: 'hard', label: 'Hard Sunday', dow,
        blurb: 'Sunday rules: tight scoring and pricey clues. Good luck, cartographer.',
        scaleKm: 1000, clueMult: [1, 0.8, 0.5] };
  }
}

function scoreGuess(distanceKm, cluesRevealed, mode) {
  const base = MAX_POINTS * Math.exp(-distanceKm / mode.scaleKm);
  const mult = mode.clueMult[Math.min(cluesRevealed, 3) - 1];
  let pts = Math.round(base * mult);
  let bonus = 0;
  if (mode.id === 'country' && distanceKm <= COUNTRY_BONUS_KM) {
    bonus = COUNTRY_BONUS_PTS;
    pts += bonus;
  }
  return { points: pts, bonus };
}

function todayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + d;
}

function addDays(dateStr, delta) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d) + delta * 86400000);
  return t.toISOString().slice(0, 10);
}

function dayGap(fromStr, toStr) {
  const a = Date.parse(fromStr + 'T00:00:00Z');
  const b = Date.parse(toStr + 'T00:00:00Z');
  return Math.round((b - a) / 86400000);
}

function fmtNum(n) { return n.toLocaleString('en-US'); }

/* ================= stylised world map =================
 * Coarse hand-drawn continent outlines as [lon, lat] polygons.
 * Deliberately stylised for the paper-map look — no external tiles. */
const MAP_SHAPES = [
  // Greenland
  [[-45,60],[-42,65],[-38,70],[-30,72],[-22,70],[-20,76],[-30,80],[-50,79],[-58,76],[-55,70],[-53,64],[-50,60]],
  // North America
  [[-168,65],[-160,71],[-145,70],[-130,70],[-120,71],[-110,68],[-100,69],[-93,69],[-88,66],[-84,66],[-81,63],[-79,59],[-83,56],[-89,56],[-93,59],[-93,55],[-90,52],[-85,50],[-80,47],[-76,44],[-71,42],[-70,44],[-66,45],[-60,46],[-65,50],[-59,52],[-63,56],[-65,59],[-70,60],[-76,62],[-81,64],[-85,66],[-88,66],[-93,69],[-100,69],[-110,68],[-120,71],[-130,70],[-145,70],[-160,71],[-168,65]],
  // Central America tail
  [[-92,15],[-88,14],[-84,12],[-83,9],[-79,9],[-77,8],[-79,8],[-83,9],[-86,12],[-90,14],[-94,16],[-95,16],[-92,15]],
  // Cuba
  [[-85,23],[-80,23],[-75,21],[-74,20],[-79,22],[-84,22]],
  // South America
  [[-77,8],[-75,10],[-72,12],[-64,10],[-60,8],[-52,5],[-50,0],[-44,-3],[-35,-8],[-39,-13],[-39,-17],[-41,-23],[-48,-27],[-52,-33],[-57,-38],[-62,-41],[-65,-45],[-67,-50],[-69,-52],[-68,-55],[-71,-54],[-73,-50],[-73,-44],[-73,-37],[-71,-30],[-70,-22],[-70,-18],[-75,-15],[-79,-8],[-80,-4],[-77,1],[-77,4],[-77,7]],
  // Africa
  [[-10,31],[-9,33],[-6,35],[-2,35],[3,37],[10,37],[11,34],[15,32],[20,32],[25,32],[30,31],[32,30],[33,27],[34,24],[35,22],[37,20],[38,18],[39,15],[41,13],[43,12],[46,11],[50,12],[51,11],[48,7],[44,2],[41,-2],[40,-6],[39,-10],[39,-15],[37,-18],[35,-22],[33,-26],[31,-29],[28,-33],[25,-34],[20,-35],[18,-33],[17,-30],[16,-25],[15,-20],[14,-15],[13,-10],[12,-6],[10,-1],[9,0],[9,4],[6,4],[2,6],[-2,5],[-7,4],[-11,7],[-14,8],[-17,12],[-17,15],[-16,19],[-16,23],[-15,27],[-13,29]],
  // Eurasia (one big stylised landmass)
  [[-9,43],[-9,48],[-5,48],[-1,50],[2,51],[5,53],[8,55],[8,57],[10,59],[5,59],[5,61],[8,63],[12,65],[18,69],[25,71],[32,70],[40,68],[50,69],[60,70],[70,72],[80,73],[90,74],[100,77],[110,74],[120,73],[130,72],[140,72],[150,71],[160,70],[170,67],[178,66],[178,64],[170,60],[162,60],[158,55],[155,52],[150,50],[145,48],[142,45],[140,40],[138,36],[135,35],[132,33],[129,33],[127,38],[122,38],[121,35],[122,31],[120,28],[118,25],[115,23],[110,20],[108,15],[107,12],[105,9],[103,7],[100,8],[99,10],[98,14],[97,16],[95,16],[93,20],[91,22],[89,22],[86,20],[84,19],[81,16],[79,13],[77,8],[76,10],[73,16],[72,20],[70,22],[67,23],[62,25],[58,23],[56,24],[51,24],[50,26],[48,29],[50,28],[54,26],[56,27],[54,24],[56,24],[59,22],[58,20],[55,17],[52,15],[48,13],[45,12],[43,12],[42,15],[39,20],[38,22],[36,25],[34,28],[34,31],[36,36],[30,36],[27,37],[27,40],[30,41],[33,42],[36,42],[40,43],[42,44],[45,43],[48,42],[50,44],[52,46],[55,48],[58,50],[60,52],[55,53],[50,52],[45,50],[40,48],[35,47],[30,46],[25,45],[22,44],[20,44],[18,45],[15,44],[13,45],[10,44],[8,44],[6,43],[3,43],[0,43],[-2,44],[-2,46],[-5,48]],
  // Britain & Ireland
  [[-5,50],[-3,53],[-5,55],[-8,55],[-6,58],[-3,58],[-2,56],[-1,53],[-2,51]],
  [[-10,52],[-6,52],[-6,55],[-10,55]],
  // Iceland
  [[-22,64],[-15,64],[-14,66],[-20,66],[-23,65]],
  // Japan
  [[130,31],[133,34],[137,35],[140,36],[141,40],[142,44],[140,45],[138,39],[135,34],[132,33]],
  // Sri Lanka
  [[80,6],[82,8],[81,10],[80,9]],
  // Indonesia & neighbours
  [[95,5],[99,2],[102,-2],[105,-5],[106,-6],[103,-4],[100,0],[97,3]],            // Sumatra
  [[105,-6],[110,-7],[114,-8],[114,-9],[108,-8],[105,-7]],                        // Java
  [[109,1],[113,3],[117,5],[119,2],[117,-2],[113,-3],[110,-2]],                   // Borneo
  [[119,0],[121,1],[123,0],[121,-2],[120,-4],[119,-2]],                           // Sulawesi
  [[131,-1],[136,-2],[141,-3],[146,-6],[150,-9],[147,-9],[142,-7],[137,-5],[132,-3]], // New Guinea
  [[120,14],[121,16],[122,18],[121,14],[120,12]],                                 // Luzon
  [[122,7],[124,9],[126,9],[125,6]],                                              // Mindanao
  // Madagascar
  [[44,-16],[47,-14],[50,-16],[49,-20],[47,-24],[45,-25],[44,-21],[43,-18]],
  // Australia & Tasmania
  [[114,-22],[113,-26],[115,-34],[118,-35],[124,-33],[130,-32],[133,-32],[136,-35],[139,-35],[141,-38],[146,-39],[149,-37],[151,-34],[153,-29],[153,-24],[150,-19],[147,-14],[144,-11],[142,-13],[141,-18],[141,-23],[140,-28],[138,-33],[135,-35],[133,-33],[129,-32],[126,-32],[122,-34],[118,-35],[115,-33],[113,-28],[112,-24]],
  [[145,-41],[148,-41],[148,-43],[146,-44]],
  // New Zealand
  [[173,-35],[176,-37],[178,-38],[176,-40],[174,-41],[173,-39],[172,-37]],
  [[167,-46],[169,-44],[171,-42],[173,-42],[172,-44],[170,-46]],
];

/* ================= persistence (prototype: localStorage) ================= */

const STORE_KEY = 'wheretoday.v1';

function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* corrupted storage: start fresh */ }
  return { lastDate: null, streak: 0, best: 0, freezeMonth: null, results: {}, countries: [], regions: [] };
}

function saveStore(s) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (e) { /* private mode */ }
}

/* Apply a finished game to streak + passport. Returns notes about what changed. */
function recordResult(store, dateStr, place, distanceKm, points) {
  const notes = [];
  const found = distanceKm <= FOUND_KM;
  if (found) {
    if (!store.countries.includes(place.c)) { store.countries.push(place.c); notes.push('Passport stamp: ' + place.c); }
    if (!store.regions.includes(place.r)) { store.regions.push(place.r); notes.push('New region: ' + place.r); }
  }
  if (store.lastDate === dateStr) return { notes, streakChanged: false }; // replay of same day
  if (!store.lastDate) {
    store.streak = 1;
  } else {
    const gap = dayGap(store.lastDate, dateStr);
    if (gap === 1) {
      store.streak += 1;
    } else if (gap === 2) {
      const missed = addDays(dateStr, -1);
      const missedMonth = missed.slice(0, 7);
      if (store.freezeMonth !== missedMonth) {
        store.freezeMonth = missedMonth;
        store.streak += 1;
        notes.push('Streak freeze auto-applied for ' + missed + ' (1 per month)');
      } else {
        store.streak = 1;
        notes.push('Streak restarted — freeze already used this month');
      }
    } else {
      store.streak = 1;
      notes.push('Streak restarted');
    }
  }
  store.lastDate = dateStr;
  store.best = Math.max(store.best, store.streak);
  store.results[dateStr] = { place: place.n, distanceKm: Math.round(distanceKm), points, found };
  return { notes, streakChanged: true };
}

/* ================= browser game ================= */

function initGame() {
  const params = new URLSearchParams(location.search);
  const dateStr = params.get('date') || todayStr();
  const placeOverride = params.get('place');
  let placeIdx = placeIndexForDate(dateStr);
  if (placeOverride !== null && !Number.isNaN(parseInt(placeOverride, 10))) {
    placeIdx = ((parseInt(placeOverride, 10) % PLACES.length) + PLACES.length) % PLACES.length;
  }
  const place = PLACES[placeIdx];
  const mode = modeForDate(dateStr);
  const store = loadStore();
  const server = { ok: false, username: null };

  const state = { guess: null, locked: false, clues: 1, result: null };

  const $ = (id) => document.getElementById(id);
  const canvas = $('mapCanvas');
  const ctx = canvas.getContext('2d');

  $('dateLabel').textContent = dateStr;
  $('modeLabel').textContent = mode.label;
  $('modeBlurb').textContent = mode.blurb;
  updateStreakUI();
  renderPassport();
  updateClueCosts();

  const already = store.results[dateStr];
  if (already) {
    $('priorNote').textContent = 'You already played this date (' + fmtNum(already.points) +
      ' pts, ' + fmtNum(already.distanceKm) + ' km). Playing again is practice — streak & passport won\u2019t change.';
  }

  /* ---- canvas geometry ---- */
  function project(lon, lat, w, h) {
    return [ (lon + 180) / 360 * w, (90 - lat) / 180 * h ];
  }
  function unproject(x, y, w, h) {
    return [ x / w * 360 - 180, 90 - y / h * 180 ];
  }

  function draw() {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    // ocean
    ctx.fillStyle = '#b8d0d8';
    ctx.fillRect(0, 0, w, h);
    // graticule
    ctx.strokeStyle = 'rgba(70, 100, 120, 0.25)';
    ctx.lineWidth = 1;
    for (let lon = -150; lon <= 150; lon += 30) {
      const [x] = project(lon, 0, w, h);
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let lat = -60; lat <= 60; lat += 30) {
      const [, y] = project(0, lat, w, h);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    // land
    for (const poly of MAP_SHAPES) {
      ctx.beginPath();
      poly.forEach(([lon, lat], i) => {
        const [x, y] = project(lon, lat, w, h);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = '#e9dfc4';
      ctx.fill();
      ctx.strokeStyle = 'rgba(96, 78, 48, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    // equator label flair
    ctx.fillStyle = 'rgba(70, 90, 110, 0.6)';
    ctx.font = 'italic 11px Georgia, serif';
    ctx.fillText('~ the wide world, roughly drawn ~', 10, h - 10);

    if (state.guess) drawPin(state.guess.lon, state.guess.lat, '#b3392e', 'YOU');
    if (state.locked && state.result) {
      drawPin(place.lon, place.lat, '#1e6b4f', 'IT\u2019S HERE');
      const [x1, y1] = project(state.guess.lon, state.guess.lat, w, h);
      const [x2, y2] = project(place.lon, place.lat, w, h);
      ctx.strokeStyle = '#b3392e';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  function drawPin(lon, lat, colour, label) {
    const w = canvas.width, h = canvas.height;
    const [x, y] = project(lon, lat, w, h);
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-9, -12, -8, -24, 0, -24);
    ctx.bezierCurveTo(8, -24, 9, -12, 0, 0);
    ctx.fillStyle = colour;
    ctx.fill();
    ctx.strokeStyle = '#fff8ea';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -16, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#fff8ea';
    ctx.fill();
    ctx.font = 'bold 10px Georgia, serif';
    ctx.fillStyle = colour;
    const tw = ctx.measureText(label).width;
    ctx.fillText(label, -tw / 2, -30);
    ctx.restore();
  }

  function fitCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.width * 0.5 * dpr);
    canvas.style.height = (rect.width * 0.5) + 'px';
    draw();
  }
  window.addEventListener('resize', fitCanvas);

  /* ---- pointer handling ---- */
  let dragging = false;
  function pointerToLatLon(ev) {
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) / rect.width * canvas.width;
    const y = (ev.clientY - rect.top) / rect.height * canvas.height;
    const [lon, lat] = unproject(x, y, canvas.width, canvas.height);
    return { lon: Math.max(-180, Math.min(180, lon)), lat: Math.max(-85, Math.min(85, lat)) };
  }
  canvas.addEventListener('pointerdown', (ev) => {
    if (state.locked) return;
    dragging = true;
    canvas.setPointerCapture(ev.pointerId);
    state.guess = pointerToLatLon(ev);
    updateGuessUI();
    draw();
  });
  canvas.addEventListener('pointermove', (ev) => {
    if (!dragging || state.locked) return;
    state.guess = pointerToLatLon(ev);
    updateGuessUI();
    draw();
  });
  canvas.addEventListener('pointerup', () => { dragging = false; });

  function updateGuessUI() {
    if (state.guess) {
      $('guessInfo').textContent = 'Your pin: ' + Math.abs(state.guess.lat).toFixed(1) + '\u00B0' +
        (state.guess.lat >= 0 ? 'N' : 'S') + ', ' + Math.abs(state.guess.lon).toFixed(1) + '\u00B0' +
        (state.guess.lon >= 0 ? 'E' : 'W') + ' — drag to adjust, then lock it in.';
      $('lockBtn').disabled = false;
    }
  }

  /* ---- clues ---- */
  function updateClueCosts() {
    const pct = (m) => Math.round(m * 100) + '%';
    $('reveal2Cost').textContent = mode.clueMult[1] >= 1 ? 'free today' : 'points drop to ' + pct(mode.clueMult[1]) + ' of max';
    $('reveal3Cost').textContent = 'points drop to ' + pct(mode.clueMult[2]) + ' of max';
  }
  $('reveal2Btn').addEventListener('click', () => {
    if (state.clues < 2) { state.clues = 2; $('clue2Box').classList.remove('locked'); $('reveal2Btn').disabled = true; }
  });
  $('reveal3Btn').addEventListener('click', () => {
    if (state.clues < 2) { state.clues = 2; $('clue2Box').classList.remove('locked'); $('reveal2Btn').disabled = true; }
    state.clues = 3; $('clue3Box').classList.remove('locked'); $('reveal3Btn').disabled = true;
  });
  $('clue1Text').textContent = place.k[0];
  $('clue2Text').textContent = place.k[1];
  $('clue3Text').textContent = place.k[2];

  /* ---- lock in ---- */
  /* ---- result rendering (shared by local play, server play, restore) ---- */
  function renderResult(opts) {
    const r = state.result;
    const found = r.found;
    $('lockBtn').disabled = true;
    $('resultPanel').classList.remove('hidden');
    $('answerName').textContent = place.n + ', ' + place.c;
    $('distText').textContent = fmtNum(Math.round(r.dist)) + ' km away';
    $('pointsText').textContent = fmtNum(r.points) + ' pts' +
      (r.bonus ? ' (incl. +' + fmtNum(r.bonus) + ' country bonus)' : '');
    $('foundText').textContent = found
      ? '🎫 Passport stamped! Within ' + FOUND_KM + ' km counts as found.'
      : 'No stamp this time — within ' + FOUND_KM + ' km earns the passport stamp.';
    const suffix = opts.serverSaved
      ? (opts.firstTime ? ' — saved to the leaderboard ☁️' : ' — already saved ☁️')
      : (opts.firstTime ? '' : ' — practice run, unchanged');
    $('streakAfter').textContent = 'Streak: 🔥 ' + store.streak + ' day' + (store.streak === 1 ? '' : 's') +
      ' (best ' + store.best + ')' + suffix;
    $('recordNotes').innerHTML = (opts.notes || []).map(n => '<li>' + n + '</li>').join('');
    $('shareText').value = buildShareText();
    updateStreakUI();
    renderPassport();
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[ch]));
  }

  function communityText(cm) {
    if (!cm) return '';
    return '👥 ' + cm.players + ' player' + (cm.players === 1 ? '' : 's') + ' today · ' +
      fmtNum(cm.totalPoints) + ' pts scored' +
      (cm.avgKm !== null && cm.avgKm !== undefined ? ' · average miss ' + fmtNum(cm.avgKm) + ' km' : '') +
      (cm.foundCount ? ' · 🎯 ' + cm.foundCount + ' found it' : '');
  }

  function renderBoard(entries, community, username) {
    if (!entries && !community) return;
    const card = $('boardCard');
    card.classList.remove('hidden');
    $('communityLine').textContent = communityText(community);
    $('boardList').innerHTML = (entries || []).map((e) => {
      const you = username && e.username === username ? ' (you)' : '';
      const meta = e.distanceKm !== null && e.distanceKm !== undefined
        ? ' · ' + fmtNum(e.distanceKm) + ' km' + (e.cluesUsed ? ' · ' + e.cluesUsed + '/3 clues' : '')
        : '';
      return '<li><span class="board-name">' + escapeHtml(e.username) + you + '</span>' +
        '<span class="board-meta">' + meta + '</span><strong>' + fmtNum(e.points) + ' pts</strong></li>';
    }).join('');
  }

  /* ---- Devvit server sync -------------------------------------------------
   * On Reddit, the app server (Redis) is the source of truth: it recomputes
   * scores from the submitted pin, so client numbers are never trusted.
   * If the API cannot be reached (standalone preview), everything silently
   * falls back to the prototype's localStorage behaviour. */
  async function syncWithServer() {
    let data;
    try {
      const res = await fetch('/api/state?date=' + encodeURIComponent(dateStr));
      if (!res.ok) throw new Error('HTTP ' + res.status);
      data = await res.json();
    } catch (e) {
      $('serverNote').textContent = '💾 Standalone mode — progress saves in this browser only.';
      return;
    }
    if (!data || data.type !== 'state') {
      $('serverNote').textContent = '💾 Standalone mode — progress saves in this browser only.';
      return;
    }
    server.ok = true;
    server.username = data.username;
    if (data.username && data.username !== 'anonymous') {
      store.streak = data.streak;
      store.best = data.best;
      store.lastDate = data.lastDate;
      store.freezeMonth = data.freezeMonth;
      store.countries = (data.passport.countries || []).slice();
      store.regions = (data.passport.regions || []).slice();
      $('serverNote').textContent = '☁️ Playing as u/' + data.username +
        ' — streak, passport & scores save to this community.';
    } else {
      $('serverNote').textContent = '☁️ You are browsing logged-out — scores save in this browser only.';
    }
    updateStreakUI();
    renderPassport();
    renderBoard(data.leaderboard, data.community, data.username);
    if (data.played && !state.locked) {
      state.guess = { lat: data.played.guessLat, lon: data.played.guessLon };
      state.clues = data.played.cluesUsed || 1;
      if (state.clues >= 2) { $('clue2Box').classList.remove('locked'); $('reveal2Btn').disabled = true; }
      if (state.clues >= 3) { $('clue3Box').classList.remove('locked'); $('reveal3Btn').disabled = true; }
      state.locked = true;
      state.result = {
        dist: data.played.distanceKm, points: data.played.points,
        bonus: data.played.bonus, found: data.played.found,
      };
      $('priorNote').textContent = 'You already played this date (' + fmtNum(data.played.points) +
        ' pts, ' + fmtNum(data.played.distanceKm) + ' km) — here is your saved result.';
      renderResult({ notes: [], firstTime: false, serverSaved: true });
      draw();
    }
  }

  $('lockBtn').addEventListener('click', async () => {
    if (!state.guess || state.locked) return;
    state.locked = true;
    $('lockBtn').disabled = true;
    const dist = haversineKm(state.guess.lat, state.guess.lon, place.lat, place.lon);
    const scored = scoreGuess(dist, state.clues, mode);
    const found = dist <= FOUND_KM;

    /* Server first: it recomputes the score from the pin and saves it. */
    if (server.ok && server.username && server.username !== 'anonymous') {
      try {
        const res = await fetch('/api/play', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            date: dateStr,
            guessLat: state.guess.lat,
            guessLon: state.guess.lon,
            cluesUsed: state.clues,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.type === 'play') {
            store.streak = data.streak;
            store.best = data.best;
            store.countries = (data.passport.countries || []).slice();
            store.regions = (data.passport.regions || []).slice();
            if (!store.results[dateStr]) {
              store.results[dateStr] = {
                place: data.played.placeName, distanceKm: data.played.distanceKm,
                points: data.played.points, found: data.played.found,
              };
            }
            state.result = {
              dist: data.played.distanceKm, points: data.played.points,
              bonus: data.played.bonus, found: data.played.found,
            };
            renderResult({ notes: data.notes, firstTime: !data.alreadyPlayed, serverSaved: true });
            renderBoard(data.leaderboard, data.community, data.username);
            draw();
            return;
          }
        }
      } catch (e) { /* server save failed — fall back to the local record */ }
    }

    const firstTime = !store.results[dateStr];
    let notes = [];
    if (firstTime) {
      const rec = recordResult(store, dateStr, place, dist, scored.points);
      notes = rec.notes;
      saveStore(store);
    }
    state.result = { dist, points: scored.points, bonus: scored.bonus, found };
    renderResult({ notes, firstTime, serverSaved: false });
    draw();
  });

  function buildShareText() {
    const r = state.result;
    const filled = Math.max(0, Math.min(5, Math.round(r.points / MAX_POINTS * 5)));
    let bar = '';
    for (let i = 0; i < 5; i++) bar += i < filled ? '\uD83D\uDFE9' : (i === filled ? '\uD83D\uDFE8' : '\u2B1C');
    return '\uD83D\uDCCD WhereToday? ' + dateStr + '\n' +
      '\uD83C\uDF0D ' + mode.label + '\n' +
      '\uD83C\uDFAF ' + fmtNum(Math.round(r.dist)) + ' km away — ' + fmtNum(r.points) + ' pts\n' +
      '\uD83E\uDDE9 Clues used: ' + state.clues + '/3\n' +
      '\uD83D\uDD25 Streak: ' + store.streak + '\n' +
      bar;
  }

  $('copyBtn').addEventListener('click', async () => {
    const txt = $('shareText').value;
    try { await navigator.clipboard.writeText(txt); $('copyBtn').textContent = 'Copied! Paste it in the comments \uD83C\uDF89'; }
    catch (e) { $('shareText').select(); document.execCommand('copy'); $('copyBtn').textContent = 'Copied!'; }
    setTimeout(() => { $('copyBtn').textContent = 'Copy result'; }, 2500);
  });

  /* ---- header / passport panels ---- */
  function updateStreakUI() {
    $('streakLabel').textContent = '\uD83D\uDD25 ' + store.streak + ' day streak (best ' + store.best + ')';
    let note = '';
    if (store.lastDate && store.lastDate !== dateStr) {
      const gap = dayGap(store.lastDate, dateStr);
      if (gap === 2) {
        note = store.freezeMonth === addDays(dateStr, -1).slice(0, 7)
          ? 'You missed yesterday and this month\u2019s freeze is spent — play today to restart at 1.'
          : 'You missed yesterday — a streak freeze (1/month) will save your streak when you play.';
      } else if (gap > 2) note = 'Streak lapsed — play today to start a new one.';
    }
    $('freezeNote').textContent = note;
  }

  function renderPassport() {
    const el = $('passportList');
    if (!store.countries.length) {
      el.innerHTML = '<p class="muted">No stamps yet. Land within ' + FOUND_KM + ' km of the mystery place to stamp a country.</p>';
      return;
    }
    el.innerHTML = store.countries.map(cn =>
      '<span class="stamp">' + cn + '</span>').join('') +
      '<p class="muted">' + store.countries.length + ' countries \u00B7 ' + store.regions.length +
      ' regions: ' + store.regions.join(', ') + '</p>';
  }

  fitCanvas();
  syncWithServer();
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', initGame);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { modeForDate, scoreGuess, todayStr, addDays, dayGap, recordResult, MAX_POINTS, FOUND_KM };
}
