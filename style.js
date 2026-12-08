"use strict";
/* =====================================================================
   COLOR MIX – Le défi des couleurs
   Modules : ColorEngine · GameEngine · ScoreManager · Save · UIManager
   ===================================================================== */

/* ================= 1. COLOR ENGINE =================
   Modèle "peinture" (soustractif RYB) : mélange pondéré des coordonnées
   RYB, puis interpolation trilinéaire dans le cube RYB→RGB (8 coins).
   → Produit une infinité de couleurs intermédiaires, sans table de
   correspondance. Le modèle "lumière" (additif RGB) est disponible.   */
const ColorEngine = (() => {
 // Coins du cube RYB → RGB
 const C_B0 = {
  "00": [255, 255, 255],
  10: [255, 0, 0],
  "01": [255, 255, 0],
  11: [255, 128, 0],
 }; // blanc, rouge, jaune, orange
 const C_B1 = {
  "00": [0, 0, 255],
  10: [128, 0, 255],
  "01": [0, 128, 0],
  11: [0, 0, 0],
 }; // bleu, violet, vert, noir

 const lerp = (a, b, t) => a + (b - a) * t;
 const lerpV = (a, b, t) => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
 ];

 // Palette de base : coordonnées RYB (r, y, b)
 const PALETTE = {
  rouge: { ryb: [1, 0, 0], name: "Rouge" },
  jaune: { ryb: [0, 1, 0], name: "Jaune" },
  bleu: { ryb: [0, 0, 1], name: "Bleu" },
  orange: { ryb: [1, 1, 0], name: "Orange" },
  vert: { ryb: [0, 1, 1], name: "Vert" },
  violet: { ryb: [1, 0, 1], name: "Violet" },
  blanc: { ryb: [0, 0, 0], name: "Blanc" },
  noir: { ryb: [1, 1, 1], name: "Noir" },
 };

 // Modèle lumière (additif) : RGB canoniques des primaires lumineuses
 const LIGHT = {
  rouge: [255, 0, 0],
  vert: [0, 255, 0],
  bleu: [0, 0, 255],
  blanc: [255, 255, 255],
  noir: [0, 0, 0],
 };

 function rybToRgb([r, y, b]) {
  const at = (c) =>
   lerpV(lerpV(c["00"], c["10"], r), lerpV(c["01"], c["11"], r), y);
  const rgb = lerpV(at(C_B0), at(C_B1), b);
  return rgb.map((v) => Math.round(Math.min(255, Math.max(0, v))));
 }

 function hexOf(rgb) {
  return (
   "#" +
   rgb
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()
  );
 }

 // Mélage d'une liste de "parts" (chaque id = 1 part → proportions pondérées)
 function mix(paletteIds, model = "paint") {
  if (!paletteIds.length) return null;
  const n = paletteIds.length;
  if (model === "light") {
   const s = [0, 0, 0];
   paletteIds.forEach((id) => LIGHT[id].forEach((v, i) => (s[i] += v)));
   return [Math.round(s[0] / n), Math.round(s[1] / n), Math.round(s[2] / n)];
  }
  const s = [0, 0, 0];
  paletteIds.forEach((id) => PALETTE[id].ryb.forEach((v, i) => (s[i] += v)));
  return rybToRgb([s[0] / n, s[1] / n, s[2] / n]);
 }

 const colorOf = (id) => mix([id]);
 const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
 const luminance = (rgb) => 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2];

 return { PALETTE, mix, colorOf, hexOf, distance, luminance };
})();

/* ================= 2. DONNÉES DE NIVEAUX (20 défis) =================
   Chaque défi est défini par une SOLUTION : la couleur cible est
   calculée depuis cette solution → tous les défis sont garantis
   solvables. solution = liste de parts de couleurs.                 */
const LEVELS = [
 {
  id: 1,
  name: "Découverte",
  sub: "3 primaires · 2 couleurs",
  palette: ["rouge", "jaune", "bleu"],
  maxParts: 2,
  attempts: Infinity,
  showName: true,
  mult: 1,
  challenges: [
   { name: "Orange", solution: ["rouge", "jaune"] },
   { name: "Vert", solution: ["jaune", "bleu"] },
   { name: "Violet", solution: ["rouge", "bleu"] },
  ],
 },
 {
  id: 2,
  name: "Intermédiaire",
  sub: "6 couleurs · jusqu’à 3",
  palette: ["rouge", "jaune", "bleu", "orange", "vert", "violet"],
  maxParts: 3,
  attempts: Infinity,
  showName: true,
  mult: 1.5,
  challenges: [
   { name: "Roux", solution: ["rouge", "orange"] },
   { name: "Jaune-vert", solution: ["jaune", "vert"] },
   { name: "Turquoise", solution: ["vert", "bleu"] },
   { name: "Bordeaux", solution: ["rouge", "violet"] },
   { name: "Vert profond", solution: ["jaune", "vert", "bleu"] },
  ],
 },
 {
  id: 3,
  name: "Expert",
  sub: "8 couleurs · jusqu’à 4 · 5 essais",
  palette: [
   "rouge",
   "jaune",
   "bleu",
   "orange",
   "vert",
   "violet",
   "blanc",
   "noir",
  ],
  maxParts: 4,
  attempts: 5,
  showName: false,
  mult: 2,
  challenges: [
   { name: "Saumon", solution: ["rouge", "blanc", "jaune"] },
   { name: "Gris", solution: ["rouge", "jaune", "bleu"] },
   { name: "Marron", solution: ["rouge", "jaune", "noir"] },
   { name: "Lavande", solution: ["violet", "blanc", "rouge"] },
   { name: "Vert d’eau", solution: ["vert", "blanc", "jaune"] },
   { name: "Ardoise", solution: ["bleu", "noir", "blanc"] },
  ],
 },
 {
  id: 4,
  name: "Maître coloriste",
  sub: "mélages fins · 3 combinaisons",
  palette: [
   "rouge",
   "jaune",
   "bleu",
   "orange",
   "vert",
   "violet",
   "blanc",
   "noir",
  ],
  maxParts: 6,
  attempts: 3,
  showName: false,
  mult: 2.5,
  challenges: [
   { name: "Terracotta", solution: ["rouge", "orange", "jaune", "noir"] },
   { name: "Kaki", solution: ["jaune", "vert", "noir"] },
   { name: "Sarcelle", solution: ["vert", "bleu", "noir"] },
   { name: "Bronze", solution: ["orange", "jaune", "noir", "bleu"] },
   { name: "Violet sombre", solution: ["rouge", "violet", "noir"] },
   { name: "Bleu brume", solution: ["vert", "blanc", "bleu", "blanc"] },
  ],
 },
];

const TOLERANCE = 35; // écart RGB maximal pour valider

/* ================= 3. SAVE (localStorage) ================= */
const Save = (() => {
 const KEY = "colormix_save";
 const data = { unlocked: 1, best: {}, chronoBest: 0 };
 try {
  Object.assign(data, JSON.parse(localStorage.getItem(KEY)) || {});
 } catch (e) {}
 const save = () => localStorage.setItem(KEY, JSON.stringify(data));
 return {
  data,
  unlock(n) {
   if (n > data.unlocked) {
    data.unlocked = n;
    save();
   }
  },
  best(levelId, score, stars) {
   const b = data.best[levelId] || { score: 0, stars: 0 };
   if (score > b.score) {
    data.best[levelId] = { score, stars };
    save();
   }
  },
  chronoBest(s) {
   if (s > data.chronoBest) {
    data.chronoBest = s;
    save();
   }
  },
 };
})();

/* ================= 4. SCORE MANAGER ================= */
const ScoreManager = (() => {
 function roundScore({ d, mixLen, solutionLen, attempts, mult }) {
  const base = 300 * mult; // difficulté
  const precision = Math.round(500 * (1 - d / TOLERANCE)); // exactitude
  const efficiency = Math.max(0, 300 - (mixLen - solutionLen) * 150); // économie de couleurs
  const penalty = Math.max(0, 100 * (attempts - 1)); // tentatives
  return Math.max(50, base + precision + efficiency - penalty);
 }
 const stars = (score, mult) => {
  const perfect = 300 * mult + 800;
  if (score >= perfect * 0.8) return 3;
  if (score >= perfect * 0.55) return 2;
  return 1;
 };
 return { roundScore, stars };
})();

/* ================= 5. GAME ENGINE ================= */
const GameEngine = (() => {
 const S = {
  mode: "defi",
  levelIdx: 0,
  chIdx: 0,
  level: null,
  ch: null,
  mix: [],
  attemptsUsed: 0,
  score: 0,
  lastResult: null,
  chronoEnd: 0,
  timerId: null,
  challengeOrder: [],
 };
 const listeners = {};
 const on = (ev, fn) => (listeners[ev] = listeners[ev] || []).push(fn);
 const emit = (ev, data) => (listeners[ev] || []).forEach((fn) => fn(data));

 function targetRgb() {
  return ColorEngine.mix(S.ch.solution);
 }

 function startGame(mode, levelIdx = 0) {
  S.mode = mode;
  S.score = 0;
  stopTimer();
  if (mode === "free") {
   S.level = {
    name: "Mode libre",
    palette: Object.keys(ColorEngine.PALETTE),
    maxParts: 10,
    attempts: Infinity,
    showName: false,
    mult: 1,
   };
   S.ch = null;
   S.chIdx = 0;
   S.challengeOrder = [];
  } else if (mode === "chrono") {
   // Tous les défis mélangés, 90 secondes
   const all = LEVELS.flatMap((l) =>
    l.challenges.map((c) => ({ ...c, mult: l.mult })),
   );
   S.challengeOrder = shuffle(all);
   S.level = {
    name: "Chrono",
    palette: Object.keys(ColorEngine.PALETTE),
    maxParts: 6,
    attempts: Infinity,
    showName: false,
    mult: 1,
   };
   S.chIdx = 0;
   S.ch = S.challengeOrder[0];
   S.chronoEnd = Date.now() + 90000;
   startTimer();
  } else if (mode === "minimal") {
   const all = LEVELS.flatMap((l) =>
    l.challenges.map((c) => ({ ...c, mult: l.mult })),
   );
   S.challengeOrder = shuffle(all).slice(0, 5);
   S.level = {
    name: "Minimaliste",
    palette: Object.keys(ColorEngine.PALETTE),
    maxParts: 6,
    attempts: Infinity,
    showName: false,
    mult: 1,
   };
   S.chIdx = 0;
   S.ch = S.challengeOrder[0];
  } else {
   // défi
   S.levelIdx = levelIdx;
   S.level = LEVELS[levelIdx];
   S.chIdx = 0;
   S.ch = S.level.challenges[0];
  }
  S.mix = [];
  S.attemptsUsed = 0;
  emit("state", {});
 }

 function addPart(id) {
  if (S.mix.length >= S.level.maxParts) {
   emit("message", { text: `Maximum ${S.level.maxParts} couleurs !` });
   return;
  }
  S.mix.push(id);
  emit("state", {});
 }
 function removePart(idx) {
  S.mix.splice(idx, 1);
  emit("state", {});
 }
 function resetMix() {
  S.mix = [];
  emit("message", { text: "" });
  emit("state", {});
 }

 function validate() {
  if (!S.ch) return; // mode libre : rien à valider
  if (!S.mix.length) return;
  const mixRgb = ColorEngine.mix(S.mix);
  const tgtRgb = targetRgb();
  const d = ColorEngine.distance(mixRgb, tgtRgb);

  if (d <= TOLERANCE) {
   const perfect = Math.round(300 * S.ch.mult + 800);
   const gained = ScoreManager.roundScore({
    d,
    mixLen: S.mix.length,
    solutionLen: S.ch.solution.length,
    attempts: S.attemptsUsed + 1,
    mult: S.ch.mult || S.level.mult,
   });
   S.score += gained;
   const isLast = isLastChallenge();
   // Bonus minimaliste : récompense chaque couleur en moins que la solution
   const s = ScoreManager.stars(S.score, S.ch.mult || S.level.mult);
   S.lastResult = {
    win: true,
    d,
    gained,
    mixLen: S.mix.length,
    solutionLen: S.ch.solution.length,
    isLast,
    stars: s,
   };
   if (S.mode === "defi") {
    Save.best(S.level.id, S.score, s);
    if (!isLast) Save.unlock(S.level.id);
    else Save.unlock(S.level.id + 1);
   }

   emit("state", {});
   emit("result", S.lastResult);
  } else {
   S.attemptsUsed++;
   emit("state", {});
   const limit = S.level.attempts;
   if (limit !== Infinity && S.attemptsUsed >= limit) {
    S.lastResult = { win: false, d, attempts: S.attemptsUsed, name: S.ch.name };
    emit("result", S.lastResult);
   } else {
    emit("message", { text: hint(mixRgb, tgtRgb) });
   }
  }
 }

 function hint(mixRgb, tgtRgb) {
  const lum = ColorEngine.luminance(mixRgb) - ColorEngine.luminance(tgtRgb);
  const ch = [
   [mixRgb[0] - tgtRgb[0], "rouge"],
   [mixRgb[1] - tgtRgb[1], "jaune (clair)"],
   [mixRgb[2] - tgtRgb[2], "bleu"],
  ];
  ch.sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]));
  const parts = [];
  if (Math.abs(lum) > 60)
   parts.push(
    lum > 0 ? "Ton mélange est trop clair" : "Ton mélange est trop foncé",
   );
  if (Math.abs(ch[0][0]) > 40) parts.push(`Ajuste ta part de ${ch[0][1]}`);
  emit("message", { text: parts.join(" · ") + " 🎨" });
  return parts.join(" · ") || "Presque ! Réessaie 🎨";
 }

 function nextChallenge() {
  stopTimer();
  if (S.mode === "chrono" || S.mode === "minimal") {
   S.chIdx++;
   if (S.chIdx >= S.challengeOrder.length) {
    endRun(true);
    return;
   }
   S.ch = S.challengeOrder[S.chIdx];
   if (S.mode === "chrono") {
    S.chronoEnd = Date.now() + 90000;
    startTimer();
   }
  } else {
   S.chIdx++;
   if (S.chIdx >= S.level.challenges.length) {
    endRun(true);
    return;
   }
   S.ch = S.level.challenges[S.chIdx];
  }
  S.mix = [];
  S.attemptsUsed = 0;
  emit("state", {});
  emit("message", { text: "" });
 }

 function endRun(completed) {
  stopTimer();
  if (S.mode === "chrono") Save.chronoBest(S.score);
  emit("result", {
   win: completed,
   final: true,
   score: S.score,
   name: S.level.name,
  });
 }

 function startTimer() {
  S.timerId = setInterval(() => {
   const left = Math.max(0, Math.ceil((S.chronoEnd - Date.now()) / 1000));
   emit("timer", left);
   if (left <= 0) {
    emit("message", { text: "" });
    endRun(false);
   }
  }, 250);
 }
 function stopTimer() {
  if (S.timerId) {
   clearInterval(S.timerId);
   S.timerId = null;
  }
 }

 function isLastChallenge() {
  const total = S.challengeOrder.length || S.level.challenges.length;
  return S.chIdx + 1 >= total;
 }

 const shuffle = (a) => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
   const j = Math.floor(Math.random() * (i + 1));
   [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
 };

 return {
  on,
  startGame,
  addPart,
  removePart,
  resetMix,
  validate,
  nextChallenge,
  targetRgb,
  get state() {
   return S;
  },
 };
})();

/* ================= 6. UI MANAGER ================= */
const UIManager = (() => {
 const $ = (id) => document.getElementById(id);
 const screens = [
  "screen-home",
  "screen-levels",
  "screen-game",
  "screen-progress",
 ];

 function show(name) {
  screens.forEach((id) => $(id).classList.toggle("active", id === name));
  if (name === "screen-levels") renderLevels();
  if (name === "screen-progress") renderProgress();
 }

 /* ----- HUD & zone de jeu ----- */
 function render() {
  const S = GameEngine.state;
  $("hud-level").textContent =
   S.level.name +
   (S.ch
    ? ` — défi ${S.chIdx + 1}/${S.challengeOrder.length || S.level.challenges.length}`
    : "");
  $("hud-score").textContent = `Score : ${S.score}`;
  $("hud-attempts").textContent =
   S.level.attempts === Infinity
    ? "Essais : ∞"
    : `Essais restants : ${Math.max(0, S.level.attempts - S.attemptsUsed)}`;
  $("hud-parts").textContent = `${S.mix.length}/${S.level.maxParts}`;

  // Cible
  const t = $("target-color");
  if (S.ch) {
   const rgb = GameEngine.targetRgb();
   t.style.backgroundColor = ColorEngine.hexOf(rgb);
   t.classList.remove("empty");
   $("target-name").textContent = S.level.showName
    ? S.ch.name
    : "Couleur mystère ?";
  } else {
   t.classList.add("empty");
   t.style.backgroundColor = "";
   $("target-name").textContent = "Libre création";
  }

  // Mélange
  const m = $("mix-color");
  if (S.mix.length) {
   const rgb = ColorEngine.mix(S.mix);
   m.style.backgroundColor = ColorEngine.hexOf(rgb);
   m.classList.remove("empty");
   m.classList.remove("pop");
   void m.offsetWidth;
   m.classList.add("pop");
   $("mix-hex").textContent = ColorEngine.hexOf(rgb);
  } else {
   m.classList.add("empty");
   m.style.backgroundColor = "";
   $("mix-hex").textContent = "#—";
  }

  // Pastilles (cliquables pour retirer)
  const pills = $("mix-pills");
  pills.innerHTML = "";
  S.mix.forEach((id, i) => {
   const p = document.createElement("div");
   p.className = "pill";
   p.style.backgroundColor = ColorEngine.hexOf(ColorEngine.colorOf(id));
   p.title = `Retirer ${ColorEngine.PALETTE[id].name}`;
   p.onclick = () => GameEngine.removePart(i);
   pills.appendChild(p);
  });

  // Palette
  const pal = $("palette");
  pal.innerHTML = "";
  S.level.palette.forEach((id) => {
   const b = document.createElement("button");
   b.className = "color-btn";
   b.style.backgroundColor = ColorEngine.hexOf(ColorEngine.colorOf(id));
   b.setAttribute("aria-label", ColorEngine.PALETTE[id].name);
   const label = document.createElement("span");
   label.textContent = ColorEngine.PALETTE[id].name;
   b.appendChild(label);
   b.onclick = () => GameEngine.addPart(id);
   pal.appendChild(b);
  });

  $("btn-next").classList.toggle(
   "hidden",
   !S.lastResult || !S.lastResult.win || S.lastResult.final,
  );
 }

 function setMessage({ text } = {}) {
  const el = $("message");
  el.textContent = text || "";
  el.classList.toggle("good", /3 étoiles|réussi/i.test(text));
 }

 /* ----- Niveaux ----- */
 function renderLevels() {
  const grid = $("level-grid");
  grid.innerHTML = "";
  LEVELS.forEach((l, i) => {
   const b = Save.data.best[l.id];
   const locked = l.id > Save.data.unlocked;
   const card = document.createElement("div");
   card.className = "level-card" + (locked ? " locked" : "");
   card.innerHTML = `<h3>Niveau ${l.id} — ${l.name}</h3>
        <div class="stars">${"★".repeat(b ? b.stars : 0)}${"☆".repeat(3 - (b ? b.stars : 0))}</div>
        <p>${l.sub}</p><p>${l.challenges.length} défis${b ? ` · Record : ${b.score}` : ""}</p>`;
   if (!locked)
    card.onclick = () => {
     GameEngine.startGame($("mode-select").value, i);
     show("screen-game");
    };
   grid.appendChild(card);
  });
 }

 /* ----- Progression ----- */
 function renderProgress() {
  const list = $("progress-list");
  list.innerHTML = "";
  LEVELS.forEach((l) => {
   const b = Save.data.best[l.id];
   const row = document.createElement("div");
   row.className = "progress-row";
   row.innerHTML = `<span><b>${l.name}</b><br><small>${l.sub}</small></span>
        <span class="stars">${b ? "★".repeat(b.stars) + "☆".repeat(3 - b.stars) : "—"}</span>
        <span><b>${b ? b.score : 0}</b><br><small>points</small></span>`;
   list.appendChild(row);
  });
  const rowC = document.createElement("div");
  rowC.className = "progress-row";
  rowC.innerHTML = `<span><b>Chrono</b><br><small>record 90 s</small></span><span></span>
      <span><b>${Save.data.chronoBest}</b><br><small>points</small></span>`;
  list.appendChild(rowC);
 }

 /* ----- Modal résultat ----- */
 let modalMode = null; // 'challenge' | 'level' | 'defeat' | 'final'
 function showResult(res) {
  const title = $("modal-title"),
   stats = $("modal-stats");
  stats.innerHTML = "";
  if (res.final) {
   title.textContent = res.win
    ? `Niveau terminé — ${res.name} ! 🏆`
    : "Temps écoupé ! ⏱";
   $("modal-stars").textContent = "🎉";
   stats.innerHTML = `<li>Score total : <b>${res.score}</b></li>`;
   modalMode = "final";
  } else if (res.win) {
   console.log(res.name);

   title.textContent = `Défi réussi : ${res.name !== undefined && GameEngine.state.level.showName ? res.name : "Céleste"} !`;
   $("modal-stars").textContent =
    "⭐".repeat(res.stars) + "☆".repeat(3 - res.stars);
   stats.innerHTML = `<li>Points gagnés : <b>+${res.gained}</b></li>
        <li>Score total : <b>${GameEngine.state.score}</b></li>
        <li>Couleurs utilisées : ${res.mixLen} (solution : ${res.solutionLen})</li>
        <li>Écart avec la cible : ${Math.round(res.d)} / 441</li>`;
   modalMode = res.isLast ? "level" : "challenge";
   if (res.stars >= 3) confetti();
  } else {
   title.textContent = "Plus d’essais ! 💔";
   $("modal-stars").textContent = "😅";
   stats.innerHTML = `<li>La couleur cible était : <b>${res.name}</b></li>
        <li>Écart final : ${Math.round(res.d)}</li>
        <li>Essais utilisés : ${res.attempts}</li>`;
   modalMode = "defeat";
  }
  $("modal-next").textContent =
   modalMode === "challenge"
    ? "Défi suivant ▶"
    : modalMode === "level"
      ? "Niveau suivant ▶"
      : "Fermer";
  $("modal").classList.remove("hidden");
 }
 function hideModal() {
  $("modal").classList.add("hidden");
 }

 /* ----- Confettis ----- */
 function confetti() {
  const c = $("confetti"),
   ctx = c.getContext("2d");
  c.width = innerWidth;
  c.height = innerHeight;
  const colors = [
   "#e84393",
   "#6c5ce7",
   "#00b894",
   "#fdcb6e",
   "#74b9ff",
   "#ff7675",
  ];
  const parts = Array.from({ length: 120 }, () => ({
   x: Math.random() * c.width,
   y: -20 - (Math.random() * c.height) / 3,
   vx: (Math.random() - 0.5) * 3,
   vy: 2 + Math.random() * 3,
   s: 5 + Math.random() * 6,
   r: Math.random() * Math.PI,
   vr: (Math.random() - 0.5) * 0.2,
   col: colors[Math.floor(Math.random() * colors.length)],
  }));
  const t0 = performance.now();
  (function frame(t) {
   ctx.clearRect(0, 0, c.width, c.height);
   parts.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.r += p.vr;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.r);
    ctx.fillStyle = p.col;
    ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6);
    ctx.restore();
   });
   if (t - t0 < 2800) requestAnimationFrame(frame);
   else ctx.clearRect(0, 0, c.width, c.height);
  })(t0);
 }

 /* ----- Initialisation ----- */
 function init() {
  // Navigation
  document.querySelectorAll("[data-nav]").forEach(
   (b) =>
    (b.onclick = () => {
     GameEngine.stopTimer?.();
     show(b.dataset.nav);
    }),
  );
  $("btn-play").onclick = () => {
   const mode = $("mode-select").value;
   if (mode === "chrono" || mode === "minimal") {
    GameEngine.startGame(mode);
    show("screen-game");
   } else show("screen-levels");
  };
  $("btn-free").onclick = () => {
   GameEngine.startGame("free");
   show("screen-game");
  };
  $("btn-progress").onclick = () => show("screen-progress");
  $("btn-validate").onclick = () => GameEngine.validate();
  $("btn-reset").onclick = () => GameEngine.resetMix();
  $("btn-next").onclick = () => {
   hideModal();
   GameEngine.nextChallenge();
  };

  $("modal-next").onclick = () => {
   hideModal();
   if (modalMode === "challenge") GameEngine.nextChallenge();
   else if (modalMode === "level") {
    const i = GameEngine.state.levelIdx + 1;
    if (i < LEVELS.length) GameEngine.startGame("defi", i);
    else show("screen-levels");
   } else show("screen-home");
  };
  $("modal-retry").onclick = () => {
   hideModal();
   if (modalMode === "final") show("screen-home");
   else GameEngine.startGame(GameEngine.state.mode, GameEngine.state.levelIdx);
  };

  // Événements moteur → UI
  GameEngine.on("state", render);
  GameEngine.on("message", setMessage);
  GameEngine.on("result", showResult);
  GameEngine.on("timer", (left) => {
   const el = $("hud-timer");
   el.classList.toggle("hidden", GameEngine.state.mode !== "chrono");
   el.textContent = `⏱ ${left}`;
   el.style.background = left <= 10 ? "#d63031" : "";
  });
 }

 return { init, show };
})();

/* ================= 7. LANCEMENT ================= */
document.addEventListener("DOMContentLoaded", () => {
 UIManager.init();
 // Mode peinture par défaut (soustractif RYB), modèle lumineux dispo dans ColorEngine
});
