"use strict";
const W = 800, H = 450, GROUND = 380, LEVEL_W = 3600;
const FIRE = [0xfde047, 0xfb923c, 0xdc2626, 0x7c2d12];
const FONT = '"Courier New", monospace';

// ---------- Utilidades ----------
let audioCtx = null;
function beep(freq, dur, type = "square", vol = 0.05) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + dur);
  } catch (e) { /* sin audio disponible: el juego sigue sin sonido */ }
}

function txt(scene, x, y, str, size = 20, color = "#ffffff", originX = 0.5) {
  return scene.add.text(x, y, str, {
    fontFamily: FONT, fontStyle: "bold", fontSize: size + "px", color, stroke: "#000", strokeThickness: 4, align: "center",
  }).setOrigin(originX, 0.5).setScrollFactor(0);
}

function createBackground(scene) {
  const bg = {};
  scene.add.image(0, 0, "sky").setOrigin(0, 0).setDisplaySize(W, GROUND).setScrollFactor(0).setDepth(0);
  scene.add.image(620, 110, "sun").setScale(2).setScrollFactor(0).setDepth(1);
  bg.clouds = [[60, 70, 60], [300, 40, 80], [520, 95, 50], [700, 55, 70]].map(([x, y, w]) => {
    const c = scene.add.container(x, y, [
      scene.add.rectangle(0, 0, w, 8, 0xffffff, 0.85).setOrigin(0),
      scene.add.rectangle(10, -8, w - 24, 8, 0xffffff, 0.85).setOrigin(0),
      scene.add.rectangle(-8, 8, w + 16, 6, 0xffffff, 0.85).setOrigin(0),
    ]).setScrollFactor(0).setDepth(2);
    c.baseX = x;
    return c;
  });
  bg.mount = scene.add.tileSprite(0, GROUND - 140, W, 140, "far").setOrigin(0).setTileScale(2).setScrollFactor(0).setDepth(3);
  bg.ruins = scene.add.tileSprite(0, GROUND - 140, W, 140, "mid").setOrigin(0).setTileScale(2).setScrollFactor(0).setDepth(4);
  bg.ground = scene.add.tileSprite(0, GROUND, W, H - GROUND, "ground").setOrigin(0).setTileScale(2).setScrollFactor(0).setDepth(5);
  bg.update = () => {
    const sx = Math.round(scene.cameras.main.scrollX);
    bg.mount.tilePositionX = sx * 0.2 / 2;
    bg.ruins.tilePositionX = sx * 0.5 / 2;
    bg.ground.tilePositionX = sx / 2;
    bg.clouds.forEach(c => { c.x = (((c.baseX - sx * 0.06) % (W + 120)) + W + 120) % (W + 120) - 60; });
  };
  bg.update();
  return bg;
}

// ---------- Boot ----------
class BootScene extends Phaser.Scene {
  constructor() { super("Boot"); }
  create() { registerTextures(this); this.scene.start("Title"); }
}

// ---------- Titulo ----------
class TitleScene extends Phaser.Scene {
  constructor() { super("Title"); }
  create() {
    this.bg = createBackground(this);
    this.add.rectangle(0, 0, W, H, 0x000000, 0.45).setOrigin(0).setDepth(50);
    txt(this, W / 2, 140, "GUAYAKILL", 72, "#fde047").setDepth(51);
    txt(this, W / 2, 195, "- Inspirado en Guayaquil -", 24).setDepth(51);
    const start = txt(this, W / 2, 300, "PRESIONA ENTER PARA EMPEZAR", 24).setDepth(51);
    this.tweens.add({ targets: start, alpha: 0, duration: 500, yoyo: true, repeat: -1 });
    txt(this, W / 2, 370, "Mover: A/D o flechas   Saltar: W/Espacio", 16, "#e5e7eb").setDepth(51);
    txt(this, W / 2, 394, "Disparar: J o Z   Granada: K o X", 16, "#e5e7eb").setDepth(51);
    const go = () => { beep(600, 0.1); this.scene.start("Select"); };
    this.input.keyboard.on("keydown-ENTER", go);
    this.input.keyboard.on("keydown-SPACE", go);
  }
}

// ---------- Seleccion de personaje ----------
class SelectScene extends Phaser.Scene {
  constructor() { super("Select"); }
  create() {
    this.sel = this.registry.get("char") || 0;
    this.add.rectangle(0, 0, W, H, 0x18181b).setOrigin(0);
    txt(this, W / 2, 60, "ELIGE TU PERSONAJE", 36, "#fde047");
    this.cards = CHARACTERS.map((c, i) => {
      const x = 90 + i * 240, y = 110;
      const frame = this.add.rectangle(x, y, 200, 240, 0x27272a).setOrigin(0).setStrokeStyle(2, 0x52525b);
      const spr = this.add.sprite(x + 100, y + 20, `s_${c.pal}_idle`).setOrigin(0.5, 0).setScale(6);
      const name = txt(this, x + 100, y + 150, c.name, 24);
      txt(this, x + 100, y + 172, c.desc, 13, "#d4d4d8");
      txt(this, x + 100, y + 196, "VIDA     " + "■".repeat(c.hp), 13, "#fca5a5");
      txt(this, x + 100, y + 214, "VELOCIDAD " + "■".repeat(Math.round(c.speed / 50)), 13, "#93c5fd");
      txt(this, x + 100, y + 232, "CADENCIA " + "■".repeat(Math.round((340 - c.fireDelay) / 40)), 13, "#fde68a");
      return { frame, spr, name, pal: c.pal };
    });
    txt(this, W / 2, 400, "< >  para elegir     ENTER para confirmar", 18);
    const kb = this.input.keyboard;
    const move = d => { this.sel = (this.sel + d + CHARACTERS.length) % CHARACTERS.length; beep(400, 0.05); };
    kb.on("keydown-LEFT", () => move(-1)); kb.on("keydown-A", () => move(-1));
    kb.on("keydown-RIGHT", () => move(1)); kb.on("keydown-D", () => move(1));
    const ok = () => { beep(800, 0.2); this.registry.set("char", this.sel); this.scene.start("Intro"); };
    kb.on("keydown-ENTER", ok); kb.on("keydown-SPACE", ok);
    kb.on("keydown-ESC", () => this.scene.start("Title"));
  }
  update() {
    this.cards.forEach((c, i) => {
      const on = i === this.sel;
      c.frame.setFillStyle(on ? 0x3f3f46 : 0x27272a).setStrokeStyle(on ? 4 : 2, on ? 0xfde047 : 0x52525b);
      c.name.setColor(on ? "#fde047" : "#ffffff");
      c.spr.setTexture(`s_${c.pal}_${on && Math.floor(this.time.now / 250) % 2 ? "run2" : "idle"}`);
    });
  }
}

// ---------- Intro de mision ----------
class IntroScene extends Phaser.Scene {
  constructor() { super("Intro"); }
  create() {
    this.add.rectangle(0, 0, W, H, 0x000000).setOrigin(0);
    txt(this, W / 2, 180, "MISIÓN 1: MALECÓN 2000", 40, "#fde047");
    txt(this, W / 2, 230, "Cruza el Malecón 2000 y destruye el tanque enemigo", 20);
    txt(this, W / 2, 262, "Rescata rehenes (POW) para conseguir la Ametralladora Pesada", 16, "#a1a1aa");
    const t = txt(this, W / 2, 330, "PREPARATE...", 24);
    this.tweens.add({ targets: t, alpha: 0, duration: 400, yoyo: true, repeat: -1 });
    const go = () => this.scene.start("Game");
    this.time.delayedCall(3000, go);
    this.input.keyboard.on("keydown-ENTER", go);
  }
}

// ---------- Juego ----------
class GameScene extends Phaser.Scene {
  constructor() { super("Game"); }

  create() {
    this.ch = CHARACTERS[this.registry.get("char") || 0];
    this.lives = 3; this.score = 0; this.over = false; this.boss = null;
    this.nextShot = 0; this.flashUntil = 0; this.invUntil = 0;
    this.physics.world.setBounds(0, 0, LEVEL_W, H);
    this.cameras.main.setBounds(0, 0, LEVEL_W, H);
    this.bg = createBackground(this);

    // Suelo (colision invisible)
    this.ground = this.add.rectangle(LEVEL_W / 2, GROUND + 35, LEVEL_W, 70).setVisible(false);
    this.physics.add.existing(this.ground, true);

    // Decoracion
    const rnd = lcg(11), types = ["palm", "lamp", "bench", "iguana", "palm", "sandbags", "lamp"];
    for (let x = 250; x < LEVEL_W - 300; x += 140 + Math.floor(rnd() * 160)) {
      this.add.image(x, GROUND + 4, types[Math.floor(rnd() * types.length)]).setOrigin(0, 1).setScale(2).setDepth(6);
    }

    this.bullets = this.physics.add.group({ allowGravity: false });
    this.ebullets = this.physics.add.group({ allowGravity: false });
    this.grenades = this.physics.add.group();
    this.enemies = this.physics.add.group();
    this.pows = [];

    this.spawns = [500, 750, 900, 1150, 1300, 1500, 1700, 1850, 2100, 2250, 2450, 2650, 2800, 2950]
      .map((x, i) => ({ x, type: i % 4 === 3 ? "runner" : "rebel" }));
    [1000, 1950].forEach(x => this.makePow(x));

    // Jugador
    this.player = this.physics.add.sprite(60, GROUND - 40, `s_${this.ch.pal}_idle`).setScale(2).setDepth(20);
    this.player.body.setSize(8, 19).setOffset(2, 1);
    this.face = 1; this.hp = this.ch.hp; this.grenadeCount = this.ch.grenades; this.hmg = false;
    this.flash = this.add.image(0, 0, "flash").setScale(2).setDepth(21).setVisible(false);

    this.physics.add.collider(this.player, this.ground);
    this.physics.add.collider(this.enemies, this.ground);
    // Phaser no garantiza el orden de los argumentos en grupo-vs-objeto: member() busca cual es del grupo
    this.physics.add.collider(this.grenades, this.ground, (a, b) => this.explode(this.member(this.grenades, a, b)));
    this.physics.add.overlap(this.grenades, this.enemies, (a, b) => this.explode(this.member(this.grenades, a, b)));
    this.physics.add.overlap(this.bullets, this.enemies, (a, b) => {
      this.member(this.bullets, a, b).destroy();
      this.damageEnemy(this.member(this.enemies, a, b), 1);
    });
    this.physics.add.overlap(this.ebullets, this.player, (a, b) => { this.member(this.ebullets, a, b).destroy(); this.hurtPlayer(); });
    this.physics.add.overlap(this.enemies, this.player, () => this.hurtPlayer());

    const kb = this.input.keyboard;
    this.k = kb.addKeys({ left: "LEFT", right: "RIGHT", a: "A", d: "D", up: "UP", w: "W", space: "SPACE", j: "J", z: "Z", k: "K", x: "X" });

    // HUD
    this.hudG = this.add.graphics().setScrollFactor(0).setDepth(100);
    this.hudName = txt(this, 16, 24, this.ch.name, 20, "#fff", 0).setDepth(100);
    this.hudLives = txt(this, 16, 72, "", 16, "#fff", 0).setDepth(100);
    this.hudGren = txt(this, 16, 94, "", 16, "#fff", 0).setDepth(100);
    this.hudHmg = txt(this, 16, 116, "AMETRALLADORA PESADA", 14, "#fde047", 0).setDepth(100).setVisible(false);
    this.hudScore = txt(this, W - 16, 24, "", 20, "#fff", 1).setDepth(100);
    this.hudGo = txt(this, W - 40, 80, "GO  >>>", 32, "#fff", 1).setDepth(100).setVisible(false);
    this.hudBoss = txt(this, W / 2, 394, "TANQUE JEFE", 14).setDepth(100).setVisible(false);
    this.hudWin = txt(this, W / 2, 200, "MISION COMPLETA!", 40, "#fde047").setDepth(100).setVisible(false);
  }

  makePow(x) {
    const s = this.add.image(x, GROUND - 40, "s_pow_idle").setOrigin(0.5, 0).setScale(2).setFlipX(true).setDepth(8);
    const rope = this.add.rectangle(x, GROUND - 14, 20, 5, 0xa16207).setDepth(9);
    const label = this.add.text(x, GROUND - 52, "POW", { fontFamily: FONT, fontStyle: "bold", fontSize: "12px", color: "#fff", stroke: "#000", strokeThickness: 3 }).setOrigin(0.5).setDepth(9);
    this.pows.push({ s, rope, label });
  }

  member(group, a, b) { return group.contains(a) ? a : b; }

  // ----- efectos -----
  boom(x, y, n = 12, tint) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, d = 20 + Math.random() * 90;
      const p = this.add.image(x, y, "px").setTint(tint || Phaser.Utils.Array.GetRandom(FIRE)).setDepth(30).setScale(Math.random() > 0.5 ? 2 : 1);
      this.tweens.add({
        targets: p, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d + 30, alpha: 0,
        duration: 300 + Math.random() * 400, onComplete: () => p.destroy(),
      });
    }
  }
  shake(ms = 150, amt = 0.01) { this.cameras.main.shake(ms, amt); }

  // ----- daño -----
  damageEnemy(e, d) {
    if (!e.active) return;
    e.hp -= d;
    if (e.hp <= 0) {
      this.score += e.kind === "runner" ? 150 : 100;
      this.boom(e.x, e.y, 10, 0xdc2626);
      beep(150, 0.12, "sawtooth");
      e.destroy();
    }
  }

  damageBoss(d) {
    const b = this.boss;
    if (!b || b.dead || this.time.now < b.introUntil) return;
    b.hp -= d;
    b.setTintFill(0xffffff);
    this.time.delayedCall(80, () => { if (b.active && !b.dead) b.clearTint(); });
    if (b.hp <= 0) this.killBoss();
  }

  killBoss() {
    const b = this.boss;
    b.dead = true; b.hp = 0; b.setVelocityX(0); b.setTint(0x444444);
    this.score += 3000;
    for (let i = 0; i < 8; i++) this.time.delayedCall(i * 150, () => this.boom(b.x + Math.random() * 220, b.y + Math.random() * 120, 20));
    this.shake(1000, 0.02); beep(60, 1, "sawtooth", 0.12);
    this.ebullets.clear(true, true);
    this.hudWin.setVisible(true);
    this.time.delayedCall(2200, () => this.finish(true));
  }

  hurtPlayer() {
    if (this.over || this.time.now < this.invUntil || (this.boss && this.boss.dead)) return;
    this.hp--;
    this.invUntil = this.time.now + 1500;
    this.boom(this.player.x, this.player.y, 10, 0xef4444);
    beep(100, 0.25, "sawtooth", 0.08); this.shake(200, 0.01);
    if (this.hp <= 0) {
      this.lives--;
      if (this.lives <= 0) { this.finish(false); return; }
      this.hp = this.ch.hp;
      this.player.setPosition(this.cameras.main.scrollX + 60, GROUND - 60).setVelocity(0, 0);
      this.invUntil = this.time.now + 2000;
    }
  }

  finish(win) {
    if (this.over) return;
    this.over = true;
    this.scene.start("End", { win, score: this.score });
  }

  explode(g) {
    if (!g.active) return;
    const x = g.x, y = g.y;
    g.destroy();
    this.boom(x, y, 24); this.shake(200, 0.01); beep(80, 0.3, "sawtooth", 0.08);
    const area = new Phaser.Geom.Rectangle(x - 60, y - 60, 120, 120);
    this.enemies.getChildren().slice().forEach(e => {
      if (Phaser.Geom.Intersects.RectangleToRectangle(area, e.getBounds())) this.damageEnemy(e, 3);
    });
    if (this.boss && !this.boss.dead && Phaser.Geom.Intersects.RectangleToRectangle(area, this.boss.getBounds())) this.damageBoss(8);
  }

  // ----- jefe -----
  spawnBoss() {
    const startX = LEVEL_W - 330;
    const b = this.physics.add.sprite(startX, GROUND - 120, "tank").setOrigin(0, 0).setScale(2).setDepth(10);
    b.body.setAllowGravity(false).setImmovable(true).setSize(106, 60).setOffset(27, 0);
    b.hp = 60; b.max = 60; b.startX = startX; b.dir = -1; b.dead = false;
    b.introUntil = this.time.now + 1500; b.nextShot = this.time.now + 3500;
    this.boss = b;
    this.physics.add.overlap(this.bullets, b, (x, y) => { this.member(this.bullets, x, y).destroy(); this.damageBoss(1); });
    this.physics.add.overlap(this.grenades, b, (x, y) => this.explode(this.member(this.grenades, x, y)));
    this.physics.add.overlap(this.player, b, () => { if (this.time.now > b.introUntil) this.hurtPlayer(); });
    this.shake(500, 0.01); beep(90, 0.6, "sawtooth", 0.1);
  }

  updateBoss(now) {
    const b = this.boss;
    if (b.dead || now < b.introUntil) return;
    if (b.x < b.startX - 120) b.dir = 1;
    if (b.x > b.startX) b.dir = -1;
    b.setVelocityX(b.dir * 35);
    if (now >= b.nextShot) {
      b.nextShot = now + 1400;
      const bx = b.x + 8, by = b.y + 32;
      const dx = this.player.x - bx, dy = this.player.y - by, l = Math.hypot(dx, dy) || 1;
      this.shoot(this.ebullets, "shell", bx, by, dx / l * 280, dy / l * 280);
      if (b.hp < b.max / 2) this.shoot(this.ebullets, "shell", bx, by, dx / l * 280, dy / l * 280 - 90);
      beep(120, 0.2, "sawtooth", 0.08);
    }
  }

  shoot(group, key, x, y, vx, vy) {
    const s = group.create(x, y, key).setScale(2).setDepth(15);
    s.body.setAllowGravity(false);
    s.setVelocity(vx, vy);
    return s;
  }

  // ----- bucle -----
  update(time) {
    if (this.over) return;
    const cam = this.cameras.main, p = this.player, k = this.k, ch = this.ch;
    const maxCam = LEVEL_W - W;

    // Movimiento
    const dir = (k.right.isDown || k.d.isDown ? 1 : 0) - (k.left.isDown || k.a.isDown ? 1 : 0);
    p.setVelocityX(dir * ch.speed);
    if (dir) { this.face = dir; p.setFlipX(dir < 0); }
    const onGround = p.body.blocked.down || p.body.touching.down;
    const jumpPressed = [k.up, k.w, k.space].some(key => Phaser.Input.Keyboard.JustDown(key));
    if (jumpPressed && onGround) { p.setVelocityY(-480); beep(300, 0.1, "triangle"); }
    p.anims.play(`${ch.pal}_${!onGround ? "jump" : dir ? "run" : "idle"}`, true);
    p.x = Phaser.Math.Clamp(p.x, cam.scrollX + 14, cam.scrollX + W - 14);
    p.setVisible(!(time < this.invUntil && Math.floor(time / 50) % 2 === 0));

    // Camara: solo avanza; se bloquea durante el jefe
    if (!this.boss) {
      const target = Math.min(maxCam, p.x - W * 0.4);
      if (target > cam.scrollX) cam.setScroll(Math.round(target), 0);
    }
    this.bg.update();

    // Disparo
    if ((k.j.isDown || k.z.isDown) && time >= this.nextShot) {
      this.nextShot = time + (this.hmg ? ch.fireDelay * 0.45 : ch.fireDelay);
      const b = this.shoot(this.bullets, "bullet", p.x + this.face * 22, p.y + 2, this.face * 650, this.hmg ? (Math.random() - 0.5) * 30 : 0);
      b.setFlipX(this.face < 0);
      this.flashUntil = time + 50;
      beep(this.hmg ? 700 : 520, 0.04);
    }
    this.flash.setVisible(time < this.flashUntil).setPosition(p.x + this.face * 26, p.y + 2).setFlipX(this.face < 0);

    // Granada
    if ((Phaser.Input.Keyboard.JustDown(k.k) || Phaser.Input.Keyboard.JustDown(k.x)) && this.grenadeCount > 0) {
      this.grenadeCount--;
      const g = this.grenades.create(p.x, p.y - 6, "grenade").setScale(2).setDepth(15);
      g.body.setGravityY(-400);
      g.setVelocity(this.face * 320 + p.body.velocity.x * 0.3, -380);
      beep(200, 0.1, "sawtooth");
    }

    // Spawns
    while (this.spawns.length && cam.scrollX + W + 40 > this.spawns[0].x) this.spawnEnemy(this.spawns.shift());
    if (!this.boss && cam.scrollX >= maxCam - 5 && this.spawns.length === 0) this.spawnBoss();

    // Enemigos
    this.enemies.getChildren().forEach(e => this.updateEnemy(e, time));

    // Jefe
    if (this.boss) this.updateBoss(time);

    // Prisioneros
    this.pows.forEach(pw => {
      if (pw.freed) return;
      if (Phaser.Geom.Intersects.RectangleToRectangle(p.getBounds(), pw.s.getBounds())) {
        pw.freed = true;
        this.score += 500; this.hmg = true; this.grenadeCount += 5;
        pw.rope.destroy(); pw.label.setText("H").setColor("#fde047").setFontSize(22);
        pw.s.setTexture("s_pow_jump");
        this.tweens.add({ targets: [pw.s, pw.label], y: "-=40", alpha: 0, duration: 1200, onComplete: () => { pw.s.destroy(); pw.label.destroy(); } });
        beep(900, 0.3, "triangle");
      }
    });

    // Limpieza de proyectiles fuera de camara
    [this.bullets, this.ebullets, this.grenades].forEach(grp => grp.getChildren().slice().forEach(o => {
      if (o.x < cam.scrollX - 40 || o.x > cam.scrollX + W + 40 || o.y < -20 || o.y > H) o.destroy();
    }));

    this.drawHud(time);
  }

  spawnEnemy(s) {
    const x = this.cameras.main.scrollX + W + 40;
    const e = this.enemies.create(x, GROUND - 40, `s_${s.type}_idle`).setScale(2).setDepth(12);
    e.body.setSize(8, 19).setOffset(2, 1);
    e.kind = s.type; e.pal = s.type; e.hp = s.type === "runner" ? 1 : 2;
    e.nextShot = this.time.now + 1000 + Math.random() * 1000;
  }

  updateEnemy(e, time) {
    const p = this.player, cam = this.cameras.main;
    const dx = p.x - e.x, dist = Math.abs(dx), sign = Math.sign(dx) || 1;
    let vx;
    if (e.kind === "runner") vx = sign * 170;
    else {
      vx = dist > 260 ? sign * 60 : 0;
      if (time >= e.nextShot && dist < 520 && e.x < cam.scrollX + W && e.x > cam.scrollX) {
        e.nextShot = time + 1600 + Math.random() * 1000;
        this.shoot(this.ebullets, "ebullet", e.x, e.y + 2, sign * 240, 0);
        beep(260, 0.05);
      }
    }
    e.setVelocityX(vx).setFlipX(dx < 0);
    e.anims.play(`${e.pal}_${vx ? "run" : "idle"}`, true);
  }

  drawHud(time) {
    const g = this.hudG;
    g.clear();
    for (let i = 0; i < this.ch.hp; i++) { g.fillStyle(i < this.hp ? 0xef4444 : 0x3f3f46); g.fillRect(16 + i * 22, 38, 18, 12); }
    this.hudLives.setText("VIDAS x" + this.lives);
    this.hudGren.setText("BOMBAS " + this.grenadeCount);
    this.hudHmg.setVisible(this.hmg);
    this.hudScore.setText("SCORE " + String(this.score).padStart(6, "0"));
    this.hudGo.setVisible(!this.boss && this.enemies.countActive() === 0 && Math.floor(time / 500) % 2 === 0);
    const b = this.boss;
    this.hudBoss.setVisible(!!b && !b.dead);
    if (b && !b.dead) {
      g.fillStyle(0x000000); g.fillRect(W / 2 - 152, 400, 304, 20);
      g.fillStyle(0xdc2626); g.fillRect(W / 2 - 150, 402, 300 * Math.max(0, b.hp) / b.max, 16);
    }
  }
}

// ---------- Fin ----------
class EndScene extends Phaser.Scene {
  constructor() { super("End"); }
  create(data) {
    createBackground(this);
    this.add.rectangle(0, 0, W, H, 0x000000, 0.7).setOrigin(0).setDepth(50);
    txt(this, W / 2, 180, data.win ? "MISION CUMPLIDA" : "GAME OVER", 56, data.win ? "#fde047" : "#ef4444").setDepth(51);
    txt(this, W / 2, 240, "PUNTAJE: " + data.score, 26).setDepth(51);
    const t = txt(this, W / 2, 320, "ENTER para volver a elegir personaje", 20).setDepth(51);
    this.tweens.add({ targets: t, alpha: 0, duration: 500, yoyo: true, repeat: -1 });
    this.input.keyboard.on("keydown-ENTER", () => { beep(600, 0.1); this.scene.start("Select"); });
  }
}
