"use strict";
// Arte pixel art generado por codigo. Cada canvas se registra como textura de Phaser
// y se dibuja escalado con pixelArt: true (sin suavizado).

const SPRITE_SCALE = 2;

const CHARACTERS = [
  { name: "LUCHO", desc: "Equilibrado",        pal: "lucho", hp: 3, speed: 190, fireDelay: 220, grenades: 10 },
  { name: "BRUNO", desc: "Resistente y lento", pal: "bruno", hp: 5, speed: 150, fireDelay: 280, grenades: 8 },
  { name: "MAYA",  desc: "Rapida y ligera",    pal: "maya",   hp: 2, speed: 235, fireDelay: 160, grenades: 12 },
];

function mk(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
function lcg(seed) { let s = seed; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

// Soldado 12x20 (mira a la derecha). K=contorno H/h=casco S/s=piel B/b=ropa P/p=pantalon G=arma
const SOLDIER_UPPER = [
  "....KKKK....",
  "...KHHHHK...",
  "..KHHHHHhK..",
  "..KhhhhhhhK.",
  "..KSSSSSSK..",
  "..KSKSSKSK..",
  "..KSSSSSSK..",
  "...KKssKK...",
  "..KBBBBBBK..",
  ".KBBBBBBBKK.",
  ".KBbBBBGGGGK",
  ".KBbBBBKKKK.",
  "..KbbBBBBK..",
  "..KPPPPPPK..",
];
const SOLDIER_LEGS = {
  idle: ["..KPPPPPPK..", "..KPPKKPPK..", "..KPPK.KPPK.", "..KPPK.KPPK.", "..KppK.KppK.", ".KKKKK.KKKK."],
  run1: ["..KPPPPPPK..", ".KPPPKKPPPK.", "KPPPK..KPPK.", "KppK....KPPK", "KKK.....KppK", "........KKKK"],
  run2: ["..KPPPPPPK..", "..KPPPPPPK..", "...KPPPPK...", "...KPPPPK...", "...KppppK...", "...KKKKKK..."],
  jump: ["..KPPPPPPK..", ".KPPPKKPPPK.", ".KPPPK.KPPK.", "..KKppK.KppK", "....KKK..KKK", "............"],
};
const PALETTES = {
  lucho:  { H: "#dc2626", h: "#991b1b", B: "#3b82f6", b: "#1d4ed8" },
  bruno:  { H: "#65a30d", h: "#3f6212", B: "#a16207", b: "#713f12" },
  maya:   { H: "#facc15", h: "#ca8a04", B: "#ec4899", b: "#9d174d" },
  rebel:  { H: "#166534", h: "#14532d", B: "#4d7c0f", b: "#365314" },
  runner: { H: "#7f1d1d", h: "#450a0a", B: "#b91c1c", b: "#7f1d1d" },
  pow:    { H: "#e7d3b0", h: "#c9b48a", B: "#d4d4d8", b: "#a1a1aa", G: null },
};
const PAL_BASE = { K: "#1c1917", S: "#f5c9a0", s: "#d9a070", P: "#57534e", p: "#292524", G: "#9ca3af" };

function soldierCanvas(pal, frame) {
  const rows = SOLDIER_UPPER.concat(SOLDIER_LEGS[frame]);
  const colors = Object.assign({}, PAL_BASE, PALETTES[pal]);
  const c = mk(12, 20), g = c.getContext("2d");
  rows.forEach((row, y) => {
    for (let x = 0; x < 12; x++) {
      const col = colors[row[x]];
      if (row[x] !== "." && col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); }
    }
  });
  return c;
}

function disc(g, cx, cy, r, col) {
  g.fillStyle = col;
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.5) g.fillRect(cx + x, cy + y, 1, 1);
}

// Tanque jefe 135x60 (el canon ocupa los primeros 25px)
function tankCanvas() {
  const c = mk(135, 60), g = c.getContext("2d");
  g.fillStyle = "#1f2937"; g.fillRect(27, 40, 106, 20);
  g.fillStyle = "#374151"; g.fillRect(27, 40, 106, 2);
  for (let i = 0; i < 6; i++) { disc(g, 38 + i * 18, 51, 8, "#111827"); disc(g, 38 + i * 18, 51, 4, "#4b5563"); disc(g, 38 + i * 18, 51, 1, "#9ca3af"); }
  g.fillStyle = "#3a4a2e"; g.fillRect(30, 18, 100, 26);
  g.fillStyle = "#4d5f3f"; g.fillRect(30, 18, 100, 20);
  g.fillStyle = "#6b8056"; g.fillRect(30, 18, 100, 2);
  g.fillStyle = "#2c3a22";
  for (let x = 34; x < 128; x += 8) { g.fillRect(x, 24, 2, 2); g.fillRect(x, 34, 2, 2); }
  g.fillStyle = "#dc2626"; g.fillRect(100, 26, 8, 8); g.fillStyle = "#fde047"; g.fillRect(102, 28, 4, 4);
  g.fillStyle = "#1c2417"; for (let y = 26; y < 38; y += 3) g.fillRect(112, y, 14, 1);
  g.fillStyle = "#3a4a2e"; g.fillRect(55, 4, 54, 18);
  g.fillStyle = "#566b44"; g.fillRect(55, 4, 54, 12);
  g.fillStyle = "#6b8056"; g.fillRect(55, 4, 54, 2);
  g.fillStyle = "#2c3a22"; g.fillRect(78, 0, 16, 5); g.fillStyle = "#566b44"; g.fillRect(80, 0, 12, 2);
  g.fillStyle = "#0f172a"; g.fillRect(60, 9, 10, 4); g.fillStyle = "#38bdf8"; g.fillRect(61, 10, 3, 2);
  g.fillStyle = "#1c2417"; g.fillRect(2, 12, 58, 8);
  g.fillStyle = "#3b4a33"; g.fillRect(2, 12, 58, 3);
  g.fillStyle = "#0b0f09"; g.fillRect(0, 10, 6, 12);
  return c;
}

// ---------- Ambientacion: Guayaquil ----------
function palmCanvas() {
  const c = mk(22, 36), g = c.getContext("2d");
  for (let y = 0; y < 22; y++) {
    const x = 10 + Math.round(Math.sin(y / 22 * 1.2) * 1.5);
    g.fillStyle = y % 3 === 0 ? "#6b4423" : "#9a6b3c"; g.fillRect(x, 14 + y, 3, 1);
  }
  const frond = (dir, up, curl) => {
    for (let i = 0; i < 11; i++) {
      const x = Math.round(11 + dir * i), y = Math.round(14 - i * up + i * i * curl);
      g.fillStyle = i % 2 ? "#22c55e" : "#166534"; g.fillRect(x, y, 1, 2);
      if (i > 2 && i < 9) { g.fillStyle = "#15803d"; g.fillRect(x, y + 2, 1, 1); }
    }
  };
  frond(-1, 0.3, 0.12); frond(1, 0.3, 0.12); frond(-0.6, 0.9, 0.12); frond(0.6, 0.9, 0.12); frond(0, 1.1, 0.02);
  g.fillStyle = "#5a3416"; g.fillRect(10, 14, 2, 2); g.fillRect(12, 15, 2, 2);
  return c;
}
function lampCanvas() {
  const c = mk(10, 30), g = c.getContext("2d");
  g.fillStyle = "#374151"; g.fillRect(4, 8, 2, 22); g.fillRect(3, 26, 4, 4); g.fillRect(1, 6, 8, 2);
  g.fillStyle = "#6b7280"; g.fillRect(4, 8, 1, 18);
  [0, 7].forEach(x => { g.fillStyle = "#374151"; g.fillRect(x, 1, 3, 5); g.fillStyle = "#fef3c7"; g.fillRect(x, 2, 3, 3); g.fillStyle = "#fde68a"; g.fillRect(x, 4, 3, 1); });
  return c;
}
function benchCanvas() {
  const c = mk(20, 12), g = c.getContext("2d");
  g.fillStyle = "#92400e"; g.fillRect(0, 0, 20, 2); g.fillRect(0, 3, 20, 2);
  g.fillStyle = "#78350f"; g.fillRect(0, 7, 20, 2); g.fillStyle = "#b45309"; g.fillRect(0, 0, 20, 1);
  g.fillStyle = "#1f2937"; g.fillRect(2, 9, 2, 3); g.fillRect(16, 9, 2, 3); g.fillRect(2, 0, 1, 7); g.fillRect(17, 0, 1, 7);
  return c;
}
function iguanaCanvas() {
  const c = mk(18, 9), g = c.getContext("2d");
  g.fillStyle = "#4d7c0f"; g.fillRect(0, 6, 4, 1); g.fillRect(3, 5, 3, 2); g.fillRect(4, 8, 2, 1); g.fillRect(10, 8, 2, 1);
  g.fillStyle = "#65a30d"; g.fillRect(5, 4, 8, 4); g.fillRect(13, 3, 4, 4);
  g.fillStyle = "#a3e635"; for (let x = 5; x < 14; x += 2) g.fillRect(x, 3, 1, 1);
  g.fillStyle = "#d9f99d"; g.fillRect(6, 5, 6, 1);
  g.fillStyle = "#111"; g.fillRect(15, 4, 1, 1);
  g.fillStyle = "#facc15"; g.fillRect(14, 6, 2, 1);
  return c;
}
function sandbagsCanvas() {
  const c = mk(24, 10), g = c.getContext("2d");
  const row = (y, x0, n) => {
    for (let i = 0; i < n; i++) {
      g.fillStyle = "#78350f"; g.fillRect(x0 + i * 8, y, 8, 5);
      g.fillStyle = "#b8935a"; g.fillRect(x0 + i * 8 + 1, y + 1, 6, 3);
      g.fillStyle = "#d4b483"; g.fillRect(x0 + i * 8 + 1, y + 1, 6, 1);
    }
  };
  row(5, 0, 3); row(0, 4, 2);
  return c;
}

// Capa lejana 256x70: cerros verdes, rio Guayas y puente de la Unidad Nacional
function farCanvas() {
  const c = mk(256, 70), g = c.getContext("2d"), rnd = lcg(5);
  for (let x = 0; x < 256; x++) {
    const top = Math.round(32 + Math.sin(x / 256 * Math.PI * 6) * 5 + Math.sin(x / 256 * Math.PI * 14) * 2);
    g.fillStyle = "#3f7d3a"; g.fillRect(x, top, 1, 44 - top);
    g.fillStyle = "#5a9a4e"; g.fillRect(x, top, 1, 2);
  }
  g.fillStyle = "#2b6f9e"; g.fillRect(0, 44, 256, 26);
  g.fillStyle = "#3b86b8"; g.fillRect(0, 44, 256, 4);
  for (let i = 0; i < 70; i++) { g.fillStyle = rnd() > 0.5 ? "#5aa7d4" : "#1f5a85"; g.fillRect(Math.floor(rnd() * 254), 48 + Math.floor(rnd() * 22), 3, 1); }
  // puente atirantado
  [60, 190].forEach(px => {
    g.fillStyle = "#e2e8f0"; g.fillRect(px, 10, 4, 38);
    g.fillStyle = "#94a3b8"; g.fillRect(px + 3, 10, 1, 38);
    g.fillStyle = "#cbd5e1";
    [-48, -36, -24, -12, 14, 26, 38, 50].forEach(d => {
      for (let t = 0; t <= 1; t += 1 / 40) g.fillRect(Math.round(px + 2 + d * t), Math.round(14 + 26 * t), 1, 1);
    });
  });
  g.fillStyle = "#e2e8f0"; g.fillRect(0, 40, 256, 3);
  g.fillStyle = "#94a3b8"; g.fillRect(0, 43, 256, 1);
  return c;
}

// Capa media 320x70: casas coloridas, Cerro Santa Ana con el faro, Torre del Reloj
const PASTELS = [["#fde047", "#ca8a04"], ["#fb7185", "#be123c"], ["#2dd4bf", "#0f766e"], ["#fb923c", "#c2410c"], ["#60a5fa", "#1d4ed8"], ["#c4b5fd", "#7c3aed"], ["#86efac", "#15803d"], ["#f9a8d4", "#be185d"]];
function midCanvas() {
  const c = mk(320, 70), g = c.getContext("2d"), rnd = lcg(21);
  const house = (x, w, h) => {
    const [col, dark] = PASTELS[Math.floor(rnd() * PASTELS.length)], top = 70 - h;
    g.fillStyle = col; g.fillRect(x, top, w, h);
    g.fillStyle = dark; g.fillRect(x + w - 2, top, 2, h);
    if (rnd() > 0.45) {
      g.fillStyle = "#b4532a"; for (let i = 0; i < 4; i++) g.fillRect(x - 1 + i, top - 4 + i, w + 2 - i * 2, 1);
      g.fillRect(x - 1, top, w + 2, 1);
    } else { g.fillStyle = "#f8fafc"; g.fillRect(x, top, w, 2); g.fillStyle = dark; g.fillRect(x, top + 2, w, 1); }
    for (let wy = top + 6; wy < 62; wy += 10) for (let wx = x + 3; wx + 4 < x + w - 2; wx += 7) {
      g.fillStyle = "#f8fafc"; g.fillRect(wx - 1, wy - 1, 6, 7); g.fillStyle = "#1e293b"; g.fillRect(wx, wy, 4, 5);
    }
    g.fillStyle = "#4b2e1a"; g.fillRect(x + Math.floor(w / 2) - 2, 64, 4, 6);
  };
  const cluster = (x0, x1) => {
    let x = x0;
    while (x < x1) { const w = Math.min(x1 - x, 14 + Math.floor(rnd() * 10)); house(x, w, 26 + Math.floor(rnd() * 22)); x += w; }
  };
  cluster(0, 95); cluster(240, 256); cluster(272, 320);
  // Cerro Santa Ana: casitas apiladas + faro
  for (let x = 130; x < 215; x++) {
    const h = Math.round(8 + 32 * Math.sin((x - 130) / 85 * Math.PI));
    g.fillStyle = "#4d7c0f"; g.fillRect(x, 70 - h, 1, h);
  }
  for (let cx = 130; cx < 215; cx += 6) for (let cy = 64; cy > 26; cy -= 5) {
    const h = Math.round(8 + 32 * Math.sin((cx + 3 - 130) / 85 * Math.PI));
    if (cy - 5 < 70 - h) continue;
    const [col, dark] = PASTELS[Math.floor(rnd() * PASTELS.length)];
    g.fillStyle = col; g.fillRect(cx, cy - 4, 6, 5); g.fillStyle = dark; g.fillRect(cx, cy, 6, 1);
    g.fillStyle = "#1e293b"; g.fillRect(cx + 2, cy - 3, 2, 2);
  }
  g.fillStyle = "#f8fafc"; g.fillRect(169, 14, 6, 16);
  g.fillStyle = "#dc2626"; g.fillRect(169, 18, 6, 3); g.fillRect(169, 25, 6, 3);
  g.fillStyle = "#fde047"; g.fillRect(168, 10, 8, 4); g.fillStyle = "#dc2626"; g.fillRect(169, 7, 6, 3); g.fillRect(171, 5, 2, 2);
  // Torre del Reloj (Malecon)
  g.fillStyle = "#f5e9c8"; g.fillRect(256, 20, 16, 50);
  g.fillStyle = "#d9c79a"; g.fillRect(268, 20, 4, 50);
  g.fillStyle = "#14b8a6"; for (let i = 0; i < 8; i++) g.fillRect(256 + i, 18 - i, 16 - i * 2, 1);
  g.fillStyle = "#0f766e"; g.fillRect(263, 6, 2, 4);
  disc(g, 264, 30, 5, "#1e293b"); disc(g, 264, 30, 4, "#f8fafc");
  g.fillStyle = "#1e293b"; g.fillRect(264, 27, 1, 4); g.fillRect(264, 30, 3, 1);
  g.fillStyle = "#1e293b"; for (let wy = 42; wy < 64; wy += 9) { g.fillRect(260, wy, 3, 5); g.fillRect(266, wy, 3, 5); }
  return c;
}

// Suelo: adoquines del Malecon 2000
function groundCanvas() {
  const c = mk(64, 35), g = c.getContext("2d"), rnd = lcg(3);
  g.fillStyle = "#cfc6b0"; g.fillRect(0, 0, 64, 35);
  g.fillStyle = "#5f5a4f"; g.fillRect(0, 0, 64, 2);
  g.fillStyle = "#e8dfc8"; g.fillRect(0, 2, 64, 2);
  g.fillStyle = "#a39a85"; g.fillRect(0, 4, 64, 2);
  g.fillStyle = "#b2a88f";
  for (let y = 6, r = 0; y < 35; y += 8, r++) {
    g.fillRect(0, y + 7, 64, 1);
    for (let x = (r % 2) * 8; x < 64; x += 16) g.fillRect(x, y, 1, 8);
  }
  for (let i = 0; i < 50; i++) { g.fillStyle = rnd() > 0.5 ? "#bfb59d" : "#ddd3bb"; g.fillRect(Math.floor(rnd() * 64), 6 + Math.floor(rnd() * 29), 2, 1); }
  return c;
}
function skyCanvas() {
  const colors = ["#2d8ae0", "#4aa3ea", "#6bb8ee", "#8fcaf0", "#b4daf0", "#d8e8ee", "#f8e8c8", "#fbd9a0"];
  const c = mk(4, colors.length * 24), g = c.getContext("2d");
  colors.forEach((col, i) => { g.fillStyle = col; g.fillRect(0, i * 24, 4, 24); });
  return c;
}

function solid(w, h, draw) { const c = mk(w, h), g = c.getContext("2d"); draw(g); return c; }

function registerTextures(scene) {
  const add = (key, canvas) => { if (!scene.textures.exists(key)) scene.textures.addCanvas(key, canvas); };
  Object.keys(PALETTES).forEach(pal => Object.keys(SOLDIER_LEGS).forEach(f => add(`s_${pal}_${f}`, soldierCanvas(pal, f))));
  add("tank", tankCanvas());
  add("palm", palmCanvas());
  add("lamp", lampCanvas());
  add("bench", benchCanvas());
  add("iguana", iguanaCanvas());
  add("sandbags", sandbagsCanvas());
  add("far", farCanvas());
  add("mid", midCanvas());
  add("ground", groundCanvas());
  add("sky", skyCanvas());
  add("bullet", solid(4, 2, g => { g.fillStyle = "#f59e0b"; g.fillRect(0, 0, 4, 2); g.fillStyle = "#fffbeb"; g.fillRect(1, 0, 2, 1); }));
  add("ebullet", solid(4, 4, g => { g.fillStyle = "#7f1d1d"; g.fillRect(0, 0, 4, 4); g.fillStyle = "#ef4444"; g.fillRect(1, 1, 2, 2); }));
  add("shell", solid(6, 6, g => { g.fillStyle = "#9a3412"; g.fillRect(0, 0, 6, 6); g.fillStyle = "#fb923c"; g.fillRect(1, 1, 4, 4); g.fillStyle = "#fde047"; g.fillRect(2, 2, 2, 2); }));
  add("grenade", solid(4, 4, g => { g.fillStyle = "#1a2e05"; g.fillRect(0, 0, 4, 4); g.fillStyle = "#4d7c0f"; g.fillRect(1, 1, 2, 2); g.fillStyle = "#a3e635"; g.fillRect(1, 1, 1, 1); }));
  add("sun", solid(40, 40, g => disc(g, 20, 20, 19, "#fffbe0")));
  add("px", solid(2, 2, g => { g.fillStyle = "#fff"; g.fillRect(0, 0, 2, 2); }));
  add("flash", solid(4, 3, g => { g.fillStyle = "#fff7ae"; g.fillRect(0, 0, 4, 3); g.fillStyle = "#f97316"; g.fillRect(2, 1, 2, 1); }));

  SOLDIER_ANIMS.forEach(([name, frames, rate]) => {
    Object.keys(PALETTES).forEach(pal => {
      const key = `${pal}_${name}`;
      if (!scene.anims.exists(key)) {
        scene.anims.create({ key, frames: frames.map(f => ({ key: `s_${pal}_${f}` })), frameRate: rate, repeat: -1 });
      }
    });
  });
}
const SOLDIER_ANIMS = [["idle", ["idle"], 1], ["run", ["run1", "run2"], 8], ["jump", ["jump"], 1]];
