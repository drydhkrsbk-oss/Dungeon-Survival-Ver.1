
// ==========================================
// DUNGEON SURVIVAL
// Main Game Program
// ==========================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const $ = id => document.getElementById(id);

const screens = [
  "titleScreen",
  "gameScreen",
  "settingsScreen",
  "rankingScreen"
];

const CONFIG_DEFAULT = {
  difficulty: "normal",
  enemyCount: 5,
  bossHP: 150,
  healAmount: 30,
  soundEnabled: true
};

let config = loadData("ds_config", CONFIG_DEFAULT);

let selectedMode = "survival";
let selectedCharacter = "warrior";

const characters = {
  warrior: { name: "戦士", icon: "🛡️", hp: 140, speed: 190, attack: 30 },
  rogue: { name: "盗賊", icon: "🗡️", hp: 90, speed: 260, attack: 24 },
  mage: { name: "魔法使い", icon: "🔮", hp: 100, speed: 180, attack: 42 }
};

let game = {};
let keys = {};
let joystickInput = { x: 0, y: 0 };
let animationId = null;
let lastTime = 0;
let soundContext = null;

// ---------- Storage ----------

function loadData(key, fallback) {
  try {
    const data = localStorage.getItem(key);
    return data ? { ...fallback, ...JSON.parse(data) } : { ...fallback };
  } catch {
    return { ...fallback };
  }
}

function saveData(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.warn("保存できませんでした", error);
  }
}

// ---------- Screen ----------

function showScreen(name) {
  screens.forEach(id => $(id).classList.add("hidden"));
  $(name).classList.remove("hidden");
}

function showTitle() {
  stopGame();
  hideOverlays();
  showScreen("titleScreen");
}

function hideOverlays() {
  ["levelPanel", "gameOverPanel", "pausePanel"].forEach(id => {
    $(id).classList.add("hidden");
  });
  $("bossPanel").classList.add("hidden");
}

function setSelectedMode(mode) {
  selectedMode = mode;
  document.querySelectorAll(".mode-card").forEach(card => {
    card.classList.toggle("selected", card.dataset.mode === mode);
  });
}

function setSelectedCharacter(character) {
  selectedCharacter = character;
  document.querySelectorAll(".character-card").forEach(card => {
    card.classList.toggle("selected", card.dataset.character === character);
  });
}

// ---------- Settings ----------

function setupSettings() {
  $("difficulty").value = config.difficulty;
  $("enemyCount").value = config.enemyCount;
  $("bossHP").value = config.bossHP;
  $("healAmount").value = config.healAmount;
  $("soundEnabled").checked = config.soundEnabled;

  updateSettingLabels();
}

function updateSettingLabels() {
  $("enemyCountValue").textContent = $("enemyCount").value;
  $("bossHPValue").textContent = $("bossHP").value;
  $("healAmountValue").textContent = $("healAmount").value;
}

["enemyCount", "bossHP", "healAmount"].forEach(id => {
  $(id).addEventListener("input", updateSettingLabels);
});

$("settingsOpen").addEventListener("click", () => {
  setupSettings();
  showScreen("settingsScreen");
});

$("saveSettings").addEventListener("click", () => {
  config = {
    difficulty: $("difficulty").value,
    enemyCount: Number($("enemyCount").value),
    bossHP: Number($("bossHP").value),
    healAmount: Number($("healAmount").value),
    soundEnabled: $("soundEnabled").checked
  };

  saveData("ds_config", config);
  alert("設定を保存しました！");
  showTitle();
});

$("resetSettings").addEventListener("click", () => {
  config = { ...CONFIG_DEFAULT };
  saveData("ds_config", config);
  setupSettings();
});

document.querySelectorAll(".backHome").forEach(button => {
  button.addEventListener("click", showTitle);
});

// ---------- Ranking ----------

function getRanking() {
  try {
    return JSON.parse(localStorage.getItem("ds_ranking") || "[]");
  } catch {
    return [];
  }
}

function addRanking() {
  if (game.saved) return;
  game.saved = true;

  const ranking = getRanking();

  ranking.push({
    mode: modeName(game.mode),
    character: characters[game.character].name,
    score: game.score,
    time: Math.floor(game.elapsed),
    stage: game.stage,
    date: new Date().toLocaleDateString("ja-JP")
  });

  ranking.sort((a, b) => b.score - a.score);
  saveData("ds_ranking", ranking.slice(0, 10));
}

function modeName(mode) {
  return {
    survival: "サバイバル",
    dungeon: "ダンジョン",
    roguelike: "ローグライク"
  }[mode];
}

function showRanking() {
  const ranking = getRanking();
  const list = $("rankingList");

  list.innerHTML = "";

  if (!ranking.length) {
    list.innerHTML = "<p>まだ記録がありません。ゲームをプレイしてみよう！</p>";
  }

  ranking.forEach((record, index) => {
    const row = document.createElement("div");
    row.className = "rank-row";

    const left = document.createElement("span");
    const right = document.createElement("strong");

    left.textContent =
      `${index + 1}位　${record.character} / ${record.mode}`;

    right.textContent = `${record.score}点`;

    row.append(left, right);
    list.appendChild(row);
  });

  showScreen("rankingScreen");
}

$("rankingOpen").addEventListener("click", showRanking);

$("clearRanking").addEventListener("click", () => {
  if (confirm("ランキングをすべて削除しますか？")) {
    localStorage.removeItem("ds_ranking");
    showRanking();
  }
});

// ---------- Game Start ----------

function startGame() {
  const character = characters[selectedCharacter];

  const difficultyMultiplier = {
    easy: 0.75,
    normal: 1,
    hard: 1.4
  }[config.difficulty];

  game = {
    mode: selectedMode,
    character: selectedCharacter,
    player: {
      x: 400,
      y: 260,
      radius: 15,
      hp: character.hp,
      maxHp: character.hp,
      speed: character.speed,
      attack: character.attack,
      level: 1,
      xp: 0,
      nextXp: 40,
      attackCooldown: 0,
      invincible: 0
    },
    enemies: [],
    items: [],
    boss: null,
    score: 0,
    elapsed: 0,
    stage: 1,
    kills: 0,
    stageKills: 0,
    paused: false,
    over: false,
    leveling: false,
    saved: false,
    spawnTimer: 0,
    bossTimer: 0,
    difficultyMultiplier,
    attackFlash: 0,
    message: "",
    messageTime: 0
  };

  $("modeLabel").textContent = modeName(selectedMode);
  hideOverlays();
  showScreen("gameScreen");

  spawnInitialEnemies();
  updateHUD();

  lastTime = performance.now();
  cancelAnimationFrame(animationId);
  animationId = requestAnimationFrame(loop);
}

function spawnInitialEnemies() {
  const count = config.enemyCount;
  for (let i = 0; i < count; i++) spawnEnemy();
}

// ---------- Entities ----------

function randomEdgePosition() {
  const side = Math.floor(Math.random() * 4);

  if (side === 0) return { x: Math.random() * 800, y: -20 };
  if (side === 1) return { x: 820, y: Math.random() * 520 };
  if (side === 2) return { x: Math.random() * 800, y: 540 };
  return { x: -20, y: Math.random() * 520 };
}

function spawnEnemy() {
  if (!game || game.over) return;

  const pos = randomEdgePosition();
  const multiplier = game.difficultyMultiplier;
  const fast = Math.random() < 0.25;

  game.enemies.push({
    x: pos.x,
    y: pos.y,
    radius: fast ? 10 : 13,
    hp: (fast ? 25 : 40) * multiplier,
    maxHp: (fast ? 25 : 40) * multiplier,
    speed: (fast ? 100 : 65) * multiplier + game.stage * 3,
    damage: 9 * multiplier,
    color: fast ? "#e9bd52" : "#e45e68",
    xp: fast ? 15 : 10
  });
}

function spawnBoss() {
  if (game.boss || game.over) return;

  game.boss = {
    x: 400,
    y: -50,
    radius: 29,
    hp: config.bossHP * game.difficultyMultiplier * (1 + (game.stage - 1) * 0.25),
    maxHp: config.bossHP * game.difficultyMultiplier * (1 + (game.stage - 1) * 0.25),
    speed: 48 + game.stage * 3,
    damage: 22 * game.difficultyMultiplier,
    attackTimer: 0,
    name: "DUNGEON BOSS"
  };

  $("bossPanel").classList.remove("hidden");
  $("bossName").textContent = game.boss.name;
  showMessage("BOSS APPEARED!");
  playSound(110, 0.2);
}

function spawnItem(x, y) {
  const types = ["heal", "attack", "speed", "chest"];
  const type = types[Math.floor(Math.random() * types.length)];

  game.items.push({
    x, y,
    type,
    radius: 12,
    life: 15
  });
}

// ---------- Movement & Combat ----------

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function movePlayer(dt) {
  const p = game.player;

  let x = 0;
  let y = 0;

  if (keys["ArrowLeft"] || keys["a"]) x--;
  if (keys["ArrowRight"] || keys["d"]) x++;
  if (keys["ArrowUp"] || keys["w"]) y--;
  if (keys["ArrowDown"] || keys["s"]) y++;

  x += joystickInput.x;
  y += joystickInput.y;

  const length = Math.hypot(x, y);

  if (length > 1) {
    x /= length;
    y /= length;
  }

  p.x += x * p.speed * dt;
  p.y += y * p.speed * dt;

  p.x = Math.max(p.radius, Math.min(canvas.width - p.radius, p.x));
  p.y = Math.max(p.radius, Math.min(canvas.height - p.radius, p.y));
}

function attack() {
  if (!game || game.over || game.paused || game.leveling) return;

  const p = game.player;
  if (p.attackCooldown > 0) return;

  p.attackCooldown = 0.42;
  game.attackFlash = 0.16;

  let target = null;
  let nearest = 105;

  for (const enemy of game.enemies) {
    const d = distance(p, enemy);
    if (d < nearest) {
      nearest = d;
      target = enemy;
    }
  }

  if (game.boss) {
    const d = distance(p, game.boss);
    if (d < nearest) {
      target = game.boss;
    }
  }

  if (target) {
    target.hp -= p.attack;
    playSound(250, 0.06);

    if (target.hp <= 0) {
      if (target === game.boss) {
        defeatBoss();
      } else {
        defeatEnemy(target);
      }
    }
  }
}

function defeatEnemy(enemy) {
  game.enemies = game.enemies.filter(e => e !== enemy);
  game.kills++;
  game.stageKills++;
  game.score += 10;
  gainXP(enemy.xp);

  if (Math.random() < 0.3) spawnItem(enemy.x, enemy.y);
}

function defeatBoss() {
  game.boss = null;
  $("bossPanel").classList.add("hidden");

  game.score += 200;
  game.player.hp = Math.min(
    game.player.maxHp,
    game.player.hp + config.healAmount
  );

  gainXP(50);
  showMessage("BOSS DEFEATED!");

  if (game.mode === "dungeon") {
    game.stage++;
    game.stageKills = 0;

    if (game.stage > 3) {
      endGame(true);
      return;
    }

    showMessage("NEXT STAGE!");
  }

  playSound(520, 0.3);
}

// ---------- Experience & Upgrades ----------

function gainXP(amount) {
  const p = game.player;
  p.xp += amount;

  if (p.xp >= p.nextXp) {
    p.xp -= p.nextXp;
    p.level++;
    p.nextXp = Math.floor(p.nextXp * 1.35);
    showUpgradeChoices();
  }
}

const upgrades = [
  {
    title: "最大HPアップ",
    description: "最大HPと現在HPを20増やす。",
    apply: p => { p.maxHp += 20; p.hp += 20; }
  },
  {
    title: "攻撃力アップ",
    description: "攻撃力を10増やす。",
    apply: p => { p.attack += 10; }
  },
  {
    title: "移動速度アップ",
    description: "移動速度を15%上げる。",
    apply: p => { p.speed *= 1.15; }
  },
  {
    title: "回復",
    description: "HPを40回復する。",
    apply: p => { p.hp = Math.min(p.maxHp, p.hp + 40); }
  },
  {
    title: "経験値ボーナス",
    description: "次のレベルまでの必要経験値を減らす。",
    apply: p => { p.nextXp = Math.max(20, Math.floor(p.nextXp * 0.8)); }
  }
];

function showUpgradeChoices() {
  game.leveling = true;

  const panel = $("upgradeChoices");
  panel.innerHTML = "";

  const choices = [...upgrades]
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);

  choices.forEach(upgrade => {
    const button = document.createElement("button");
    button.className = "upgrade-choice";

    const title = document.createElement("strong");
    const description = document.createElement("small");

    title.textContent = upgrade.title;
    description.textContent = upgrade.description;

    button.append(title, description);

    button.addEventListener("click", () => {
      upgrade.apply(game.player);
      game.leveling = false;
      $("levelPanel").classList.add("hidden");
      lastTime = performance.now();
      updateHUD();
    });

    panel.appendChild(button);
  });

  $("levelPanel").classList.remove("hidden");
}

// ---------- Items ----------

function collectItems() {
  const p = game.player;

  game.items = game.items.filter(item => {
    if (distance(p, item) > p.radius + item.radius) return true;

    if (item.type === "heal") {
      p.hp = Math.min(p.maxHp, p.hp + config.healAmount);
      showMessage("HP RECOVERED!");
    }

    if (item.type === "attack") {
      p.attack *= 1.5;
      showMessage("ATTACK UP!");
    }

    if (item.type === "speed") {
      p.speed *= 1.35;
      showMessage("SPEED UP!");
    }

    if (item.type === "chest") {
      const reward = Math.random();
      if (reward < 0.33) {
        game.score += 100;
        showMessage("100 BONUS POINTS!");
      } else if (reward < 0.66) {
        p.hp = Math.min(p.maxHp, p.hp + config.healAmount * 2);
        showMessage("TREASURE HEAL!");
      } else {
        gainXP(35);
        showMessage("BONUS EXP!");
      }
    }

    game.score += 5;
    playSound(600, 0.08);
    return false;
  });
}

// ---------- Enemy Updates ----------

function updateEnemies(dt) {
  const p = game.player;

  for (const enemy of game.enemies) {
    const dx = p.x - enemy.x;
    const dy = p.y - enemy.y;
    const d = Math.hypot(dx, dy) || 1;

    enemy.x += dx / d * enemy.speed * dt;
    enemy.y += dy / d * enemy.speed * dt;

    if (d < p.radius + enemy.radius && p.invincible <= 0) {
      damagePlayer(enemy.damage);
    }
  }

  if (game.boss) {
    const b = game.boss;
    const dx = p.x - b.x;
    const dy = p.y - b.y;
    const d = Math.hypot(dx, dy) || 1;

    b.x += dx / d * b.speed * dt;
    b.y += dy / d * b.speed * dt;

    if (d < p.radius + b.radius && p.invincible <= 0) {
      damagePlayer(b.damage);
    }
  }
}

function damagePlayer(amount) {
  if (game.player.invincible > 0) return;

  game.player.hp -= amount;
  game.player.invincible = 0.65;
  playSound(90, 0.12);

  if (game.player.hp <= 0) {
    game.player.hp = 0;
    endGame(false);
  }

  updateHUD();
}

// ---------- Game Modes ----------

function updateMode(dt) {
  game.spawnTimer += dt;
  game.bossTimer += dt;

  const spawnInterval =
    Math.max(0.55, 2.8 - game.elapsed * 0.025);

  if (game.spawnTimer >= spawnInterval) {
    game.spawnTimer = 0;

    const count = Math.min(
      3,
      Math.max(1, Math.floor(config.enemyCount / 4))
    );

    for (let i = 0; i < count; i++) spawnEnemy();
  }

  if (game.mode === "survival") {
    if (game.bossTimer >= 30 && !game.boss) {
      game.bossTimer = 0;
      spawnBoss();
    }
  }

  if (game.mode === "dungeon") {
    if (game.stageKills >= 10 && !game.boss) {
      spawnBoss();
    }
  }

  if (game.mode === "roguelike") {
    if (game.bossTimer >= 25 && !game.boss) {
      game.bossTimer = 0;
      spawnBoss();
    }
  }
}

// ---------- Item Timer ----------

function updateItems(dt) {
  game.items.forEach(item => item.life -= dt);
  game.items = game.items.filter(item => item.life > 0);
}

// ---------- Game Loop ----------

function loop(timestamp) {
  if (!game || game.over) return;

  const dt = Math.min((timestamp - lastTime) / 1000, 0.04);
  lastTime = timestamp;

  if (!game.paused && !game.leveling) {
    updateGame(dt);
  }

  drawGame();

  if (!game.over) {
    animationId = requestAnimationFrame(loop);
  }
}

function updateGame(dt) {
  const p = game.player;

  game.elapsed += dt;
  game.score += dt * 1.5;

  movePlayer(dt);

  p.attackCooldown = Math.max(0, p.attackCooldown - dt);
  p.invincible = Math.max(0, p.invincible - dt);
  game.attackFlash = Math.max(0, game.attackFlash - dt);
  game.messageTime = Math.max(0, game.messageTime - dt);

  updateMode(dt);
  updateEnemies(dt);
  updateItems(dt);
  collectItems();
  updateHUD();
}

// ---------- Drawing ----------

function drawGame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawFloor();
  drawItems();

  game.enemies.forEach(drawEnemy);

  if (game.boss) drawBoss();

  drawPlayer();
  drawGameMessage();
}

function drawFloor() {
  ctx.fillStyle = "#1b2925";
  ctx.fillRect(0, 0, 800, 520);

  for (let x = 0; x < 800; x += 40) {
    for (let y = 0; y < 520; y += 40) {
      ctx.fillStyle = ((x + y) / 40) % 2 === 0
        ? "#23342d"
        : "#1e302a";
      ctx.fillRect(x, y, 39, 39);

      ctx.fillStyle = "#35473a";
      ctx.fillRect(x + 4, y + 4, 2, 2);
    }
  }

  ctx.strokeStyle = "#64735a";
  ctx.lineWidth = 7;
  ctx.strokeRect(3, 3, 794, 514);
}

function drawPlayer() {
  const p = game.player;

  if (p.invincible > 0 && Math.floor(p.invincible * 15) % 2 === 0) {
    return;
  }

  ctx.save();
  ctx.translate(p.x, p.y);

  ctx.fillStyle = "#10131c";
  ctx.beginPath();
  ctx.ellipse(0, 10, 15, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = {
    warrior: "#5a9be9",
    rogue: "#55d2a1",
    mage: "#bd83ef"
  }[game.character];

  ctx.fillRect(-11, -12, 22, 25);

  ctx.fillStyle = "#f3d4ad";
  ctx.fillRect(-8, -21, 16, 12);

  ctx.fillStyle = "#252c3a";
  ctx.fillRect(-9, -23, 18, 5);

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(-4, -17, 3, 3);
  ctx.fillRect(3, -17, 3, 3);

  if (game.attackFlash > 0) {
    ctx.strokeStyle = "#fff2a0";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 48, -0.8, 0.8);
    ctx.stroke();
  }

  ctx.restore();
}

function drawEnemy(enemy) {
  ctx.save();
  ctx.translate(enemy.x, enemy.y);

  ctx.fillStyle = "#10131c";
  ctx.beginPath();
  ctx.ellipse(0, 7, enemy.radius + 2, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = enemy.color;
  ctx.fillRect(-enemy.radius, -enemy.radius, enemy.radius * 2, enemy.radius * 2);

  ctx.fillStyle = "white";
  ctx.fillRect(-6, -5, 4, 4);
  ctx.fillRect(3, -5, 4, 4);

  ctx.restore();
}

function drawBoss() {
  const b = game.boss;

  ctx.save();
  ctx.translate(b.x, b.y);

  ctx.fillStyle = "#6b182a";
  ctx.fillRect(-b.radius, -b.radius, b.radius * 2, b.radius * 2);

  ctx.fillStyle = "#efc15b";
  ctx.fillRect(-19, -35, 10, 12);
  ctx.fillRect(9, -35, 10, 12);

  ctx.fillStyle = "#fff";
  ctx.fillRect(-12, -8, 7, 7);
  ctx.fillRect(6, -8, 7, 7);

  ctx.restore();

  const ratio = Math.max(0, b.hp / b.maxHp);
  $("bossBar").style.width = `${ratio * 100}%`;
}

function drawItems() {
  const icons = {
    heal: "💚",
    attack: "⚔️",
    speed: "💨",
    chest: "🎁"
  };

  ctx.font = "22px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  game.items.forEach(item => {
    ctx.fillText(icons[item.type], item.x, item.y);
  });
}

function drawGameMessage() {
  if (game.messageTime <= 0) return;

  ctx.fillStyle = "#fff0a5";
  ctx.font = "bold 27px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(game.message, 400, 110);
}

// ---------- HUD ----------

function updateHUD() {
  if (!game.player) return;

  const p = game.player;

  $("hpText").textContent =
    `${Math.ceil(p.hp)} / ${p.maxHp}`;

  $("hpBar").style.width =
    `${Math.max(0, p.hp / p.maxHp * 100)}%`;

  $("levelText").textContent = p.level;

  $("xpBar").style.width =
    `${Math.min(100, p.xp / p.nextXp * 100)}%`;

  $("scoreText").textContent = Math.floor(game.score);

  const minutes = Math.floor(game.elapsed / 60);
  const seconds = Math.floor(game.elapsed % 60);

  $("timeText").textContent =
    `${minutes}:${String(seconds).padStart(2, "0")}`;

  $("stageText").textContent = game.stage;
}

// ---------- Message & Sound ----------

function showMessage(message) {
  game.message = message;
  game.messageTime = 2;
}

function playSound(frequency, duration) {
  if (!config.soundEnabled) return;

  try {
    soundContext ??= new AudioContext();

    const oscillator = soundContext.createOscillator();
    const gain = soundContext.createGain();

    oscillator.frequency.value = frequency;
    gain.gain.value = 0.04;

    oscillator.connect(gain);
    gain.connect(soundContext.destination);

    oscillator.start();
    oscillator.stop(soundContext.currentTime + duration);
  } catch (error) {
    console.warn("音声を再生できません", error);
  }
}

// ---------- End & Pause ----------

function endGame(clear) {
  if (game.over) return;

  game.over = true;
  cancelAnimationFrame(animationId);

  addRanking();

  $("resultTitle").textContent =
    clear ? "STAGE CLEAR!" : "GAME OVER";

  $("resultText").textContent =
    `スコア：${Math.floor(game.score)}点 / ` +
    `生存時間：${Math.floor(game.elapsed)}秒 / ` +
    `レベル：${game.player.level} / ` +
    `ステージ：${game.stage}`;

  $("gameOverPanel").classList.remove("hidden");
  $("bossPanel").classList.add("hidden");
}

function pauseGame() {
  if (!game || game.over || game.leveling) return;

  game.paused = true;
  $("pausePanel").classList.remove("hidden");
}

function resumeGame() {
  game.paused = false;
  $("pausePanel").classList.add("hidden");
  lastTime = performance.now();
  cancelAnimationFrame(animationId);
  animationId = requestAnimationFrame(loop);
}

function stopGame() {
  cancelAnimationFrame(animationId);
  animationId = null;
}

$("pauseButton").addEventListener("click", pauseGame);
$("resumeButton").addEventListener("click", resumeGame);
$("homeButton").addEventListener("click", showTitle);
$("pauseHomeButton").addEventListener("click", showTitle);
$("retryButton").addEventListener("click", startGame);

// ---------- Keyboard ----------

window.addEventListener("keydown", event => {
  const key = event.key.length === 1
    ? event.key.toLowerCase()
    : event.key;

  if ([
    "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "
  ].includes(event.key)) {
    event.preventDefault();
  }

  keys[key] = true;

  if (event.key === " " && !event.repeat) attack();

  if (event.key === "Escape" && game && !game.over) {
    if (game.paused) resumeGame();
    else pauseGame();
  }
});

window.addEventListener("keyup", event => {
  const key = event.key.length === 1
    ? event.key.toLowerCase()
    : event.key;

  keys[key] = false;
});

window.addEventListener("blur", () => {
  keys = {};
  joystickInput = { x: 0, y: 0 };
});

// ---------- Mobile Joystick ----------

const joystick = $("joystick");
const stick = $("stick");

let joystickPointer = null;

function moveStick(event) {
  const rect = joystick.getBoundingClientRect();

  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  let dx = event.clientX - centerX;
  let dy = event.clientY - centerY;

  const max = rect.width * 0.32;
  const length = Math.hypot(dx, dy);

  if (length > max) {
    dx = dx / length * max;
    dy = dy / length * max;
  }

  joystickInput.x = dx / max;
  joystickInput.y = dy / max;

  stick.style.transform = `translate(${dx}px, ${dy}px)`;
}

function resetStick() {
  joystickPointer = null;
  joystickInput = { x: 0, y: 0 };
  stick.style.transform = "translate(0, 0)";
}

joystick.addEventListener("pointerdown", event => {
  event.preventDefault();
  joystickPointer = event.pointerId;
  joystick.setPointerCapture(event.pointerId);
  moveStick(event);
});

joystick.addEventListener("pointermove", event => {
  if (event.pointerId === joystickPointer) moveStick(event);
});

joystick.addEventListener("pointerup", resetStick);
joystick.addEventListener("pointercancel", resetStick);

$("mobileAttack").addEventListener("pointerdown", event => {
  event.preventDefault();
  attack();
});

// ---------- Buttons ----------

document.querySelectorAll(".mode-card").forEach(card => {
  card.addEventListener("click", () => {
    setSelectedMode(card.dataset.mode);
  });
});

document.querySelectorAll(".character-card").forEach(card => {
  card.addEventListener("click", () => {
    setSelectedCharacter(card.dataset.character);
  });
});

$("startButton").addEventListener("click", startGame);

// ---------- Initialization ----------

setSelectedMode("survival");
setSelectedCharacter("warrior");
setupSettings();
showScreen("titleScreen");
