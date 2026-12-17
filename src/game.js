(function () {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const W = canvas.width;
  const H = canvas.height;

  // UI Elements
  const mainMenu = document.getElementById('main-menu');
  const howModal = document.getElementById('how-modal');
  const gameOverModal = document.getElementById('gameover-modal');
  const hud = document.getElementById('hud');
  const hudTime = document.getElementById('hud-time');
  const hudHp = document.getElementById('hud-hp');
  const hudSpeed = document.getElementById('hud-speed');
  const hudBuff = document.getElementById('hud-buff');
  const hudToast = document.getElementById('hud-toast');
  const charCardsEl = document.getElementById('character-cards');
  const skinSelectorEl = document.getElementById('skin-selector');
  const bestTimeEl = document.getElementById('best-time-display');
  const goTimeEl = document.getElementById('go-time');
  const goUnlocksEl = document.getElementById('go-unlocks');
  const bossBanner = document.getElementById('boss-banner');
  const bossNameEl = document.getElementById('boss-name');
  const minigameModal = document.getElementById('minigame-modal');
  const mgTitleEl = document.getElementById('mg-title');
  const mgTimerFill = document.getElementById('mg-timer-fill');
  const mgKeysEl = document.getElementById('mg-keys');
  const mgErrorsEl = document.getElementById('mg-errors');
  const gutsMinigameModal = document.getElementById('guts-minigame-modal');
  const gutsMgTimerFill = document.getElementById('guts-mg-timer-fill');
  const gutsMgBoxesEl = document.getElementById('guts-mg-boxes');

  const CHAR_META = {
    circle: {
      name: 'YUVARLAK',
      unlockText: 'Başlangıç karakteri',
      buffDesc: 'Buff: 4sn Görünmezlik | Sağ Tık: +1 Can',
      enName: 'CIRCLE',
      enUnlockText: 'Starting character',
      enBuffDesc: 'Buff: 4s Invisibility | Right Click: +1 HP',
    },
    square: {
      name: 'KARE',
      unlockText: '5. dakikada (05:00) açılır',
      buffDesc: 'Buff: Kare Alan | Pasif: 10sn Cam Can',
      enName: 'SQUARE',
      enUnlockText: 'Unlocks at 5:00',
      enBuffDesc: 'Buff: Square Area | Passive: 10s Glass HP',
    },
    triangle: {
      name: 'ÜÇGEN',
      unlockText: '3. dakikada (03:00) açılır',
      buffDesc: 'Buff: 4sn Yavaşlatma | Pasif: %10 Iska',
      enName: 'TRIANGLE',
      enUnlockText: 'Unlocks at 3:00',
      enBuffDesc: 'Buff: 4s Slowdown | Passive: 10% Dodge',
    },
  };

  const SKIN_META = {
    default: 'STANDART',
    green_camo: 'YEŞİL CAMO',
    gray_camo: 'GRİ CAMO',
    legendary: 'LEGENDARY',
    en: {
      default: 'STANDARD',
      green_camo: 'GREEN CAMO',
      gray_camo: 'GRAY CAMO',
      legendary: 'LEGENDARY',
    },
  };

  let save = window.GameStorage.load();

  // Game State
  let state = 'menu'; // 'menu' | 'playing' | 'gameover'
  let animId = null;
  let lastTimestamp = 0;

  let runTime = 0;
  let speedMultiplier = 1.0;
  let nextSpeedTick = 8; // 0-60s: every 8s -> 1.2x
  let speedPhase = 1; // 1: 0-60s, 2: 60-120s, 3: 120s+

  const keys = {};
  let player = null;
  let enemies = [];
  let bullets = [];
  let pickups = [];
  let particles = [];
  let squareShield = null;

  let enemySpawnTimer = 0;
  let buffSpawnTimer = 14;
  let skinSpawnTimer = 28;
  let musicSpawnTimer = 30;
  let toastTimeout = null;

  // Boss, Minigame & Shockwave state
  let boss = null;
  let nextBossMinute = 1;
  let postBossSurgeTimer = 0;
  let screenShake = 0;
  let shockwave = null;
  let minigame = null;
  let shootingStars = [];
  let ambientCockroaches = [];
  let ambientEventTimer = 20;
  let keyboardEnabled = false;
  let mouseTarget = { x: W / 2, y: H - 140, active: false };

  // Guts & Griffith event state & chroma-keyed media
  let gutsEvent = null;
  let nextGutsCheckTime = 40; // 20s before each minute (40s, 100s, 160s...)
  let gutsZone = null;
  let robotVacuum = null;
  let robotExplosion = null;

  let griffithEvent = null;
  let griffithInitChecked = false;
  let postBossGriffithTimer = -1;
  let griffithTransformActive = false;

  function makeChromaCanvas(img, mode) {
    const oc = document.createElement('canvas');
    oc.width = img.naturalWidth || img.width;
    oc.height = img.naturalHeight || img.height;
    const octx = oc.getContext('2d');
    octx.drawImage(img, 0, 0);
    try {
      const idata = octx.getImageData(0, 0, oc.width, oc.height);
      const d = idata.data;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        if (mode === 'white' && r > 235 && g > 235 && b > 235) {
          d[i + 3] = 0;
        } else if (mode === 'green' && g > 140 && g > r * 1.35 && g > b * 1.35) {
          d[i + 3] = 0;
        }
      }
      octx.putImageData(idata, 0, 0);
    } catch {
      // Fallback if file:// origin taints canvas
    }
    return oc;
  }

  let gutsSpriteCanvas = null;
  let swordFallCanvas = null;
  let swordGroundCanvas = null;
  let dortkolStandCanvas = null;
  let dortkolFallCanvas = null;
  let cyclopsStandCanvas = null;
  let cyclopsSitCanvas = null;
  let cyclopsLaserCanvas = null;
  let robotVacuumCanvas = null;
  let razeCanvas = null;
  let ahriStandCanvas = null;
  let ahriNoTopCanvas = null;
  let ahriTopCanvas = null;

  const gutsImg = new Image();
  gutsImg.onload = () => { gutsSpriteCanvas = makeChromaCanvas(gutsImg, 'white'); };
  gutsImg.src = 'assets/guts.png';

  const swordFallImg = new Image();
  swordFallImg.onload = () => { swordFallCanvas = makeChromaCanvas(swordFallImg, 'white'); };
  swordFallImg.src = 'assets/dragonslayer_fall.png';

  const swordGroundImg = new Image();
  swordGroundImg.onload = () => { swordGroundCanvas = makeChromaCanvas(swordGroundImg, 'white'); };
  swordGroundImg.src = 'assets/dragonslayer_ground.png';

  const dortkolStandImg = new Image();
  dortkolStandImg.onload = () => { dortkolStandCanvas = makeChromaCanvas(dortkolStandImg, 'white'); };
  dortkolStandImg.src = 'assets/dortkol_stand.png';

  const dortkolFallImg = new Image();
  dortkolFallImg.onload = () => { dortkolFallCanvas = makeChromaCanvas(dortkolFallImg, 'white'); };
  dortkolFallImg.src = 'assets/dortkol_fall.png';

  const cyclopsStandImg = new Image();
  cyclopsStandImg.onload = () => { cyclopsStandCanvas = makeChromaCanvas(cyclopsStandImg, 'white'); };
  cyclopsStandImg.src = 'assets/cyclops_stand.png';

  const cyclopsSitImg = new Image();
  cyclopsSitImg.onload = () => { cyclopsSitCanvas = makeChromaCanvas(cyclopsSitImg, 'white'); };
  cyclopsSitImg.src = 'assets/cyclops_sit.png';

  const cyclopsLaserImg = new Image();
  cyclopsLaserImg.onload = () => { cyclopsLaserCanvas = makeChromaCanvas(cyclopsLaserImg, 'white'); };
  cyclopsLaserImg.src = 'assets/lazer_cyclops.png';

  const robotVacuumImg = new Image();
  robotVacuumImg.onload = () => { robotVacuumCanvas = makeChromaCanvas(robotVacuumImg, 'white'); };
  robotVacuumImg.src = 'assets/robotsupurge_new.png';

  const razeImg = new Image();
  razeImg.onload = () => { razeCanvas = makeChromaCanvas(razeImg, 'white'); };
  razeImg.src = 'assets/raze.png';

  const ahriStandImg = new Image();
  ahriStandImg.onload = () => { ahriStandCanvas = makeChromaCanvas(ahriStandImg, 'white'); };
  ahriStandImg.src = 'assets/ahri_stand.png';

  const ahriNoTopImg = new Image();
  ahriNoTopImg.onload = () => { ahriNoTopCanvas = makeChromaCanvas(ahriNoTopImg, 'white'); };
  ahriNoTopImg.src = 'assets/ahri_no_top.png';

  const ahriTopImg = new Image();
  ahriTopImg.onload = () => { ahriTopCanvas = makeChromaCanvas(ahriTopImg, 'white'); };
  ahriTopImg.src = 'assets/ahri_top.png';

  let griffithHumanCanvas = null;
  let griffithNecklaceCanvas = null;
  let griffithTransformCanvas = null;

  const griffithHumanImg = new Image();
  griffithHumanImg.onload = () => { griffithHumanCanvas = makeChromaCanvas(griffithHumanImg, 'white'); };
  griffithHumanImg.src = 'assets/griffith_human.png';

  const griffithNecklaceImg = new Image();
  griffithNecklaceImg.onload = () => { griffithNecklaceCanvas = makeChromaCanvas(griffithNecklaceImg, 'white'); };
  griffithNecklaceImg.src = 'assets/griffith_necklace.png';

  const griffithTransformImg = new Image();
  griffithTransformImg.onload = () => { griffithTransformCanvas = makeChromaCanvas(griffithTransformImg, 'white'); };
  griffithTransformImg.src = 'assets/griffith_transform.png';

  const BOSS_NAMES = ['HYRULE TITAN', 'TRIFORCE PRISM', 'DARK GEOMANCER', 'GANON CONSTRUCT', 'VOID SOVEREIGN'];

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function showToast(msg) {
    hudToast.textContent = msg;
    hudToast.classList.remove('hidden');
    if (typeof gsap !== 'undefined') {
      gsap.fromTo(hudToast, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.2 });
    }
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      hudToast.classList.add('hidden');
    }, 2600);
  }

  // Menu Rendering
  function renderMenu() {
    bestTimeEl.textContent = `${save.language === 'en' ? 'BEST TIME' : 'EN İYİ SÜRE'}: ${formatTime(save.bestTime)}`;

    charCardsEl.innerHTML = '';
    ['circle', 'square', 'triangle'].forEach((id) => {
      const unlocked = save.unlockedChars[id];
      const meta = CHAR_META[id];
      const card = document.createElement('div');
      card.className = `char-card ${save.selectedChar === id ? 'selected' : ''} ${unlocked ? '' : 'locked'}`;

      const preview = document.createElement('canvas');
      preview.width = 48;
      preview.height = 48;
      const pctx = preview.getContext('2d');
      pctx.imageSmoothingEnabled = false;
      window.PixelArt.drawPlayer(pctx, 24, 24, id, save.selectedSkin[id], { time: 0 });

      const metaName = save.language === 'en' ? meta.enName : meta.name;
      const metaUnlock = save.language === 'en' ? meta.enUnlockText : meta.unlockText;
      const metaDesc = save.language === 'en' ? meta.enBuffDesc : meta.buffDesc;
      const nameEl = document.createElement('div');
      nameEl.className = 'char-name';
      nameEl.textContent = unlocked ? metaName : `🔒 ${metaName}`;

      const descEl = document.createElement('div');
      descEl.className = 'char-desc';
      descEl.textContent = unlocked ? metaDesc : metaUnlock;

      card.appendChild(preview);
      card.appendChild(nameEl);
      card.appendChild(descEl);

      if (unlocked) {
        card.addEventListener('click', () => {
          window.GameAudio.play('click');
          save.selectedChar = id;
          window.GameStorage.save(save);
          renderMenu();
        });
      }
      charCardsEl.appendChild(card);
    });

    skinSelectorEl.innerHTML = '';
    const charSkins = save.unlockedSkins[save.selectedChar];
    ['default', 'green_camo', 'gray_camo', 'legendary'].forEach((skinId) => {
      const unlocked = charSkins[skinId];
      const btn = document.createElement('button');
      btn.className = `skin-btn ${save.selectedSkin[save.selectedChar] === skinId ? 'selected' : ''} ${unlocked ? '' : 'locked'}`;
      const skinName = save.language === 'en' ? SKIN_META.en[skinId] : SKIN_META[skinId];
      btn.textContent = unlocked ? skinName : `🔒 ${skinName}`;
      if (unlocked) {
        btn.addEventListener('click', () => {
          window.GameAudio.play('click');
          save.selectedSkin[save.selectedChar] = skinId;
          window.GameStorage.save(save);
          renderMenu();
        });
      }
      skinSelectorEl.appendChild(btn);
    });
  }

  function startGame() {
    window.GameAudio.play('click');
    window.GameAudio.stopVacuum();
    state = 'playing';
    runTime = 0;
    speedMultiplier = 1.0;
    speedPhase = 1;
    nextSpeedTick = 8;

    player = {
      x: W / 2,
      y: H - 140,
      speed: 260,
      radius: 4,
      hp: 2,
      glassHp: save.selectedChar === 'square' ? 1 : 0,
      glassTimer: 10,
      healUsed: false,
      invulnTimer: 0,
      shape: save.selectedChar,
      skin: save.selectedSkin[save.selectedChar],
      hasBuff: false,
      buffActiveTimer: 0, // For circle (invis) & triangle (slow)
    };

    enemies = [];
    bullets = [];
    pickups = [];
    particles = [];
    squareShield = null;

    enemySpawnTimer = 0.6;
    buffSpawnTimer = 14 + Math.random() * 10;
    skinSpawnTimer = 26 + Math.random() * 20;
    musicSpawnTimer = 28 + Math.random() * 20;

    boss = null;
    nextBossMinute = 1;
    postBossSurgeTimer = 0;
    gutsEvent = null;
    nextGutsCheckTime = 40;
    gutsZone = null;
    robotVacuum = null;
    robotExplosion = null;
    griffithEvent = null;
    griffithInitChecked = false;
    postBossGriffithTimer = -1;
    griffithTransformActive = false;
    gutsMinigameModal.classList.add('hidden');
    screenShake = 0;
    shockwave = null;
    minigame = null;
    bossBanner.classList.add('hidden');
    minigameModal.classList.add('hidden');

    window.GameAudio.playMusic('track_1');

    mainMenu.classList.add('hidden');
    gameOverModal.classList.add('hidden');
    hud.classList.remove('hidden');

    // Spawn initial enemies
    spawnEnemy();
    spawnEnemy();

    lastTimestamp = performance.now();
    cancelAnimationFrame(animId);
    animId = requestAnimationFrame(loop);
  }

  function activateBuff() {
    if (state !== 'playing' || !player.hasBuff) return;
    player.hasBuff = false;
    window.GameAudio.play('buff');

    if (player.shape === 'circle') {
      player.buffActiveTimer = 4.0;
      showToast(save.language === 'en' ? 'INVISIBILITY ACTIVE! (4s)' : 'GÖRÜNMEZLİK AKTİF! (4 SN)');
    } else if (player.shape === 'triangle') {
      player.buffActiveTimer = 4.0;
      showToast(save.language === 'en' ? 'TIME SLOW ACTIVE! (4s)' : 'ZAMAN YAVAŞLATMA AKTİF! (4 SN)');
    } else if (player.shape === 'square') {
      squareShield = {
        phase: 'expand', // 'expand' -> 'hold' -> 'retract'
        radius: 16,
        maxRadius: 110,
        timer: 0,
      };
      showToast(save.language === 'en' ? 'SQUARE AREA ACTIVE!' : 'KARE ALAN AKTİF!');
    }
  }

  function spawnEnemy() {
    const types = ['classic_tri', 'pink_tri', 'purple_circle', 'gray_square'];
    const type = types[Math.floor(Math.random() * types.length)];
    const margin = 40;
    let x = margin + Math.random() * (W - margin * 2);
    let y = 60 + Math.random() * (H - 100);
    // Avoid spawning directly on top of the player
    for (let attempt = 0; attempt < 5; attempt++) {
      if (Math.hypot(x - player.x, y - player.y) > 160) break;
      x = margin + Math.random() * (W - margin * 2);
      y = 60 + Math.random() * (H - 100);
    }

    let fireInterval = 2.4;
    if (type === 'pink_tri') fireInterval = 4.2; // Lower fire rate for homing
    if (type === 'purple_circle') fireInterval = 3.2;
    if (type === 'gray_square') fireInterval = 3.0;

    enemies.push({
      type,
      x,
      y,
      vx: (Math.random() < 0.5 ? -1 : 1) * (40 + Math.random() * 40),
      vy: (Math.random() < 0.5 ? -1 : 1) * (20 + Math.random() * 25),
      fireTimer: 0.6 + Math.random() * fireInterval,
      fireInterval,
      life: 14 + Math.random() * 8,
    });
  }

  function fireBossBullet(type, bx, by) {
    const slowFactor = player.shape === 'triangle' && player.buffActiveTimer > 0 ? 0.35 : 1.0;
    const baseSpd = 235 * speedMultiplier * slowFactor;
    // Right (0), down (PI/2) and left (PI): covers the whole map below the boss
    const angle = Math.random() * Math.PI;

    if (type === 'classic_tri') {
      bullets.push({
        x: bx, y: by,
        vx: Math.cos(angle) * baseSpd,
        vy: Math.abs(Math.sin(angle) * baseSpd),
        radius: 4, color: '#ff3b5c', shape: 'circle', kind: 'normal',
      });
    } else if (type === 'pink_tri') {
      bullets.push({
        x: bx, y: by,
        vx: Math.cos(angle) * (baseSpd * 0.85),
        vy: Math.abs(Math.sin(angle) * (baseSpd * 0.85)),
        radius: 6, color: '#ff66b2', shape: 'circle', kind: 'homing', homingTime: 2.2,
      });
    } else if (type === 'purple_circle') {
      for (let i = 0; i < 9; i++) {
        const fanAngle = ((i + Math.random()) * Math.PI) / 9;
        bullets.push({
          x: bx, y: by,
          vx: Math.cos(fanAngle) * (baseSpd * 0.85),
          vy: Math.abs(Math.sin(fanAngle) * (baseSpd * 0.85)),
          radius: 4, color: '#b86bff', shape: 'circle', kind: 'normal',
        });
      }
    } else if (type === 'gray_square') {
      const spd = baseSpd * 1.1;
      bullets.push({
        x: bx, y: by,
        vx: Math.cos(angle) * spd,
        vy: Math.abs(Math.sin(angle) * spd),
        dirX: Math.cos(angle),
        dirY: Math.abs(Math.sin(angle)),
        speed: spd,
        radius: 7, color: '#ff3b5c', shape: 'square', kind: 'boomerang', age: 0, returning: false, fullMap: true,
      });
    }
  }

  function fireEnemyBullet(e) {
    const slowFactor = player.shape === 'triangle' && player.buffActiveTimer > 0 ? 0.35 : 1.0;
    const baseSpd = 150 * speedMultiplier * slowFactor;

    if (e.type === 'classic_tri') {
      const angle = Math.atan2(player.y - e.y, player.x - e.x);
      bullets.push({
        x: e.x,
        y: e.y,
        vx: Math.cos(angle) * baseSpd,
        vy: Math.sin(angle) * baseSpd,
        radius: 4,
        color: '#ff3b5c',
        shape: 'circle',
        kind: 'normal',
      });
    } else if (e.type === 'pink_tri') {
      const angle = Math.atan2(player.y - e.y, player.x - e.x);
      bullets.push({
        x: e.x,
        y: e.y,
        vx: Math.cos(angle) * (baseSpd * 0.85),
        vy: Math.sin(angle) * (baseSpd * 0.85),
        radius: 6,
        color: '#ff66b2',
        shape: 'circle',
        kind: 'homing',
        homingTime: 2.6,
      });
    } else if (e.type === 'purple_circle') {
      const count = 10;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count;
        bullets.push({
          x: e.x,
          y: e.y,
          vx: Math.cos(angle) * (baseSpd * 0.8),
          vy: Math.sin(angle) * (baseSpd * 0.8),
          radius: 4,
          color: '#b86bff',
          shape: 'circle',
          kind: 'normal',
        });
      }
    } else if (e.type === 'gray_square') {
      const angle = Math.atan2(player.y - e.y, player.x - e.x);
      const spd = baseSpd * 1.15;
      bullets.push({
        x: e.x,
        y: e.y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        dirX: Math.cos(angle),
        dirY: Math.sin(angle),
        speed: spd,
        radius: 7,
        color: '#ff3b5c',
        shape: 'square',
        kind: 'boomerang',
        age: 0,
        returning: false,
      });
    }
  }

  function spawnParticles(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 40 + Math.random() * 90;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: 0.35 + Math.random() * 0.25,
        color,
      });
    }
  }

  function updateDifficulty(dt) {
    runTime += dt;

    // Unlock characters: Triangle at 3 min (180s), Square at 5 min (300s)
    if (runTime >= 180 && !save.unlockedChars.triangle) {
      save.unlockedChars.triangle = true;
      window.GameStorage.save(save);
      window.GameAudio.play('unlock');
      showToast(save.language === 'en' ? 'NEW CHARACTER UNLOCKED: TRIANGLE!' : 'YENİ KARAKTER AÇILDI: ÜÇGEN!');
    }
    if (runTime >= 300 && !save.unlockedChars.square) {
      save.unlockedChars.square = true;
      window.GameStorage.save(save);
      window.GameAudio.play('unlock');
      showToast(save.language === 'en' ? 'NEW CHARACTER UNLOCKED: SQUARE!' : 'YENİ KARAKTER AÇILDI: KARE!');
    }

    // Bullet speed scaling:
    // 0-60s: every 8s -> 1.2x
    // 60-120s: every 5s -> 1.5x
    // 120s+: every 7s -> 2.0x
    if (runTime >= 120 && speedPhase < 3) {
      speedPhase = 3;
      nextSpeedTick = runTime + 7;
    } else if (runTime >= 60 && speedPhase < 2) {
      speedPhase = 2;
      nextSpeedTick = runTime + 5;
    }

    if (runTime >= nextSpeedTick) {
      if (speedPhase === 1) {
        speedMultiplier = Math.min(1.5, speedMultiplier * 1.02);
        nextSpeedTick += 8;
      } else if (speedPhase === 2) {
        speedMultiplier = Math.min(1.6, speedMultiplier * 1.03);
        nextSpeedTick += 5;
      } else {
        speedMultiplier = Math.min(1.75, speedMultiplier * 1.04);
        nextSpeedTick += 7;
      }
    }
  }

  function spawnGutsEvent() {
    const dirs = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
    const combo = [];
    for (let i = 0; i < 4; i++) {
      combo.push(dirs[Math.floor(Math.random() * dirs.length)]);
    }
    const characterMeta = [
      { id: 'dortkol', name: 'Dört Kol' },
      { id: 'cyclops', name: 'Cyclops' },
      { id: 'raze', name: 'Raze' },
      { id: 'ahri', name: 'Ahri' },
      { id: 'guts', name: 'Guts' },
    ];
    const selectedCharacters = save.eventCharacters || characterMeta.map((c) => c.id);
    const characters = characterMeta.filter((c) =>
      selectedCharacters.includes(c.id) &&
      (c.id !== 'guts' || save.berserkEvents !== false)
    );
    if (characters.length === 0) return;
    const character = characters[Math.floor(Math.random() * characters.length)];
    gutsEvent = {
      phase: 'enter', // 'enter' -> 'name' (lines + "Guts") -> 'minigame'
      character: character.id,
      name: character.name,
      x: W / 2,
      targetX: W / 2,
      y: H / 2,
      facingLeft: false,
      introTimer: 1.4,
      lineProgress: 0,
      combo,
      index: 0,
      wrongFlash: false,
      timeLeft: 9.0,
      maxTime: 9.0,
    };
  }

  function spawnGriffithEvent(comboLen) {
    if (save.berserkEvents === false) return;
    const dirs = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
    const combo = [];
    for (let i = 0; i < comboLen; i++) {
      combo.push(dirs[Math.floor(Math.random() * dirs.length)]);
    }
    griffithEvent = {
      phase: 'intro', // 'intro' (human + "Griffith") -> 'minigame' -> 'necklace' -> 'transform'
      timer: 1.8,
      combo,
      index: 0,
      wrongFlash: false,
      timeLeft: 4.5,
      maxTime: 4.5,
    };
  }

  function renderComboMinigameUI(ev, titleText) {
    if (!ev) return;
    const titleEl = gutsMinigameModal.querySelector('h2');
    if (titleEl) titleEl.textContent = titleText;
    gutsMgBoxesEl.innerHTML = '';
    ev.combo.forEach((_, idx) => {
      const box = document.createElement('div');
      box.className = 'guts-box';
      if (ev.wrongFlash) {
        box.classList.add('wrong');
        box.textContent = 'X';
      } else if (idx < ev.index) {
        box.classList.add('correct');
        box.textContent = '✓';
      } else {
        box.textContent = '?';
      }
      gutsMgBoxesEl.appendChild(box);
    });
  }

  function renderGutsMinigameUI() {
    if (!gutsEvent) return;
    renderComboMinigameUI(gutsEvent, save.language === 'en' ? `${gutsEvent.name.toUpperCase()} COMBO!` : `${gutsEvent.name.toUpperCase()} KOMBİNASYONU!`);
  }

  function spawnBoss(minute) {
    // The boss's arrival removes the transformed Griffith and his effects
    griffithTransformActive = false;
    if (gutsEvent && gutsEvent.phase === 'ahri_active') gutsEvent = null;
    robotVacuum = null;
    window.GameAudio.stopVacuum();
    window.GameAudio.play('boss');
    screenShake = 2.5;
    enemies = []; // No normal enemies while boss is active
    const name = BOSS_NAMES[(minute - 1) % BOSS_NAMES.length];
    bossNameEl.textContent = `${name} (${save.language === 'en' ? 'MIN' : 'DK'} ${minute})`;
    bossBanner.classList.remove('hidden');

    boss = {
      minute,
      name,
      x: W / 2,
      y: H / 2,
      targetY: 145,
      vx: (Math.random() < 0.5 ? -1 : 1) * 180,
      phase: 'intro', // 'intro' (center + 2 red ribbons + shake) -> 'countdown' -> 'fighting' -> 'leaving'
      introTimer: 2.2,
      countdownTimer: 3.0,
      surviveTimer: minute === 1 ? 15 : 20,
      fireTimer: 0.22,
      dirTimer: 1.5,
      broken: false,
      ribbonProgress: 0,
    };
  }

  function startMinigame(minute) {
    const length = minute === 1 ? 7 : minute === 2 ? 10 : 15;
    const maxTime = minute === 1 ? 8.5 : minute === 2 ? 6.5 : 5.8;
    const maxErrors = minute === 1 ? 3 : minute === 2 ? 2 : 1;
    const pool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

    const sequence = [];
    for (let i = 0; i < length; i++) {
      sequence.push(pool[Math.floor(Math.random() * pool.length)]);
    }

    minigame = {
      sequence,
      index: 0,
      errors: 0,
      maxErrors,
      timeLeft: maxTime,
      maxTime,
    };

    mgTitleEl.textContent = `${save.language === 'en' ? 'BOSS SEAL CODE!' : 'BOSS MÜHÜR KODU!'} (${save.language === 'en' ? 'MIN' : 'DK'} ${minute})`;
    renderMinigameUI();
    minigameModal.classList.remove('hidden');
  }

  function renderMinigameUI() {
    if (!minigame) return;
    mgKeysEl.innerHTML = '';
    minigame.sequence.forEach((ch, idx) => {
      const box = document.createElement('div');
      box.className = 'mg-key';
      if (idx < minigame.index) box.classList.add('done');
      else if (idx === minigame.index) box.classList.add('current');
      box.textContent = ch;
      mgKeysEl.appendChild(box);
    });
    mgErrorsEl.textContent = `${save.language === 'en' ? 'ERRORS' : 'HATALAR'}: ${minigame.errors} / ${minigame.maxErrors}`;
  }

  function triggerShockwave() {
    if (shockwave) return;
    window.GameAudio.play('boss');
    screenShake = 1.2;
    shockwave = {
      x: boss ? boss.x : player.x,
      y: boss ? boss.y : player.y,
      radius: 10,
      maxRadius: Math.hypot(W, H),
    };
    minigame = null;
    minigameModal.classList.add('hidden');
    bossBanner.classList.add('hidden');
  }

  function updateRobotVacuum(dt) {
    if (!robotVacuum || boss) return;

    if (runTime >= nextBossMinute * 60 - 3) {
      const x = robotVacuum.x;
      const y = robotVacuum.y;
      startImpactFrame(x, y);
      screenShake = 1.8;
      window.GameAudio.play('boss');
      spawnParticles(x, y, '#ffb52e', 48);
      for (let i = bullets.length - 1; i >= 0; i--) {
        if (Math.hypot(bullets[i].x - x, bullets[i].y - y) < 520) bullets.splice(i, 1);
      }
      for (let i = enemies.length - 1; i >= 0; i--) {
        if (Math.hypot(enemies[i].x - x, enemies[i].y - y) < 520) enemies.splice(i, 1);
      }
      robotExplosion = { x, y, radius: 20, life: 0.65 };
      window.GameAudio.stopVacuum();
      robotVacuum = null;
      return;
    }

    let target = null;
    let nearestDistance = Infinity;
    for (const enemy of enemies) {
      const distance = Math.hypot(enemy.x - robotVacuum.x, enemy.y - robotVacuum.y);
      if (distance < 260 && distance < nearestDistance) {
        nearestDistance = distance;
        target = enemy;
      }
    }
    for (const bullet of bullets) {
      const distance = Math.hypot(bullet.x - robotVacuum.x, bullet.y - robotVacuum.y);
      if (distance < 260 && distance < nearestDistance) {
        nearestDistance = distance;
        target = bullet;
      }
    }

    if (target) {
      const dx = target.x - robotVacuum.x;
      const dy = target.y - robotVacuum.y;
      const distance = Math.hypot(dx, dy);
      if (distance > 18) {
        const step = Math.min(distance, 620 * dt);
        robotVacuum.x += (dx / distance) * step;
        robotVacuum.y += (dy / distance) * step;
      } else {
        const enemyIndex = enemies.indexOf(target);
        if (enemyIndex >= 0) enemies.splice(enemyIndex, 1);
        const bulletIndex = bullets.indexOf(target);
        if (bulletIndex >= 0) bullets.splice(bulletIndex, 1);
      }
    } else {
      const dx = player.x - robotVacuum.x;
      const dy = player.y - robotVacuum.y;
      const distance = Math.hypot(dx, dy);
      if (distance > 70) {
        const step = Math.min(distance - 70, 420 * dt);
        robotVacuum.x += (dx / distance) * step;
        robotVacuum.y += (dy / distance) * step;
      }
    }

    robotVacuum.x = Math.max(24, Math.min(W - 24, robotVacuum.x));
    robotVacuum.y = Math.max(54, Math.min(H - 24, robotVacuum.y));
  }

  function update(dt) {
    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt);
    if (robotExplosion) {
      robotExplosion.radius += 900 * dt;
      robotExplosion.life -= dt;
      if (robotExplosion.life <= 0) robotExplosion = null;
    }

    // Dragonslayer falling / grounded red zone
    if (gutsZone) {
      if (gutsZone.state === 'grounded') {
        const isDortkol = gutsZone.character === 'dortkol';
        ctx.strokeStyle = isDortkol ? '#5a2d1e' : '#ff3b5c';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(gutsZone.x, gutsZone.y, gutsZone.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = isDortkol ? 'rgba(90, 45, 30, 0.38)' : 'rgba(255, 59, 92, 0.20)';
        ctx.beginPath();
        ctx.arc(gutsZone.x, gutsZone.y, gutsZone.radius, 0, Math.PI * 2);
        ctx.fill();
        if (!isDortkol && swordGroundCanvas) {
          ctx.drawImage(swordGroundCanvas, gutsZone.x - 95, gutsZone.y - 125, 190, 190);
        }
      } else if (gutsZone.character === 'dortkol' && dortkolFallCanvas) {
        ctx.drawImage(dortkolFallCanvas, gutsZone.x - 115, gutsZone.y - 145, 230, 230);
      } else if (swordFallCanvas) {
        ctx.drawImage(swordFallCanvas, gutsZone.x - 95, gutsZone.y - 125, 190, 190);
      }
    }

    // Random character encounter (Guts / Dört Kol / Cyclops)
    drawEncounterCharacter(ctx, gutsEvent, runTime);

    // Griffith transformed permanently at top of map
    if (griffithTransformActive && griffithTransformCanvas) {
      ctx.drawImage(griffithTransformCanvas, W / 2 - 260, 48, 520, 440);
    }

    // Griffith event phases
    if (griffithEvent) {
      if (griffithEvent.phase === 'intro' || griffithEvent.phase === 'minigame') {
        if (griffithHumanCanvas) {
          ctx.drawImage(griffithHumanCanvas, W / 2 - 190, H / 2 - 160, 380, 320);
        }
        ctx.fillStyle = '#ffffff';
        ctx.font = '32px "Press Start 2P"';
        ctx.textAlign = 'center';
        ctx.fillText('Griffith', W / 2, H / 2 + 190);
      } else if (griffithEvent.phase === 'necklace' && griffithNecklaceCanvas) {
        ctx.drawImage(griffithNecklaceCanvas, W / 2 - 220, H / 2 - 220, 440, 440);
      } else if (griffithEvent.phase === 'transform' && griffithTransformCanvas) {
        ctx.drawImage(griffithTransformCanvas, W / 2 - 260, H / 2 - 220, 520, 440);
      }
    }

    // Shockwave explosion on loss
    if (shockwave) {
      shockwave.radius += 1900 * dt;
      bullets = [];
      enemies = [];
      if (shockwave.radius >= shockwave.maxRadius) {
        shockwave = null;
        endGame();
      }
      return;
    }

    // Boss intro / countdown sequence before minigame
    if (boss && (boss.phase === 'intro' || boss.phase === 'countdown')) {
      if (boss.phase === 'intro') {
        boss.introTimer -= dt;
        boss.ribbonProgress = Math.min(1, boss.ribbonProgress + dt * 1.4);
        // Sway left and right at screen center as character intro
        boss.x = W / 2 + Math.sin(boss.introTimer * 8) * 55;
        boss.y = H / 2;
        if (boss.introTimer <= 0) {
          boss.x = W / 2;
          boss.phase = 'countdown';
        }
      } else if (boss.phase === 'countdown') {
        boss.countdownTimer -= dt;
        const countNum = Math.ceil(boss.countdownTimer);
        bossNameEl.textContent = `${boss.name} - ${Math.max(1, countNum)}...`;
        if (boss.countdownTimer <= 0) {
          boss.phase = 'fighting';
          boss.y = boss.targetY;
          bossBanner.classList.add('hidden');
          startMinigame(boss.minute);
        }
      }
      return;
    }

    // Minigame pause-like overlay while boss is active
    if (minigame) {
      minigame.timeLeft -= dt;
      mgTimerFill.style.width = `${Math.max(0, (minigame.timeLeft / minigame.maxTime) * 100)}%`;
      if (minigame.timeLeft <= 0) {
        triggerShockwave();
      }
      return;
    }

    // Every 20s, 30% chance to trigger either a glowing pink-red shooting star or a pixel cockroach
    ambientEventTimer -= dt;
    if (ambientEventTimer <= 0) {
      ambientEventTimer = 20;
      if (Math.random() < 0.30) {
        if (Math.random() < 0.5) {
          window.GameAudio.play('star');
          shootingStars.push({
            x: W + 20,
            y: 40 + Math.random() * 260,
            vx: -520 - Math.random() * 180,
            vy: 180 + Math.random() * 110,
            radius: 22,
            life: 2.2,
          });
        } else {
          window.GameAudio.play('roach');
          const fromLeft = Math.random() < 0.5;
          ambientCockroaches.push({
            x: fromLeft ? -40 : W + 40,
            y: 120 + Math.random() * (H - 200),
            vx: (fromLeft ? 1 : -1) * (160 + Math.random() * 80),
            vy: (Math.random() - 0.5) * 40,
            radius: 26,
            life: 14,
          });
        }
      }
    }

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const s = shootingStars[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      screenShake = Math.max(screenShake, 0.35);
      // Erase bullets touched by shooting star
      for (let j = bullets.length - 1; j >= 0; j--) {
        if (Math.hypot(bullets[j].x - s.x, bullets[j].y - s.y) < s.radius + bullets[j].radius + 6) {
          bullets.splice(j, 1);
        }
      }
      if (Math.random() < 0.85) {
        particles.push({
          x: s.x,
          y: s.y,
          vx: (Math.random() - 0.5) * 40,
          vy: (Math.random() - 0.5) * 40,
          life: 0.4,
          color: Math.random() < 0.5 ? '#ff3b5c' : '#ff66b2',
        });
      }
      if (s.life <= 0 || s.x < -60 || s.y > H + 60) shootingStars.splice(i, 1);
    }

    for (let i = ambientCockroaches.length - 1; i >= 0; i--) {
      const c = ambientCockroaches[i];
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.life -= dt;
      // Erase bullets touched by cockroach
      for (let j = bullets.length - 1; j >= 0; j--) {
        if (Math.hypot(bullets[j].x - c.x, bullets[j].y - c.y) < c.radius + bullets[j].radius + 4) {
          bullets.splice(j, 1);
        }
      }
      if (c.life <= 0 || c.x < -60 || c.x > W + 60) ambientCockroaches.splice(i, 1);
    }

    updateDifficulty(dt);

    // Trigger Griffith at 10s (25% chance, 5-key combo) or 10s after boss dies (5% chance, 4-key combo)
    if (save.berserkEvents !== false && !griffithTransformActive && !griffithEvent && !gutsEvent && !boss) {
      if (!griffithInitChecked && runTime >= 10) {
        griffithInitChecked = true;
        if (save.griffithAlwaysTrigger || Math.random() < 0.25) {
          spawnGriffithEvent(5);
        }
      }
      if (postBossGriffithTimer > 0) {
        postBossGriffithTimer -= dt;
        if (postBossGriffithTimer <= 0) {
          postBossGriffithTimer = -1;
          if (save.griffithAlwaysTrigger || Math.random() < 0.05) {
            spawnGriffithEvent(4);
          }
        }
      }
    }

    // Update Griffith event
    if (griffithEvent) {
      if (griffithEvent.phase === 'intro') {
        griffithEvent.timer -= dt;
        if (griffithEvent.timer <= 0) {
          griffithEvent.phase = 'minigame';
          renderComboMinigameUI(griffithEvent, save.language === 'en' ? 'GRIFFITH COMBO!' : 'GRIFFITH KOMBİNASYONU!');
          gutsMinigameModal.classList.remove('hidden');
        }
        return;
      } else if (griffithEvent.phase === 'minigame') {
        griffithEvent.timeLeft -= dt;
        gutsMgTimerFill.style.width = `${Math.max(0, (griffithEvent.timeLeft / griffithEvent.maxTime) * 100)}%`;
        if (griffithEvent.timeLeft <= 0) {
          gutsMinigameModal.classList.add('hidden');
          griffithEvent.phase = 'necklace';
          griffithEvent.timer = 1.6;
          window.GameAudio.play('boss');
          screenShake = 1.0;
        }
        return;
      } else if (griffithEvent.phase === 'necklace') {
        griffithEvent.timer -= dt;
        if (griffithEvent.timer <= 0) {
          griffithEvent.phase = 'transform';
          startImpactFrame(W / 2, H / 2);
          griffithEvent.timer = 1.6;
          window.GameAudio.play('boss');
          screenShake = 1.2;
        }
        return;
      } else if (griffithEvent.phase === 'transform') {
        griffithEvent.timer -= dt;
        if (griffithEvent.timer <= 0) {
          griffithEvent = null;
          griffithTransformActive = true;
          player.invulnTimer = Math.max(player.invulnTimer, 2.0);
          showToast(save.language === 'en' ? 'GRIFFITH TRANSFORMED! (2X SPEED & FIRE)' : 'GRIFFITH DÖNÜŞTÜ! (2X HIZ & ATIŞ)');
        }
        return;
      }
    }

    // Trigger character event 20s before each minute (100% before 1st minute, 50% afterward)
    if (!gutsEvent && !boss && runTime >= nextGutsCheckTime) {
      const chance = nextGutsCheckTime < 60 ? 1.0 : 0.5;
      nextGutsCheckTime += 60;
      if (Math.random() < chance) {
        spawnGutsEvent();
      }
    }

    // Update Guts event
    if (gutsEvent) {
      if (gutsEvent.phase === 'enter') {
        gutsEvent.x += (gutsEvent.targetX - gutsEvent.x) * Math.min(1, dt * 4.5);
        gutsEvent.introTimer -= dt;
        if (gutsEvent.introTimer <= 0) {
          gutsEvent.phase = 'name';
          gutsEvent.introTimer = 1.4;
        }
        return;
      } else if (gutsEvent.phase === 'name') {
        gutsEvent.lineProgress = Math.min(1, gutsEvent.lineProgress + dt * 1.4);
        gutsEvent.introTimer -= dt;
        if (gutsEvent.introTimer <= 0) {
          gutsEvent.phase = 'minigame';
          renderGutsMinigameUI();
          gutsMinigameModal.classList.remove('hidden');
        }
        return;
      } else if (gutsEvent.phase === 'minigame') {
        gutsEvent.timeLeft -= dt;
        gutsMgTimerFill.style.width = `${Math.max(0, (gutsEvent.timeLeft / gutsEvent.maxTime) * 100)}%`;
        if (gutsEvent.timeLeft <= 0) {
          gutsMinigameModal.classList.add('hidden');
          gutsEvent = null;
          player.invulnTimer = Math.max(player.invulnTimer, 2.0);
        }
        return;
      } else if (gutsEvent.phase === 'cyclops_transition') {
        gutsEvent.transitionTimer -= dt;
        if (gutsEvent.transitionTimer <= 0) {
          gutsEvent.phase = 'cyclops_sit';
          gutsEvent.sitTimer = 1.0;
        }
      } else if (gutsEvent.phase === 'cyclops_sit') {
        gutsEvent.sitTimer -= dt;
        if (gutsEvent.sitTimer <= 0) {
          gutsEvent.phase = 'cyclops_laser';
          gutsEvent.laserTimer = 2.2;
          startImpactFrame(W * 0.55, gutsEvent.sitY - 40);
          screenShake = 1.2;
          window.GameAudio.play('boss');
        }
      } else if (gutsEvent.phase === 'cyclops_laser') {
        const laserY = gutsEvent.sitY - 40;
        for (let i = bullets.length - 1; i >= 0; i--) {
          if (bullets[i].x >= 285 && Math.abs(bullets[i].y - laserY) < 186) {
            bullets.splice(i, 1);
          }
        }
        for (let i = enemies.length - 1; i >= 0; i--) {
          if (enemies[i].x >= 285 && Math.abs(enemies[i].y - laserY) < 186) {
            enemies.splice(i, 1);
          }
        }
        gutsEvent.laserTimer -= dt;
        if (gutsEvent.laserTimer <= 0) {
          gutsEvent = null;
          player.invulnTimer = Math.max(player.invulnTimer, 2.0);
        }
      } else if (gutsEvent.phase === 'ahri_active') {
        if (gutsEvent.orbPhase === 'launch') {
          const dx = player.x - gutsEvent.ahriX;
          const dy = player.y - gutsEvent.ahriY;
          const dirLength = Math.max(1, Math.hypot(dx, dy));
          gutsEvent.dirX = dx / dirLength;
          gutsEvent.dirY = dy / dirLength;
          const forwardX = Math.abs(gutsEvent.dirX) < 0.0001 ? Infinity
            : gutsEvent.dirX > 0 ? (W - 50 - gutsEvent.ahriX) / gutsEvent.dirX
              : (54 - gutsEvent.ahriX) / gutsEvent.dirX;
          const forwardY = gutsEvent.dirY > 0 ? (H - 50 - gutsEvent.ahriY) / gutsEvent.dirY : gutsEvent.dirY < 0 ? (54 - gutsEvent.ahriY) / gutsEvent.dirY : Infinity;
          gutsEvent.orbOutDistance = Math.max(120, Math.min(forwardX, forwardY));
          gutsEvent.orbDist = 0;
          gutsEvent.orbPhase = 'out';
        }
        const orbSpeed = 950;
        if (gutsEvent.orbPhase === 'out') {
          gutsEvent.orbDist = Math.min(gutsEvent.orbOutDistance, gutsEvent.orbDist + orbSpeed * dt);
          if (gutsEvent.orbDist >= gutsEvent.orbOutDistance) gutsEvent.orbPhase = 'back';
        } else {
          gutsEvent.orbDist = Math.max(0, gutsEvent.orbDist - orbSpeed * dt);
          if (gutsEvent.orbDist <= 0) {
            gutsEvent.orbPhase = 'launch';
          }
        }
        gutsEvent.orbX = gutsEvent.ahriX + gutsEvent.dirX * gutsEvent.orbDist;
        gutsEvent.orbY = gutsEvent.ahriY + gutsEvent.dirY * gutsEvent.orbDist;
        for (let i = bullets.length - 1; i >= 0; i--) {
          if (Math.hypot(bullets[i].x - gutsEvent.orbX, bullets[i].y - gutsEvent.orbY) < 78) {
            bullets.splice(i, 1);
          }
        }
      }
    }

    // Update Dragonslayer falling / grounded zone
    if (gutsZone) {
      if (gutsZone.state === 'falling') {
        gutsZone.y += 1400 * dt;
        if (gutsZone.y >= gutsZone.targetY) {
          gutsZone.y = gutsZone.targetY;
          startImpactFrame(gutsZone.x, gutsZone.y);
          screenShake = 1.1; // Vibration effect on impact
          window.GameAudio.play('boss');
          spawnParticles(gutsZone.x, gutsZone.y + 40, '#ff3b5c', 28);
          if (gutsZone.character === 'dortkol') {
            for (let i = bullets.length - 1; i >= 0; i--) {
              if (Math.hypot(bullets[i].x - gutsZone.x, bullets[i].y - gutsZone.y) <= gutsZone.radius) bullets.splice(i, 1);
            }
            for (let i = enemies.length - 1; i >= 0; i--) {
              if (Math.hypot(enemies[i].x - gutsZone.x, enemies[i].y - gutsZone.y) <= gutsZone.radius) enemies.splice(i, 1);
            }
            gutsZone = null;
          } else {
            gutsZone.state = 'grounded';
          }
        }
      }
      if (gutsZone && gutsZone.state === 'grounded' && boss) {
        // Sword disappears 1 second after boss arrives
        gutsZone.bossDespawnTimer -= dt;
        if (gutsZone.bossDespawnTimer <= 0) {
          gutsZone = null;
        }
      }
    }

    updateRobotVacuum(dt);

    // Trigger Boss every minute
    if (!boss && runTime >= nextBossMinute * 60) {
      spawnBoss(nextBossMinute);
      nextBossMinute += 1;
      return;
    }

    // Player movement: Mouse primary + optional Keyboard (if enabled in Settings)
    let dx = 0;
    let dy = 0;
    if (keyboardEnabled) {
      if (keys['KeyW'] || keys['ArrowUp']) dy -= 1;
      if (keys['KeyS'] || keys['ArrowDown']) dy += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) dx -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) dx += 1;
    }

    if (dx !== 0 || dy !== 0) {
      const inv = 1 / Math.SQRT2;
      dx *= inv;
      dy *= inv;
      player.x += dx * player.speed * dt;
      player.y += dy * player.speed * dt;
    } else if (mouseTarget.active) {
      // 1:1 instant mouse tracking with zero lag
      player.x = mouseTarget.x;
      player.y = mouseTarget.y;
    }

    player.x = Math.max(16, Math.min(W - 16, player.x));
    player.y = Math.max(54, Math.min(H - 16, player.y));

    if (player.invulnTimer > 0) player.invulnTimer -= dt;
    if (player.buffActiveTimer > 0) player.buffActiveTimer -= dt;

    // Square passive: regenerate 1 glass HP every 10 seconds (2 normal HP never regenerate)
    if (player.shape === 'square' && player.glassHp < 1) {
      player.glassTimer -= dt;
      if (player.glassTimer <= 0) {
        player.glassHp = 1;
        player.glassTimer = 10;
        window.GameAudio.play('pickup');
        showToast(save.language === 'en' ? 'GLASS HP RESTORED!' : 'CAM CAN YENİLENDİ!');
      }
    }

    // Square shield update
    if (squareShield) {
      if (squareShield.phase === 'expand') {
        squareShield.radius += 280 * dt;
        if (squareShield.radius >= squareShield.maxRadius) {
          squareShield.radius = squareShield.maxRadius;
          squareShield.phase = 'hold';
          squareShield.timer = 1.0; // 1 second hold
        }
      } else if (squareShield.phase === 'hold') {
        squareShield.timer -= dt;
        if (squareShield.timer <= 0) {
          squareShield.phase = 'retract';
        }
      } else if (squareShield.phase === 'retract') {
        squareShield.radius -= 280 * dt;
        if (squareShield.radius <= 0) {
          squareShield = null;
        }
      }
    }

    // Update Boss
    if (boss) {
      if (boss.phase === 'entering') {
        boss.y += (boss.targetY - boss.y) * Math.min(1, dt * 4);
        if (Math.abs(boss.targetY - boss.y) < 3) {
          boss.y = boss.targetY;
          boss.phase = 'fighting';
          bossBanner.classList.add('hidden');
        }
      } else if (boss.phase === 'fighting') {
        boss.x += boss.vx * dt;
        if (boss.x < 140) {
          boss.x = 140;
          boss.vx = Math.abs(boss.vx);
        } else if (boss.x > W - 140) {
          boss.x = W - 140;
          boss.vx = -Math.abs(boss.vx);
        }
        boss.dirTimer -= dt;
        if (boss.dirTimer <= 0) {
          boss.vx = (Math.random() < 0.5 ? -1 : 1) * (130 + Math.random() * 110);
          boss.dirTimer = 1.2 + Math.random() * 1.8;
        }

        boss.fireTimer -= dt;
        if (boss.fireTimer <= 0) {
          // Boss fires left, right and down; every shot also triggers a purple fan
          const r = Math.random();
          const bType = r < 0.06 ? 'pink_tri' : r < 0.53 ? 'classic_tri' : 'gray_square';
          fireBossBullet(bType, boss.x, boss.y + 40);
          fireBossBullet('purple_circle', boss.x, boss.y + 40);
          boss.fireTimer = 0.11;
        }

        boss.surviveTimer -= dt;
        if (boss.surviveTimer <= 0) {
          boss.broken = true;
          boss.phase = 'leaving';
          screenShake = 0.8;
          window.GameAudio.play('unlock');
          spawnParticles(boss.x - 60, boss.y, '#d4af37', 24);
          spawnParticles(boss.x + 60, boss.y, '#d4af37', 24);
          spawnParticles(boss.x, boss.y + 40, '#9b4dff', 20);
          showToast(save.language === 'en' ? 'BOSS DEFEATED!' : 'BOSS PARÇALANDI!');
        }
      } else if (boss.phase === 'leaving') {
        boss.y -= 260 * dt;
        if (boss.y < -150) {
          boss = null;
          postBossSurgeTimer = 2.5; // 2.5s rapid enemy surge after boss
          postBossGriffithTimer = 10.0; // Check Griffith 10s after boss dies
          enemySpawnTimer = 0.05;
        }
      }
    }

    if (postBossSurgeTimer > 0) {
      postBossSurgeTimer = Math.max(0, postBossSurgeTimer - dt);
    }

    // Spawn enemies (1.5x higher overall count and faster growth rate)
    const maxEnemies = Math.min(70, Math.round((12 + Math.floor(runTime / 12)) * 1.5));
    const spawnDelay = postBossSurgeTimer > 0 ? 0.12 : Math.max(0.18, (1.1 - runTime * 0.004) / 1.5);
    enemySpawnTimer -= dt;
    if (!boss && enemySpawnTimer <= 0 && enemies.length < maxEnemies) {
      spawnEnemy();
      enemySpawnTimer = spawnDelay;
    }

    // Spawn rare buff
    buffSpawnTimer -= dt;
    if (buffSpawnTimer <= 0) {
      if (Math.random() < 0.45) {
        pickups.push({
          kind: 'buff',
          x: 60 + Math.random() * (W - 120),
          y: 120 + Math.random() * (H - 180),
          life: 10,
        });
      }
      buffSpawnTimer = 14 + Math.random() * 12;
    }

    // Spawn rare skin (lower probability, moves like a projectile across screen)
    skinSpawnTimer -= dt;
    if (skinSpawnTimer <= 0) {
      if (Math.random() < 0.14) {
        const roll = Math.random();
        const skinId = roll < 0.15 ? 'legendary' : roll < 0.58 ? 'green_camo' : 'gray_camo';
        const fromLeft = Math.random() < 0.5;
        pickups.push({
          kind: 'skin',
          skinId,
          x: fromLeft ? -20 : W + 20,
          y: 120 + Math.random() * (H - 220),
          vx: (fromLeft ? 1 : -1) * 185,
          vy: (Math.random() - 0.5) * 40,
          life: 16,
        });
      }
      skinSpawnTimer = 28 + Math.random() * 22;
    }

    // Spawn rare music drop (unlocks one of the remaining 3 tracks)
    musicSpawnTimer -= dt;
    if (musicSpawnTimer <= 0) {
      const lockedTracks = window.GameAudio.getLockedTracks();
      if (lockedTracks.length > 0 && Math.random() < 0.22) {
        const trackId = lockedTracks[Math.floor(Math.random() * lockedTracks.length)];
        pickups.push({
          kind: 'music',
          trackId,
          x: 60 + Math.random() * (W - 120),
          y: 120 + Math.random() * (H - 180),
          vx: 0,
          vy: 0,
          life: 12,
        });
      }
      musicSpawnTimer = 28 + Math.random() * 20;
    }

    // Update enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      if (e.x < 32 || e.x > W - 32) e.vx *= -1;
      if (e.y < 60 || e.y > H - 32) e.vy *= -1;

      e.fireTimer -= dt * (griffithTransformActive ? 2 : 1);
      if (e.fireTimer <= 0) {
        fireEnemyBullet(e);
        e.fireTimer = e.fireInterval;
      }

      e.life -= dt;
      if (e.life <= 0) enemies.splice(i, 1);
    }

    // Update pickups
    for (let i = pickups.length - 1; i >= 0; i--) {
      const p = pickups[i];
      p.life -= dt;
      if (p.vx) p.x += p.vx * dt;
      if (p.vy) p.y += p.vy * dt;
      if (p.kind === 'skin' && (p.x < -50 || p.x > W + 50)) {
        pickups.splice(i, 1);
        continue;
      }
      const dist = Math.hypot(player.x - p.x, player.y - p.y);
      if (dist < 22) {
        if (p.kind === 'buff') {
          player.hasBuff = true;
          window.GameAudio.play('pickup');
          showToast(save.language === 'en' ? 'BUFF PICKED UP! [1] OR [LEFT CLICK]' : 'BUFF ALINDI! [1] VEYA [SOL TIK]');
        } else if (p.kind === 'skin') {
          save.unlockedSkins[player.shape][p.skinId] = true;
          window.GameStorage.save(save);
          window.GameAudio.play('skin');
          showToast(save.language === 'en' ? `SKIN UNLOCKED: ${SKIN_META.en[p.skinId]}!` : `SKİN AÇILDI: ${SKIN_META[p.skinId]}!`);
        } else if (p.kind === 'music') {
          window.GameAudio.play('pickup');
          window.GameAudio.unlockAndQueueTrack(p.trackId);
          window.GameAudio.playMusic(p.trackId);
          showToast(`${save.language === 'en' ? 'MUSIC UNLOCKED' : 'MÜZİK AÇILDI'}: ${window.GameAudio.getTrackName(p.trackId)}`);
        }
        spawnParticles(p.x, p.y, '#eaff00', 10);
        pickups.splice(i, 1);
        continue;
      }
      if (p.life <= 0) pickups.splice(i, 1);
    }

    // Update bullets
    const slowFactor = (player.shape === 'triangle' && player.buffActiveTimer > 0 ? 0.35 : 1.0) * (griffithTransformActive ? 2.0 : 1.0);
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];

      if (b.kind === 'homing' && b.homingTime > 0) {
        b.homingTime -= dt;
        const desired = Math.atan2(player.y - b.y, player.x - b.x);
        const cur = Math.atan2(b.vy, b.vx);
        const spd = Math.hypot(b.vx, b.vy);
        let diff = desired - cur;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const newAngle = cur + Math.max(-2.0 * dt, Math.min(2.0 * dt, diff));
        b.vx = Math.cos(newAngle) * spd;
        b.vy = Math.sin(newAngle) * spd;
      } else if (b.kind === 'boomerang') {
        b.age += dt;
        // Boss boomerangs turn at the map edge, enemy boomerangs after 2.1s
        const shouldReturn = b.fullMap
          ? b.x <= 0 || b.x >= W || b.y >= H
          : b.age >= 2.1;
        if (!b.returning && shouldReturn) {
          b.returning = true;
          b.vx = -b.dirX * b.speed;
          b.vy = -b.dirY * b.speed;
        }
      }

      b.x += b.vx * slowFactor * dt;
      b.y += b.vy * slowFactor * dt;

      // Square shield destroys bullets
      if (squareShield) {
        if (
          Math.abs(b.x - player.x) <= squareShield.radius + b.radius &&
          Math.abs(b.y - player.y) <= squareShield.radius + b.radius
        ) {
          spawnParticles(b.x, b.y, '#74ee15', 4);
          bullets.splice(i, 1);
          continue;
        }
      }

      // Guts circular zone destroys any projectile touching it
      if (gutsZone && Math.hypot(b.x - gutsZone.x, b.y - gutsZone.y) <= gutsZone.radius + b.radius) {
        spawnParticles(b.x, b.y, '#ff3b5c', 4);
        bullets.splice(i, 1);
        continue;
      }

      // Out of bounds
      if (b.x < -30 || b.x > W + 30 || b.y < -30 || b.y > H + 30) {
        bullets.splice(i, 1);
        continue;
      }

      // Player collision
      const isInvisible = player.shape === 'circle' && player.buffActiveTimer > 0;
      if (!isInvisible && player.invulnTimer <= 0) {
        const dist = Math.hypot(player.x - b.x, player.y - b.y);
        if (dist < player.radius + b.radius - 2) {
          bullets.splice(i, 1);

          // Triangle passive: 10% chance to dodge/miss
          if (player.shape === 'triangle' && Math.random() < 0.10) {
            spawnParticles(player.x, player.y, '#ffe700', 6);
            showToast(save.language === 'en' ? 'DODGED!' : 'ISKA!');
            continue;
          }

          // Square: glass HP takes damage first
          if (player.shape === 'square' && player.glassHp > 0) {
            player.glassHp -= 1;
            player.glassTimer = 10;
          } else {
            player.hp -= 1;
          }

          player.invulnTimer = 1.2;
          window.GameAudio.play('hit');
          spawnParticles(player.x, player.y, '#ff3b5c', 12);
          if (player.hp <= 0) {
            triggerShockwave();
            return;
          }
        }
      }
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    // Update HUD
    hudTime.textContent = formatTime(runTime);
    hudHp.textContent = '♥'.repeat(Math.max(0, player.hp)) + (player.glassHp > 0 ? ' ◇' : '');
    hudSpeed.textContent = `${speedMultiplier.toFixed(2)}x`;

    if (player.buffActiveTimer > 0) {
      hudBuff.textContent = save.language === 'en' ? `ACTIVE (${player.buffActiveTimer.toFixed(1)}s)` : `AKTİF (${player.buffActiveTimer.toFixed(1)}s)`;
      hudBuff.className = 'value buff-active';
    } else if (squareShield) {
      hudBuff.textContent = save.language === 'en' ? 'ACTIVE' : 'AKTİF';
      hudBuff.className = 'value buff-active';
    } else if (player.hasBuff) {
      hudBuff.textContent = save.language === 'en' ? 'READY!' : 'HAZİR!';
      hudBuff.className = 'value buff-ready';
    } else {
      hudBuff.textContent = save.language === 'en' ? 'EMPTY' : 'YOK';
      hudBuff.className = 'value buff-empty';
    }
  }

  function drawPixelTree(x, y, isNight) {
    // Trunk
    ctx.fillStyle = isNight ? '#2b1d14' : '#5c3c24';
    ctx.fillRect(x - 10, y - 20, 20, 44);
    ctx.fillStyle = isNight ? '#1c120c' : '#3d2616';
    ctx.fillRect(x + 2, y - 20, 8, 44);
    // Layered pixel foliage
    const c1 = isNight ? '#113322' : '#1f5e2e';
    const c2 = isNight ? '#194a32' : '#2e8540';
    const c3 = isNight ? '#226142' : '#45a854';
    ctx.fillStyle = c1;
    ctx.fillRect(x - 36, y - 48, 72, 34);
    ctx.fillStyle = c2;
    ctx.fillRect(x - 28, y - 72, 56, 30);
    ctx.fillStyle = c3;
    ctx.fillRect(x - 18, y - 90, 36, 22);
  }

  function drawBackground() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    // Glowing pink-red shooting stars (normal size)
    shootingStars.forEach((s) => {
      ctx.fillStyle = 'rgba(255, 59, 92, 0.35)';
      ctx.beginPath();
      ctx.arc(s.x, s.y, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff66b2';
      ctx.beginPath();
      ctx.arc(s.x, s.y, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, 8, 0, Math.PI * 2);
      ctx.fill();
    });

    // Cockroaches (normal size)
    ambientCockroaches.forEach((c) => {
      const cx = c.x;
      const cy = c.y;
      const legWiggle = Math.floor(runTime * 16) % 2 === 0 ? 4 : -4;
      ctx.fillStyle = '#4a2c18';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 22, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2b180c';
      ctx.beginPath();
      ctx.ellipse(cx + (c.vx >= 0 ? 14 : -14), cy, 9, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      // Legs
      ctx.strokeStyle = '#6e4326';
      ctx.lineWidth = 3;
      [-12, 0, 12].forEach((ox) => {
        ctx.beginPath();
        ctx.moveTo(cx + ox, cy - 10);
        ctx.lineTo(cx + ox + legWiggle, cy - 22);
        ctx.moveTo(cx + ox, cy + 10);
        ctx.lineTo(cx + ox - legWiggle, cy + 22);
        ctx.stroke();
      });
    });
  }

  // Pixel-art red zone with ripples moving outward; outer edge matches the hit radius
  function drawGutsZone(zone, t) {
    const cell = 6;
    const half = Math.ceil(zone.radius / cell) * cell;
    for (let dy = -half; dy < half; dy += cell) {
      for (let dx = -half; dx < half; dx += cell) {
        const d = Math.hypot(dx + cell / 2, dy + cell / 2);
        if (d > zone.radius) continue;
        const wave = Math.sin(d * 0.09 - t * 7);
        let color = 'rgba(255, 59, 92, 0.14)';
        if (d > zone.radius - cell * 1.5) color = wave > 0 ? '#ff8a9e' : '#ff3b5c';
        else if (wave > 0.85) color = 'rgba(255, 59, 92, 0.55)';
        else if (wave > 0.5) color = 'rgba(255, 59, 92, 0.30)';
        ctx.fillStyle = color;
        ctx.fillRect(Math.round(zone.x + dx), Math.round(zone.y + dy), cell, cell);
      }
    }
  }

  function drawEncounterCharacter(ctx, ev, t) {
    if (!ev) return;
    const bob = Math.sin(t * 6) * 8;
    if (ev.phase === 'ahri_active') {
      if (ahriNoTopCanvas) ctx.drawImage(ahriNoTopCanvas, ev.ahriX - 150, ev.ahriY - 180, 300, 360);
      if (ev.orbX !== undefined) {
        const radius = 78;
        ctx.save();
        ctx.globalAlpha = 0.34;
        ctx.fillStyle = '#38aaff';
        ctx.beginPath();
        ctx.arc(ev.orbX, ev.orbY, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = '#71dcff';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(ev.orbX, ev.orbY, radius + Math.sin(t * 8) * 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        if (ahriTopCanvas) ctx.drawImage(ahriTopCanvas, ev.orbX - 45, ev.orbY - 45, 90, 90);
      }
      return;
    }
    if (ev.phase === 'cyclops_transition' || ev.phase === 'cyclops_sit' || ev.phase === 'cyclops_laser') {
      ev.sitY = ev.sitY ?? H * (0.35 + Math.random() * 0.35);
      if (cyclopsSitCanvas) ctx.drawImage(cyclopsSitCanvas, 35, ev.sitY - 150, 300, 300);
      if (ev.phase === 'cyclops_laser' && cyclopsLaserCanvas) {
        ctx.drawImage(cyclopsLaserCanvas, 285, ev.sitY - 205, W - 285, 330);
      }
      return;
    }

    ctx.save();
    ctx.translate(ev.x, ev.y + bob);
    if (ev.facingLeft) ctx.scale(-1, 1);
    if (ev.character === 'raze' && razeCanvas) {
      ctx.drawImage(razeCanvas, -220, -180, 440, 360);
    } else if (ev.character === 'ahri' && ahriStandCanvas) {
      ctx.drawImage(ahriStandCanvas, -220, -180, 440, 360);
    } else if (ev.character === 'dortkol' && dortkolStandCanvas) {
      ctx.drawImage(dortkolStandCanvas, -220, -180, 440, 360);
    } else if (ev.character === 'cyclops' && cyclopsStandCanvas) {
      ctx.drawImage(cyclopsStandCanvas, -220, -180, 440, 360);
    } else if (gutsSpriteCanvas) {
      ctx.drawImage(gutsSpriteCanvas, -220, -180, 440, 360);
    }
    ctx.restore();

    if (ev.phase === 'name') {
      const lw = Math.round((W / 2) * ev.lineProgress);
      ctx.fillStyle = '#ff3b5c';
      ctx.fillRect(0, H / 2 + 186, lw, 10);
      ctx.fillRect(W - lw, H / 2 + 304, lw, 10);
      ctx.fillStyle = '#ffffff';
      ctx.font = '36px "Press Start 2P"';
      ctx.textAlign = 'center';
      ctx.fillText(ev.name, W / 2, H / 2 + 264);
    }
  }

  // Impact frame: a short white, then red flash with black speed lines
  let impact = null;
  function startImpactFrame(x, y) {
    impact = { x, y, start: performance.now() };
  }

  function drawImpactFrame() {
    if (!impact) return;
    const age = performance.now() - impact.start;
    if (age > 220) {
      impact = null;
      return;
    }
    ctx.save();
    // Invert the scene first, then tint it
    ctx.globalCompositeOperation = 'difference';
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    if (age > 110) {
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = '#ff3b5c';
      ctx.fillRect(0, 0, W, H);
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#000000';
    for (let i = 0; i < 36; i++) {
      const angle = (i / 36) * Math.PI * 2;
      for (let d = 340 + (i % 4) * 60; d < 1300; d += 12) {
        const size = Math.round((d - 300) / 60) * 3 + 3;
        ctx.fillRect(
          Math.round(impact.x + Math.cos(angle) * d - size / 2),
          Math.round(impact.y + Math.sin(angle) * d - size / 2),
          size,
          size
        );
      }
    }
    ctx.restore();
  }

  function draw() {
    ctx.save();
    if (screenShake > 0) {
      const mag = Math.round(screenShake * 10);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    drawBackground();

    if (state !== 'playing') {
      ctx.restore();
      return;
    }

    // Square shield
    if (squareShield) {
      const r = Math.round(squareShield.radius);
      ctx.strokeStyle = '#74ee15';
      ctx.lineWidth = 4;
      ctx.strokeRect(Math.round(player.x - r), Math.round(player.y - r), r * 2, r * 2);
      ctx.fillStyle = 'rgba(116, 238, 21, 0.14)';
      ctx.fillRect(Math.round(player.x - r), Math.round(player.y - r), r * 2, r * 2);
    }

    // Pickups
    pickups.forEach((p) => window.PixelArt.drawPickup(ctx, p, runTime));

    // Boss
    if (boss) {
      if (boss.phase === 'intro' || boss.phase === 'countdown') {
        const rw = Math.round((W / 2) * (boss.ribbonProgress || 1));
        ctx.fillStyle = 'rgba(231, 76, 60, 0.78)';
        ctx.fillRect(0, H / 2 - 90, rw, 22);
        ctx.fillRect(W - rw, H / 2 + 68, rw, 22);
      }
      window.PixelArt.drawBoss(ctx, { ...boss, time: runTime });
    }

    // Enemies
    enemies.forEach((e) => window.PixelArt.drawEnemy(ctx, e));

    // Player
    const isInvisible =
      (player.shape === 'circle' && player.buffActiveTimer > 0) ||
      (player.invulnTimer > 0 && Math.floor(runTime * 16) % 2 === 0);
    window.PixelArt.drawPlayer(ctx, player.x, player.y, player.shape, player.skin, {
      invisible: isInvisible,
      time: runTime,
    });

    if (robotVacuum && robotVacuumCanvas) {
      ctx.drawImage(robotVacuumCanvas, robotVacuum.x - 42, robotVacuum.y - 42, 84, 84);
    }

    if (robotExplosion) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, robotExplosion.life / 0.65);
      ctx.fillStyle = '#ffb52e';
      ctx.beginPath();
      ctx.arc(robotExplosion.x, robotExplosion.y, robotExplosion.radius * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff36a';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(robotExplosion.x, robotExplosion.y, robotExplosion.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Bullets
    bullets.forEach((b) => window.PixelArt.drawBullet(ctx, b));

    // Particles
    particles.forEach((pt) => {
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 4, 4);
    });

    // Dragonslayer falling / grounded red zone
    if (gutsZone) {
      if (gutsZone.state === 'grounded') {
        if (gutsZone.character === 'dortkol') {
          ctx.fillStyle = 'rgba(90, 45, 30, 0.38)';
          ctx.beginPath();
          ctx.arc(gutsZone.x, gutsZone.y, gutsZone.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#5a2d1e';
          ctx.lineWidth = 6;
          ctx.stroke();
        } else {
          drawGutsZone(gutsZone, runTime);
        }
        if (gutsZone.character !== 'dortkol' && swordGroundCanvas) {
          ctx.drawImage(swordGroundCanvas, gutsZone.x - 95, gutsZone.y - 125, 190, 190);
        }
      } else if (gutsZone.character === 'dortkol' && dortkolFallCanvas) {
        ctx.drawImage(dortkolFallCanvas, gutsZone.x - 115, gutsZone.y - 145, 230, 230);
      } else if (swordFallCanvas) {
        ctx.drawImage(swordFallCanvas, gutsZone.x - 95, gutsZone.y - 125, 190, 190);
      }
    }

    // Random character encounter (Guts / Dört Kol / Cyclops)
    drawEncounterCharacter(ctx, gutsEvent, runTime);

    // Griffith transformed permanently at top of map
    if (griffithTransformActive && griffithTransformCanvas) {
      ctx.drawImage(griffithTransformCanvas, W / 2 - 260, 48, 520, 440);
    }

    // Griffith event phases
    if (griffithEvent) {
      if (griffithEvent.phase === 'intro' || griffithEvent.phase === 'minigame') {
        if (griffithHumanCanvas) {
          ctx.drawImage(griffithHumanCanvas, W / 2 - 190, H / 2 - 160, 380, 320);
        }
        ctx.fillStyle = '#ffffff';
        ctx.font = '32px "Press Start 2P"';
        ctx.textAlign = 'center';
        ctx.fillText('Griffith', W / 2, H / 2 + 190);
      } else if (griffithEvent.phase === 'necklace' && griffithNecklaceCanvas) {
        ctx.drawImage(griffithNecklaceCanvas, W / 2 - 220, H / 2 - 220, 440, 440);
      } else if (griffithEvent.phase === 'transform' && griffithTransformCanvas) {
        ctx.drawImage(griffithTransformCanvas, W / 2 - 260, H / 2 - 220, 520, 440);
      }
    }

    // Shockwave explosion
    if (shockwave) {
      ctx.strokeStyle = '#f4d03f';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(shockwave.x, shockwave.y, shockwave.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(231, 76, 60, 0.28)';
      ctx.beginPath();
      ctx.arc(shockwave.x, shockwave.y, shockwave.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    drawImpactFrame();
  }

  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTimestamp) / 1000);
    lastTimestamp = ts;

    if (state === 'playing') {
      update(dt);
      draw();
      animId = requestAnimationFrame(loop);
    }
  }

  function endGame() {
    window.GameAudio.stopVacuum();
    state = 'gameover';
    cancelAnimationFrame(animId);
    hud.classList.add('hidden');
    gameOverModal.classList.remove('hidden');

    if (runTime > save.bestTime) {
      save.bestTime = runTime;
      window.GameStorage.save(save);
    }

    goTimeEl.textContent = `${save.language === 'en' ? 'SURVIVAL TIME' : 'HAYATTA KALMA'}: ${formatTime(runTime)}`;
    const unlockedMsgs = [];
    if (save.unlockedChars.square && runTime >= 240) unlockedMsgs.push(save.language === 'en' ? 'SQUARE UNLOCKED' : 'KARE AÇIK');
    if (save.unlockedChars.triangle && runTime >= 360) unlockedMsgs.push(save.language === 'en' ? 'TRIANGLE UNLOCKED' : 'ÜÇGEN AÇIK');
    goUnlocksEl.textContent = unlockedMsgs.join(' • ');

    if (typeof gsap !== 'undefined') {
      gsap.fromTo(gameOverModal.querySelector('.pixel-panel'), { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25 });
    }
  }

  // Input Listeners
  window.addEventListener('keydown', (e) => {
    if (griffithEvent && griffithEvent.phase === 'minigame' && state === 'playing') {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
        if (e.code === griffithEvent.combo[griffithEvent.index]) {
          window.GameAudio.play('click');
          griffithEvent.wrongFlash = false;
          griffithEvent.index += 1;
          renderComboMinigameUI(griffithEvent, save.language === 'en' ? 'GRIFFITH COMBO!' : 'GRIFFITH KOMBİNASYONU!');
          if (griffithEvent.index >= griffithEvent.combo.length) {
            window.GameAudio.play('buff');
            gutsMinigameModal.classList.add('hidden');
            griffithEvent = null;
            player.invulnTimer = Math.max(player.invulnTimer, 2.0);
            showToast(save.language === 'en' ? 'GRIFFITH STOPPED!' : 'GRIFFITH DURDURULDU!');
          }
        } else {
          window.GameAudio.play('hit');
          griffithEvent.index = 0;
          griffithEvent.wrongFlash = true;
          renderComboMinigameUI(griffithEvent, save.language === 'en' ? 'GRIFFITH COMBO!' : 'GRIFFITH KOMBİNASYONU!');
        }
      }
      return;
    }

    if (gutsEvent && gutsEvent.phase === 'minigame' && state === 'playing') {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
        if (e.code === gutsEvent.combo[gutsEvent.index]) {
          window.GameAudio.play('click');
          gutsEvent.wrongFlash = false;
          gutsEvent.index += 1;
          renderGutsMinigameUI();
          if (gutsEvent.index >= gutsEvent.combo.length) {
            window.GameAudio.play('buff');
            gutsMinigameModal.classList.add('hidden');
            player.invulnTimer = Math.max(player.invulnTimer, 2.0);
            if (gutsEvent.character === 'raze') {
              robotVacuum = {
                x: Math.max(24, Math.min(W - 24, player.x + (Math.random() < 0.5 ? -90 : 90))),
                y: Math.max(54, Math.min(H - 24, player.y + (Math.random() < 0.5 ? -70 : 70))),
              };
              window.GameAudio.startVacuum();
              gutsEvent = null;
              showToast(save.language === 'en' ? 'RAZE: ROBOT VACUUM ACTIVE!' : 'RAZE: ROBOT SÜPÜRGE AKTİF!');
            } else if (gutsEvent.character === 'ahri') {
              gutsEvent.phase = 'ahri_active';
              gutsEvent.ahriX = 170;
              gutsEvent.ahriY = 180 + Math.random() * (H - 360);
              const dx = player.x - gutsEvent.ahriX;
              const dy = player.y - gutsEvent.ahriY;
              const length = Math.max(1, Math.hypot(dx, dy));
              gutsEvent.dirX = dx / length;
              gutsEvent.dirY = dy / length;
              gutsEvent.orbPhase = 'launch';
              gutsEvent.orbX = gutsEvent.ahriX;
              gutsEvent.orbY = gutsEvent.ahriY;
              gutsEvent.orbDist = 0;
              showToast(save.language === 'en' ? 'AHRI: CHARM ORB!' : 'AHRI: ALDATAN KÜRE!');
            } else if (gutsEvent.character === 'dortkol') {
              gutsZone = {
                state: 'falling',
                character: 'dortkol',
                x: 220 + Math.random() * (W - 440),
                y: -150,
                targetY: 240 + Math.random() * (H - 420),
                radius: 460,
                bossDespawnTimer: 1.0,
              };
              gutsEvent = null;
              showToast(save.language === 'en' ? 'FOUR ARMS FALLING!' : 'DÖRT KOL DÜŞÜYOR!');
            } else if (gutsEvent.character === 'cyclops') {
              gutsEvent.phase = 'cyclops_transition';
              gutsEvent.transitionTimer = 1.0;
              gutsEvent.sitY = H * (0.35 + Math.random() * 0.35);
              startImpactFrame(W / 2, H / 2);
              screenShake = 1.0;
              showToast(save.language === 'en' ? 'CYCLOPS PREPARING!' : 'CYCLOPS GELİŞTİRİLİYOR!');
            } else {
              gutsZone = {
                state: 'falling',
                character: 'guts',
                x: 220 + Math.random() * (W - 440),
                y: -150,
                targetY: 240 + Math.random() * (H - 420),
                radius: 210,
                bossDespawnTimer: 1.0,
              };
              gutsEvent = null;
              showToast(save.language === 'en' ? 'DRAGONSLAYER FALLING!' : 'DRAGONSLAYER DÜŞÜYOR!');
            }
          }
        } else {
          window.GameAudio.play('hit');
          gutsEvent.index = 0;
          gutsEvent.wrongFlash = true;
          renderGutsMinigameUI();
        }
      }
      return;
    }

    if (minigame && state === 'playing') {
      const ch = e.key.toUpperCase();
      if (/^[A-Z]$/.test(ch)) {
        if (ch === minigame.sequence[minigame.index]) {
          window.GameAudio.play('click');
          minigame.index += 1;
          renderMinigameUI();
          if (minigame.index >= minigame.sequence.length) {
            window.GameAudio.play('buff');
            minigame = null;
            minigameModal.classList.add('hidden');
            player.invulnTimer = Math.max(player.invulnTimer, 2.0);
            showToast(save.language === 'en' ? `SEAL BROKEN! SURVIVE ${boss.surviveTimer} SEC!` : `MÜHÜR KIRILDI! ${boss.surviveTimer} SN HAYATTA KAL!`);
          }
        } else {
          window.GameAudio.play('hit');
          minigame.errors += 1;
          renderMinigameUI();
          if (minigame.errors >= minigame.maxErrors) {
            triggerShockwave();
          }
        }
      }
      return;
    }

    keys[e.code] = true;
    if (e.code === 'Digit1' || e.code === 'Numpad1') {
      activateBuff();
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseTarget.x = ((e.clientX - rect.left) / rect.width) * W;
    mouseTarget.y = ((e.clientY - rect.top) / rect.height) * H;
    mouseTarget.active = true;
  });

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  canvas.addEventListener('mousedown', (e) => {
    if (state !== 'playing') return;
    if (e.button === 0) {
      activateBuff();
    } else if (e.button === 2 && player.shape === 'circle' && !player.healUsed) {
      player.healUsed = true;
      player.hp += 1;
      window.GameAudio.play('buff');
      spawnParticles(player.x, player.y, '#55ff99', 14);
      showToast(save.language === 'en' ? '+1 HP RESTORED!' : '+1 CAN YENİLENDİ!');
    }
  });

  const settingsModal = document.getElementById('settings-modal');
  const btnToggleKeys = document.getElementById('btn-toggle-keys');
  document.getElementById('btn-settings').addEventListener('click', () => {
    window.GameAudio.play('click');
    settingsModal.classList.remove('hidden');
  });
  document.getElementById('btn-close-settings').addEventListener('click', () => {
    window.GameAudio.play('click');
    settingsModal.classList.add('hidden');
  });
  btnToggleKeys.addEventListener('click', () => {
    window.GameAudio.play('click');
    keyboardEnabled = !keyboardEnabled;
    btnToggleKeys.textContent = `${save.language === 'en' ? 'ARROW KEYS / WASD' : 'OK TUŞLARI / WASD'}: ${keyboardEnabled ? (save.language === 'en' ? 'ON' : 'AÇIK') : (save.language === 'en' ? 'OFF' : 'KAPALI')}`;
  });

  // Menu Buttons
  document.getElementById('btn-start').addEventListener('click', startGame);
  document.getElementById('btn-retry').addEventListener('click', startGame);
  document.getElementById('btn-menu').addEventListener('click', () => {
    window.GameAudio.play('click');
    state = 'menu';
    gameOverModal.classList.add('hidden');
    mainMenu.classList.remove('hidden');
    renderMenu();
  });

  document.getElementById('btn-how').addEventListener('click', () => {
    window.GameAudio.play('click');
    howModal.classList.remove('hidden');
  });

  document.getElementById('btn-close-how').addEventListener('click', () => {
    window.GameAudio.play('click');
    howModal.classList.add('hidden');
  });

  // Spoiler warning & Guts/Griffith setting
  document.getElementById('btn-close-spoiler').addEventListener('click', () => {
    document.getElementById('spoiler-modal').classList.add('hidden');
  });
  const berserkBtn = document.getElementById('btn-toggle-berserk');
  function renderBerserkBtn() {
    const en = save.language === 'en';
    berserkBtn.textContent = `GUTS & GRIFFITH: ${save.berserkEvents === false ? (en ? 'OFF' : 'KAPALI') : (en ? 'ON' : 'AÇIK')}`;
  }
  berserkBtn.addEventListener('click', () => {
    save.berserkEvents = save.berserkEvents === false;
    if (save.berserkEvents === false) {
      save.eventCharacters = (save.eventCharacters || []).filter((id) => id !== 'guts');
      if (save.eventCharacters.length === 0) save.eventCharacters = ['dortkol'];
    }
    window.GameStorage.save(save);
    syncEventCharacterSettings();
    renderBerserkBtn();
  });
  renderBerserkBtn();

  const griffith100Btn = document.getElementById('btn-toggle-griffith-100');
  function renderGriffith100Btn() {
    const en = save.language === 'en';
    const enabled = !!save.griffithAlwaysTrigger;
    griffith100Btn.textContent = en
      ? `GRIFFITH 100% CHANCE: ${enabled ? 'ON' : 'OFF'}`
      : `GRIFFITH %100 OLASILIK: ${enabled ? 'AÇIK' : 'KAPALI'}`;
  }
  griffith100Btn.addEventListener('click', () => {
    save.griffithAlwaysTrigger = !save.griffithAlwaysTrigger;
    window.GameStorage.save(save);
    window.GameAudio.play('click');
    renderGriffith100Btn();
  });
  renderGriffith100Btn();

  const eventCharacterInputs = Array.from(document.querySelectorAll('[data-event-character]'));
  function syncEventCharacterSettings() {
    const selected = save.eventCharacters || [];
    const names = save.language === 'en'
      ? { dortkol: 'Four Arms', cyclops: 'Cyclops', raze: 'Raze', ahri: 'Ahri', guts: 'Guts' }
      : { dortkol: 'Dört Kol', cyclops: 'Cyclops', raze: 'Raze', ahri: 'Ahri', guts: 'Guts' };
    eventCharacterInputs.forEach((input) => {
      input.checked = selected.includes(input.value);
      input.disabled = input.value === 'guts' && save.berserkEvents === false;
      if (input.nextSibling) input.nextSibling.nodeValue = ` ${names[input.value]}`;
    });
  }
  eventCharacterInputs.forEach((input) => {
    input.addEventListener('change', () => {
      const selected = eventCharacterInputs.filter((item) => item.checked).map((item) => item.value);
      if (selected.length === 0) {
        input.checked = true;
        showToast(save.language === 'en' ? 'AT LEAST 1 CHARACTER MUST BE SELECTED!' : 'EN AZ 1 KARAKTER SEÇİLMELİ!');
        return;
      }
      save.eventCharacters = selected;
      window.GameStorage.save(save);
    });
  });
  syncEventCharacterSettings();

  // Music & effect mute: settings buttons, or keys 8 and 9 at any time
  const musicBtn = document.getElementById('btn-toggle-music');
  const sfxBtn = document.getElementById('btn-toggle-sfx');
  function applySound() {
    window.GameAudio.setMusicMuted(!!save.musicMuted);
    window.GameAudio.setSfxMuted(!!save.sfxMuted);
    if (!save.sfxMuted && robotVacuum) window.GameAudio.startVacuum();
    const en = save.language === 'en';
    musicBtn.textContent = `${en ? 'MUSIC' : 'MÜZİK'} [8]: ${save.musicMuted ? (en ? 'OFF' : 'KAPALI') : (en ? 'ON' : 'AÇIK')}`;
    sfxBtn.textContent = `${en ? 'SFX' : 'EFEKTLER'} [9]: ${save.sfxMuted ? (en ? 'OFF' : 'KAPALI') : (en ? 'ON' : 'AÇIK')}`;
  }
  function toggleSound(key) {
    save[key] = !save[key];
    window.GameStorage.save(save);
    applySound();
    const en = save.language === 'en';
    const label = key === 'musicMuted' ? (en ? 'MUSIC' : 'MÜZİK') : (en ? 'SFX' : 'EFEKTLER');
    showToast(`${label}: ${save[key] ? (en ? 'OFF' : 'KAPALI') : (en ? 'ON' : 'AÇIK')}`);
  }
  musicBtn.addEventListener('click', () => toggleSound('musicMuted'));
  sfxBtn.addEventListener('click', () => toggleSound('sfxMuted'));
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.code === 'Digit8' || e.code === 'Numpad8') toggleSound('musicMuted');
    if (e.code === 'Digit9' || e.code === 'Numpad9') toggleSound('sfxMuted');
  });
  applySound();

  // Init
  const languageTrBtn = document.getElementById('btn-language-tr');
  const languageEnBtn = document.getElementById('btn-language-en');
  function applyLanguage() {
    const isEnglish = save.language === 'en';
    document.documentElement.lang = isEnglish ? 'en' : 'tr';
    document.title = isEnglish ? 'PIXEL HELL // Bullet Hell' : 'PIXEL HELL // Mermi Cehennemi';
    const translations = {
      time: ['SÜRE', 'TIME'], health: ['CAN', 'HP'], bulletSpeed: ['MERMİ HIZI', 'BULLET SPEED'],
      buffControl: ['BUFF [1 / SOL TIK]', 'BUFF [1 / LEFT CLICK]'], empty: ['YOK', 'EMPTY'],
      bossSeal: ['BOSS MÜHÜR KODU!', 'BOSS SEAL CODE!'], gutsCombo: ['GUTS KOMBİNASYONU!', 'GUTS COMBO!'],
      arrowHint: ["OK YÖNLERİ İLE 4'LÜ KOMBİNASYONU BUL", 'FIND THE 4-KEY ARROW COMBO'],
      settings: ['AYARLAR', 'SETTINGS'], mouseControl: ['ANA KONTROL: MOUSE İMLECİ', 'MAIN CONTROL: MOUSE CURSOR'],
      eventProbability: ['KARAKTER EVENT OLASILIĞI', 'CHARACTER EVENT SELECTION'],
      minOne: ['En az 1 karakter seçili olmalıdır.', 'At least 1 character must be selected.'],
      saveClose: ['KAYDET & KAPAT', 'SAVE & CLOSE'], howTitle: ['NASIL OYNANIR', 'HOW TO PLAY'],
      events: ['ETKİNLİKLER', 'EVENTS'], spoilerTitle: ['! SPOILER UYARISI !', '! SPOILER WARNING !'],
      spoilerText: ['Bu oyun Berserk animesinden AĞIR SPOILER içerir (Guts ve Griffith).', 'This game contains MAJOR SPOILERS from Berserk (Guts and Griffith).'],
      spoilerHint: ['ETKİNLİKLERİ AYARLARDAN KAPATABİLİRSİN', 'EVENTS CAN BE DISABLED FROM SETTINGS'],
      understood: ['ANLADIM', 'UNDERSTOOD'], gameOver: ['OYUN BİTTİ', 'GAME OVER'],
      survived: ['HAYATTA KALMA', 'SURVIVAL TIME'], retry: ['TEKRAR OYNA', 'PLAY AGAIN'], mainMenu: ['ANA MENÜ', 'MAIN MENU'],
      close: ['KAPAT', 'CLOSE'],
    };
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const pair = translations[el.dataset.i18n];
      if (pair) el.textContent = pair[isEnglish ? 1 : 0];
    });
    document.getElementById('menu-subtitle').textContent = isEnglish ? 'CLASSIC BULLET HELL' : 'KLASİK BULLET HELL';
    document.getElementById('character-selection-title').textContent = isEnglish ? 'CHARACTER SELECTION' : 'KARAKTER SEÇİMİ';
    document.getElementById('skin-selection-title').textContent = isEnglish ? 'SKIN SELECTION' : 'SKİN SEÇİMİ';
    document.getElementById('btn-start').textContent = isEnglish ? 'START GAME' : 'OYUNA BAŞLA';
    document.getElementById('btn-settings').textContent = isEnglish ? 'SETTINGS' : 'AYARLAR';
    document.getElementById('btn-how').textContent = isEnglish ? 'HOW TO PLAY' : 'NASIL OYNANIR';
    const howText = isEnglish ? {
      movement: '<strong>MOVEMENT:</strong> WASD or Arrow Keys',
      buff: '<strong>ACTIVATE BUFF:</strong> <code>1</code> or <code>Left Click</code>',
      characters: '<strong>CHARACTERS:</strong> Circle (Unlocked), Square (Unlocks at 5:00), Triangle (Unlocks at 3:00).',
      buffs: '<strong>BUFFS:</strong> Rare pickups:<br />• <em>Circle:</em> 4s invisibility (bullets pass through)<br />• <em>Triangle:</em> slows all bullets for 4s<br />• <em>Square:</em> 1s bullet-clearing square area',
      skins: '<strong>SKINS:</strong> Rare drops (Green Camo, Gray Camo, Legendary Fluorescent Yellow).',
    } : {
      movement: '<strong>HAREKET:</strong> WASD veya Yön Tuşları',
      buff: '<strong>BUFF AKTİF ET:</strong> <code>1</code> Tuşu veya <code>Sol Tık</code>',
      characters: "<strong>KARAKTERLER:</strong> Yuvarlak (Açık), Kare (5. dk'da açılır), Üçgen (3. dk'da açılır).",
      buffs: '<strong>BUFFLAR:</strong> Düşük ihtimalle ekrana düşer, dokunup al:<br />• <em>Yuvarlak:</em> 4 sn görünmezlik (mermiler içinden geçer)<br />• <em>Üçgen:</em> 4 sn tüm mermileri yavaşlatır<br />• <em>Kare:</em> 1 sn durup geri dönen, mermi yok eden kare alan',
      skins: '<strong>SKİNLER:</strong> Nadir olarak ekrana düşer (Yeşil Camo, Gri Camo, Legendary Fosforlu Sarı).',
    };
    document.querySelectorAll('[data-how]').forEach((el) => { el.innerHTML = howText[el.dataset.how]; });
    const eventGuideTexts = isEnglish ? [
      ['Cockroach', 'Eats bullets.'], ['Shooting Star', 'Shatters bullets.'],
      ['Guts', 'Throws his sword into an area and opens a bullet-clearing zone.'],
      ['Griffith', 'If the player fails, bullet count increases and bullets become faster.'],
      ['Four Arms', 'Jumps to a spot on the map and clears bullets over a wide area.'],
      ['Cyclops', 'Fires a laser along a line and burns bullets.'],
      ['Raze', 'Drops her robot onto the map to clear the area.'],
      ['Ahri', 'Throws her charm orb across the player’s height and destroys bullets in its path.'],
    ] : [
      ['Hamam Böceği', 'Mermileri yer.'], ['Yıldız Kayması', 'Mermileri parçalar.'],
      ['Guts', 'Belirli bir bölgeye kılıcını fırlatır ve mermileri yok eden alan açar.'],
      ['Griffith', 'Kullanıcı başarısız olursa mermi sayısı artar ve mermiler hızlanır.'],
      ['Dört Kol', 'Haritada belirli bir yere zıplar ve geniş bir alanda mermileri parçalar.'],
      ['Cyclops', 'Belirli bir çizgide lazer ışınlar ve mermileri yakar.'],
      ['Raze', 'Robotunu haritaya bırakarak etrafı temizletir.'],
      ['Ahri', 'Aldatan küresini oyuncunun hizzasında fırlatarak yoluna çıkan mermileri patlatır.'],
    ];
    document.querySelectorAll('.event-guide-item').forEach((item, i) => {
      const text = item.querySelector('.event-guide-text');
      if (text && eventGuideTexts[i]) {
        text.querySelector('strong').textContent = eventGuideTexts[i][0];
        text.querySelector('span').textContent = eventGuideTexts[i][1];
      }
    });
    btnToggleKeys.textContent = `${isEnglish ? 'ARROW KEYS / WASD' : 'OK TUŞLARI / WASD'}: ${keyboardEnabled ? (isEnglish ? 'ON' : 'AÇIK') : (isEnglish ? 'OFF' : 'KAPALI')}`;
    renderBerserkBtn();
    renderGriffith100Btn();
    syncEventCharacterSettings();
    applySound();
    languageTrBtn.classList.toggle('active', !isEnglish);
    languageEnBtn.classList.toggle('active', isEnglish);
    renderMenu();
  }
  function setLanguage(language) {
    save.language = language;
    window.GameStorage.save(save);
    window.GameAudio.play('click');
    applyLanguage();
  }
  languageTrBtn.addEventListener('click', () => setLanguage('tr'));
  languageEnBtn.addEventListener('click', () => setLanguage('en'));
  applyLanguage();
  renderMenu();
  draw();
})();
