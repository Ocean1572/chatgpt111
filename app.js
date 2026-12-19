const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

const WIDTH = 1200;
const HEIGHT = 675;
const sceneImage = new Image();
let sceneImageReady = false;
sceneImage.addEventListener("load", () => { sceneImageReady = true; });
// Aseprite pixel scene is the base layer. Canvas sprites and interaction markers stay on top.
sceneImage.src = "./public/assets/scenes/changan-street-aseprite.png";
const colors = {
  paper: "#f2e6d7",
  ink: "#41332c",
  vermilion: "#a22b19",
  apricot: "#dda875",
  orange: "#d66805",
  celadon: "#c3ccc6",
  blue: "#4e6476",
  night: "#303448",
  gold: "#f2cc98",
};

const interactables = [
  {
    id: "workshop",
    name: "三彩作坊",
    title: "三彩腾空马",
    subtitle: "唐三彩匠人 · 周岚",
    type: "工坊互动",
    x: 214,
    y: 365,
    glyph: "↝",
    accent: "orange",
    quote: "马要有风，釉色才会醒。",
    description: "周岚把刚出窑的马俑放在木案上。杏陶色的马身托着一点青，像一笔尚未落下的长安风。",
    details: [
      ["灵感文物", "唐三彩马俑"],
      ["主色", "杏陶色 · 唐釉橙"],
      ["工艺", "低温铅釉 · 交错施釉"],
      ["可带走", "三彩腾空马摆件"],
    ],
    journal: "在火与土之间，看见一匹还在奔跑的马。",
  },
  {
    id: "poet",
    name: "曲江诗亭",
    title: "蓝釉驿骆",
    subtitle: "诗人 · 白居易",
    type: "人物互动",
    x: 630,
    y: 426,
    glyph: "墨",
    accent: "blue",
    quote: "长安的蓝，落在驿路尽头。",
    description: "白居易把一枚蓝釉骆驼推到你面前。他说远行的人总要留一件小物，替自己记住归来的方向。",
    details: [
      ["灵感文物", "蓝釉骆驼俑"],
      ["主色", "青瓷灰 · 靛灰蓝"],
      ["关键词", "驿路 · 归来"],
      ["可带走", "蓝釉驿骆纸镇"],
    ],
    journal: "一笔青瓷灰，写远行与归来。",
  },
  {
    id: "shop",
    name: "西博造物铺",
    title: "把长安带回今天",
    subtitle: "文创铺 · 西博造物",
    type: "文创互动",
    x: 975,
    y: 407,
    glyph: "印",
    accent: "vermilion",
    glyphClass: "seal-glyph",
    quote: "宣纸白留出空间，印泥朱只落在章上。",
    description: "掌柜把三件文创放在窗边，纸盒、绳结和灯影各自留白。你可以把一件喜欢的物件收进手札。",
    details: [
      ["系列", "西博造物 · 长安行记"],
      ["配色", "宣纸白 · 松烟墨 · 印泥朱"],
      ["印记", "朱红钤印版"],
      ["可带走", "三彩腾空马 / 蓝釉驿骆 / 小雁塔夜灯"],
    ],
    journal: "把展柜里的光，换成可以带走的小小线索。",
  },
  {
    id: "tower",
    name: "小雁塔灯台",
    title: "小雁塔夜灯",
    subtitle: "守灯人 · 阿窈",
    type: "夜游互动",
    x: 700,
    y: 523,
    glyph: "塔",
    accent: "gold",
    quote: "月亮落下来之前，先替它点一盏灯。",
    description: "阿窈在塔影旁整理灯芯。夜幕靛铺开以后，只有一点月灯金会沿着砖缝慢慢亮起来。",
    details: [
      ["灵感地标", "小雁塔"],
      ["主色", "夜幕靛 · 月灯金"],
      ["时辰", "戌时 · 入夜"],
      ["可带走", "小雁塔折光灯"],
    ],
    journal: "在夜色里留一盏灯，照着回坊的最后一段路。",
  },
];

const state = {
  keys: new Set(),
  player: { x: 514, y: 425, dir: "down", frame: 0, target: null },
  active: null,
  collected: new Set(),
  night: false,
  lastTime: performance.now(),
  toastTimer: null,
};

const modal = document.getElementById("interactionModal");
const backdrop = document.getElementById("modalBackdrop");
const modalTitle = document.getElementById("modalTitle");
const modalSubtitle = document.getElementById("modalSubtitle");
const modalKicker = document.getElementById("modalKicker");
const modalQuote = document.getElementById("modalQuote");
const modalDescription = document.getElementById("modalDescription");
const modalDetails = document.getElementById("modalDetails");
const modalArt = document.getElementById("modalArt");
const modalArtLabel = document.getElementById("modalArtLabel");
const modalArtGlyph = document.getElementById("modalArtGlyph");
const modalArtSeal = document.getElementById("modalArtSeal");
const collectButton = document.getElementById("collectButton");
const interactionPrompt = document.getElementById("interactionPrompt");
const promptText = document.getElementById("promptText");
const missionProgress = document.getElementById("missionProgress");
const missionCount = document.getElementById("missionCount");
const journalCount = document.getElementById("journalCount");
const drawerProgress = document.getElementById("drawerProgress");
const journalList = document.getElementById("journalList");
const journalDrawer = document.getElementById("journalDrawer");
const toast = document.getElementById("toast");
const playerState = document.getElementById("playerState");
const questLabel = document.getElementById("questLabel");
const canvasTime = document.getElementById("canvasTime");

const obstacles = [
  { x: 66, y: 262, w: 287, h: 115, r: 18 },
  { x: 778, y: 280, w: 355, h: 130, r: 18 },
  { x: 368, y: 294, w: 222, h: 114, r: 16 },
  { x: 1090, y: 402, w: 110, h: 116, r: 14 },
];

function rect(x, y, w, h, fill, stroke, lineWidth = 1) {
  ctx.fillStyle = fill;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, Math.round(w) - 1, Math.round(h) - 1);
  }
}

function polygon(points, fill, stroke, lineWidth = 1) {
  ctx.beginPath();
  points.forEach(([x, y], index) => index === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function text(value, x, y, fill, font, align = "left") {
  ctx.fillStyle = fill;
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(value, x, y);
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function drawSky() {
  const gradient = ctx.createLinearGradient(0, 0, 0, 385);
  if (state.night) {
    gradient.addColorStop(0, "#303448");
    gradient.addColorStop(0.65, "#5a5365");
    gradient.addColorStop(1, "#9d7e73");
  } else {
    gradient.addColorStop(0, "#dfc4a5");
    gradient.addColorStop(0.65, "#e6cdb3");
    gradient.addColorStop(1, "#c79a7a");
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.globalAlpha = state.night ? 0.22 : 0.18;
  for (let i = 0; i < 65; i += 1) {
    const x = (i * 173 + 37) % WIDTH;
    const y = (i * 47 + 29) % 370;
    const size = (i % 3) + 1;
    rect(x, y, size, size, state.night ? "#f2cc98" : "#fff5e4");
  }
  ctx.globalAlpha = 1;

  if (state.night) {
    ctx.fillStyle = "rgba(242, 204, 152, .9)";
    ctx.beginPath();
    ctx.arc(1004, 98, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#5a5365";
    ctx.beginPath();
    ctx.arc(1019, 87, 34, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = "rgba(242, 204, 152, .75)";
    ctx.beginPath();
    ctx.arc(1004, 98, 30, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMountains() {
  polygon([[0, 237], [115, 165], [204, 224], [310, 145], [405, 220], [517, 164], [658, 237]], state.night ? "#625565" : "#b18c7b");
  polygon([[505, 237], [625, 174], [735, 218], [848, 147], [1000, 232], [1110, 182], [1200, 225], [1200, 313], [505, 313]], state.night ? "#554b5b" : "#a98472");
  polygon([[0, 252], [117, 210], [208, 245], [337, 190], [444, 248], [589, 196], [721, 257], [848, 201], [1000, 248], [1127, 204], [1200, 250], [1200, 348], [0, 348]], state.night ? "#4e4554" : "#9e7867");
  ctx.globalAlpha = state.night ? .12 : .16;
  for (let x = 8; x < WIDTH; x += 24) rect(x, 277 + ((x * 7) % 20), 2, 2, state.night ? "#f2cc98" : "#f7e6d2");
  ctx.globalAlpha = 1;
}

function drawCityWall() {
  rect(0, 276, WIDTH, 70, state.night ? "#423b48" : "#77635a");
  rect(0, 281, WIDTH, 6, state.night ? "#62535d" : "#907566");
  for (let x = 10; x < WIDTH; x += 48) {
    rect(x, 290, 34, 5, state.night ? "#342f3a" : "#604d46");
    rect(x + 8, 311, 22, 5, state.night ? "#342f3a" : "#604d46");
    rect(x + 22, 334, 3, 9, state.night ? "#342f3a" : "#604d46");
  }
  rect(465, 276, 270, 70, state.night ? "#2d2b36" : "#5e4a43");
  polygon([[447, 286], [600, 208], [753, 286]], state.night ? "#303448" : "#41332c");
  polygon([[424, 286], [600, 194], [776, 286]], "rgba(242, 204, 152, .15)");
  rect(533, 303, 134, 43, state.night ? "#201f2b" : "#2d2421");
  rect(552, 309, 96, 37, state.night ? "#3d3140" : "#7b3c2d");
  rect(562, 315, 76, 31, state.night ? "#20202a" : "#312521");
  text("长安", 600, 263, state.night ? "#f2cc98" : "#f2e6d7", "18px XiboTitle, serif", "center");
}

function drawGround() {
  rect(0, 346, WIDTH, HEIGHT - 346, state.night ? "#60535a" : "#bc9676");
  ctx.globalAlpha = state.night ? .12 : .15;
  for (let i = 0; i < 160; i += 1) {
    const x = (i * 91 + 18) % WIDTH;
    const y = 353 + ((i * 47) % 309);
    rect(x, y, (i % 3) + 2, 1, state.night ? "#f2cc98" : "#6b5142");
  }
  ctx.globalAlpha = 1;
  rect(0, 362, WIDTH, 53, state.night ? "#3f404d" : "#8d7768");
  rect(0, 417, WIDTH, 27, state.night ? "#554a52" : "#a78670");
  rect(0, 442, WIDTH, 55, state.night ? "#3f404d" : "#8d7768");
  rect(0, 500, WIDTH, 14, state.night ? "#554a52" : "#a78670");
  for (let x = -25; x < WIDTH + 35; x += 68) {
    rect(x, 370, 44, 3, state.night ? "#565561" : "#ae907a");
    rect(x + 18, 452, 44, 3, state.night ? "#565561" : "#ae907a");
  }
  ctx.globalAlpha = 0.35;
  for (let y = 373; y < 490; y += 13) {
    for (let x = (y % 22) - 15; x < WIDTH; x += 44) rect(x, y, 2, 2, state.night ? "#d4a580" : "#f2e6d7");
  }
  ctx.globalAlpha = 1;
}

function drawRoof(x, y, width, color, trim) {
  polygon([[x - 16, y + 28], [x + width * .2, y - 13], [x + width * .5, y - 27], [x + width * .8, y - 13], [x + width + 16, y + 28]], color, trim, 2);
  rect(x + 8, y + 25, width - 16, 10, trim);
  for (let i = 0; i < 6; i += 1) rect(x + 18 + i * ((width - 36) / 6), y - 2 + i * 4, 2, 24, trim);
}

function drawBuilding(x, y, width, height, roof, wall, label, ink, seal = false) {
  rect(x + 10, y + 22, width - 20, height - 22, wall, "rgba(65,51,44,.6)", 2);
  drawRoof(x, y, width, roof, ink);
  rect(x + 26, y + 48, 21, height - 70, "rgba(65,51,44,.28)");
  rect(x + width - 47, y + 48, 21, height - 70, "rgba(65,51,44,.28)");
  rect(x + width / 2 - 24, y + height - 63, 48, 63, ink);
  rect(x + width / 2 - 17, y + height - 56, 34, 56, state.night ? "#292638" : "#9d6b4b");
  rect(x + width / 2 - 3, y + height - 48, 6, 48, roof);
  text(label, x + width / 2, y + 53, state.night ? "#f2cc98" : colors.paper, "17px XiboTitle, serif", "center");
  if (seal) { rect(x + width - 48, y + 43, 22, 28, colors.vermilion); text("印", x + width - 37, y + 57, colors.paper, "13px XiboTitle, serif", "center"); }
}

function drawLantern(x, y, glow = true) {
  if (glow) {
    const gradient = ctx.createRadialGradient(x, y, 3, x, y, 34);
    gradient.addColorStop(0, "rgba(242,204,152,.42)");
    gradient.addColorStop(1, "rgba(242,204,152,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(x - 35, y - 35, 70, 70);
  }
  rect(x - 4, y - 11, 8, 4, colors.ink);
  rect(x - 8, y - 7, 16, 19, state.night ? "#d27e45" : "#c8542f", colors.gold);
  rect(x - 5, y - 3, 10, 9, colors.gold);
  rect(x - 1, y + 12, 2, 8, colors.ink);
}

function drawTrees() {
  const tree = (x, y, scale = 1) => {
    rect(x - 4 * scale, y + 14 * scale, 8 * scale, 30 * scale, state.night ? "#362d31" : "#64463a");
    rect(x - 23 * scale, y - 4 * scale, 46 * scale, 24 * scale, state.night ? "#38454a" : "#526452");
    rect(x - 17 * scale, y - 18 * scale, 34 * scale, 26 * scale, state.night ? "#3f4e50" : "#65725a");
    rect(x - 8 * scale, y - 30 * scale, 16 * scale, 22 * scale, state.night ? "#4a5c5a" : "#788064");
  };
  tree(60, 390, 1.2); tree(1140, 382, 1.15); tree(412, 373, .82); tree(816, 389, .85); tree(403, 565, .7); tree(1062, 562, .8);
}

function drawTower() {
  const x = 635;
  const y = 510;
  rect(x - 42, y + 47, 84, 17, state.night ? "#3b303b" : "#725646");
  for (let i = 0; i < 6; i += 1) {
    const w = 54 - i * 7;
    const h = 10;
    rect(x - w / 2, y + 38 - i * 13, w, h, state.night ? "#6f5b5f" : "#9c765e", state.night ? "#302b38" : "#765543");
    polygon([[x - w / 2 - 4, y + 38 - i * 13], [x, y + 29 - i * 13], [x + w / 2 + 4, y + 38 - i * 13]], state.night ? "#303448" : "#55413b");
  }
  rect(x - 9, y - 40, 18, 30, state.night ? "#584b59" : "#b58d6b");
  polygon([[x - 17, y - 39], [x, y - 54], [x + 17, y - 39]], state.night ? "#303448" : "#55413b");
  text("小雁塔", x, y + 78, state.night ? "#f2cc98" : colors.ink, "14px XiboTitle, serif", "center");
}

function drawStreetProps() {
  drawLantern(396, 366, true); drawLantern(794, 366, true); drawLantern(435, 496, false); drawLantern(836, 495, true);
  // low market tables
  rect(374, 390, 66, 7, state.night ? "#44363a" : "#62483d"); rect(384, 397, 6, 34, state.night ? "#44363a" : "#62483d"); rect(424, 397, 6, 34, state.night ? "#44363a" : "#62483d");
  rect(796, 390, 54, 7, state.night ? "#44363a" : "#62483d"); rect(806, 397, 6, 34, state.night ? "#44363a" : "#62483d"); rect(838, 397, 6, 34, state.night ? "#44363a" : "#62483d");
  for (let i = 0; i < 5; i += 1) { rect(382 + i * 12, 373 - (i % 2) * 4, 7, 12, [colors.orange, colors.celadon, colors.gold, colors.vermilion, colors.blue][i]); }
}

function drawHotspot(item) {
  const pulse = 1 + Math.sin(performance.now() / 360 + item.x) * 0.08;
  const active = state.active?.id === item.id;
  ctx.save();
  ctx.globalAlpha = active ? .85 : .55;
  ctx.strokeStyle = item.accent === "orange" ? colors.orange : item.accent === "blue" ? colors.blue : item.accent === "gold" ? colors.gold : colors.vermilion;
  ctx.lineWidth = active ? 3 : 2;
  ctx.beginPath();
  ctx.arc(item.x, item.y - 40, 18 * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = active ? .22 : .12;
  ctx.beginPath();
  ctx.arc(item.x, item.y - 40, 30 * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  rect(item.x - 11, item.y - 51, 22, 22, item.accent === "orange" ? colors.orange : item.accent === "blue" ? colors.blue : item.accent === "gold" ? colors.gold : colors.vermilion);
  text(item.glyph, item.x, item.y - 40, item.accent === "gold" ? colors.ink : colors.paper, "14px XiboTitle, serif", "center");
  if (active || state.collected.has(item.id)) {
    const label = state.collected.has(item.id) ? "已收进手札" : item.name;
    rect(item.x - 55, item.y - 78, 110, 19, "rgba(48,52,72,.88)");
    text(label, item.x, item.y - 68, state.collected.has(item.id) ? colors.gold : colors.paper, "10px XiboBody, sans-serif", "center");
  }
}

function drawNpc(item) {
  const bob = Math.sin(performance.now() / 420 + item.x) > 0 ? 1 : 0;
  const base = item.y + bob;
  const palette = item.id === "workshop" ? { coat: "#ba5831", trim: "#f2cc98", hair: "#2d2522" } : item.id === "poet" ? { coat: "#4e6476", trim: "#c3ccc6", hair: "#2c2830" } : item.id === "shop" ? { coat: "#8d4330", trim: "#f2e6d7", hair: "#282426" } : { coat: "#303448", trim: "#f2cc98", hair: "#25222b" };
  rect(item.x - 10, base - 16, 20, 27, palette.coat);
  rect(item.x - 7, base - 4, 14, 18, palette.trim);
  rect(item.x - 7, base - 31, 14, 15, "#d49e78");
  rect(item.x - 10, base - 37, 20, 6, palette.hair);
  rect(item.x - 9, base + 12, 6, 11, palette.hair); rect(item.x + 3, base + 12, 6, 11, palette.hair);
  rect(item.x - 14, base - 14, 6, 15, palette.coat); rect(item.x + 8, base - 14, 6, 15, palette.coat);
  if (item.id === "workshop") rect(item.x + 13, base - 28, 5, 23, colors.orange);
  if (item.id === "poet") rect(item.x - 20, base - 24, 8, 23, palette.trim);
  if (item.id === "shop") rect(item.x + 13, base - 14, 8, 9, colors.vermilion);
  if (item.id === "tower") drawLantern(item.x + 17, base - 10, true);
}

function drawPlayer() {
  const { x, y, dir, frame } = state.player;
  const bob = Math.sin(frame * 0.22) * (state.keys.size ? 1.5 : 0);
  const cloak = state.night ? "#a22b19" : "#9c3b29";
  const trim = state.night ? "#f2cc98" : "#f2e6d7";
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y + bob));
  if (dir === "left") ctx.scale(-1, 1);
  rect(-10, -26, 20, 16, "#d49e78");
  rect(-13, -31, 26, 7, colors.ink);
  rect(-5, -19, 10, 5, colors.ink);
  polygon([[-17, -8], [17, -8], [21, 25], [0, 31], [-21, 25]], cloak, "rgba(65,51,44,.75)", 2);
  rect(-12, 0, 7, 23, trim); rect(5, 0, 7, 23, trim);
  rect(-21, 22, 13, 6, colors.ink); rect(8, 22, 13, 6, colors.ink);
  rect(16, -1, 6, 16, colors.orange);
  if (dir === "up") { rect(-8, -26, 16, 11, colors.ink); rect(-4, -16, 8, 4, cloak); }
  ctx.restore();
}

function drawScene() {
  if (sceneImageReady) {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    ctx.drawImage(sceneImage, 0, 0, WIDTH, HEIGHT);
  } else {
    drawSky();
    drawMountains();
    drawCityWall();
    drawGround();
    drawBuilding(66, 151, 287, 119, state.night ? "#6b463c" : "#b9663b", state.night ? "#6c5d60" : "#d29a6a", "三彩作坊", colors.ink);
    drawBuilding(851, 149, 286, 123, state.night ? "#303448" : "#4e6476", state.night ? "#514e5c" : "#b4a190", "西博造物铺", state.night ? colors.gold : colors.ink, true);
    drawBuilding(83, 483, 275, 108, state.night ? "#48595a" : "#718679", state.night ? "#5a625e" : "#b4b9a7", "曲江茶肆", colors.ink);
    drawTower();
    drawTrees();
    drawStreetProps();
  }
  interactables.forEach(drawNpc);
  interactables.forEach(drawHotspot);
  drawPlayer();
  if (state.night) {
    ctx.fillStyle = "rgba(25, 26, 45, .22)";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    interactables.forEach((item) => drawLantern(item.x, item.y - 45, true));
  }
}

function circleBlocked(x, y, radius = 14) {
  return obstacles.some((obstacle) => {
    const nearestX = Math.max(obstacle.x, Math.min(x, obstacle.x + obstacle.w));
    const nearestY = Math.max(obstacle.y, Math.min(y, obstacle.y + obstacle.h));
    return Math.hypot(x - nearestX, y - nearestY) < radius;
  });
}

function updateMovement(delta) {
  const directions = { ArrowUp: [0, -1, "up"], w: [0, -1, "up"], W: [0, -1, "up"], ArrowDown: [0, 1, "down"], s: [0, 1, "down"], S: [0, 1, "down"], ArrowLeft: [-1, 0, "left"], a: [-1, 0, "left"], A: [-1, 0, "left"], ArrowRight: [1, 0, "right"], d: [1, 0, "right"], D: [1, 0, "right"] };
  let dx = 0; let dy = 0; let dir = state.player.dir;
  for (const [key, value] of Object.entries(directions)) {
    if (state.keys.has(key)) { dx += value[0]; dy += value[1]; dir = value[2]; }
  }
  if (state.player.target && !dx && !dy) {
    const diffX = state.player.target.x - state.player.x;
    const diffY = state.player.target.y - state.player.y;
    if (Math.hypot(diffX, diffY) > 8) { dx = diffX; dy = diffY; dir = Math.abs(diffX) > Math.abs(diffY) ? (diffX > 0 ? "right" : "left") : (diffY > 0 ? "down" : "up"); }
    else state.player.target = null;
  } else if (dx || dy) state.player.target = null;
  if (!dx && !dy) return;
  const magnitude = Math.hypot(dx, dy) || 1;
  const speed = 145 * (delta / 1000);
  const nextX = Math.max(36, Math.min(WIDTH - 36, state.player.x + dx / magnitude * speed));
  const nextY = Math.max(350, Math.min(HEIGHT - 35, state.player.y + dy / magnitude * speed));
  if (!circleBlocked(nextX, state.player.y)) state.player.x = nextX;
  if (!circleBlocked(state.player.x, nextY)) state.player.y = nextY;
  state.player.dir = dir;
  state.player.frame += delta / 16;
}

function updateActive() {
  const nearby = interactables
    .map((item) => ({ item, distance: distance(state.player, item) }))
    .sort((a, b) => a.distance - b.distance)[0];
  state.active = nearby && nearby.distance < 98 ? nearby.item : null;
  if (state.active) {
    promptText.textContent = `与「${state.active.name}」互动`;
    interactionPrompt.classList.add("is-visible");
    playerState.textContent = `靠近 · ${state.active.name}`;
  } else {
    promptText.textContent = "靠近发光的印记，开始对话";
    interactionPrompt.classList.remove("is-visible");
    playerState.textContent = "自由漫游中";
  }
}

function openInteraction(id = state.active?.id) {
  const item = interactables.find((entry) => entry.id === id);
  if (!item) { showToast("走近发光的印记，再按 E 互动"); return; }
  state.active = item;
  modalTitle.textContent = item.title;
  modalSubtitle.textContent = item.subtitle;
  modalKicker.textContent = item.type.toUpperCase();
  modalQuote.textContent = `“${item.quote}”`;
  modalDescription.textContent = item.description;
  modalArtLabel.textContent = item.name;
  modalArtGlyph.textContent = item.glyph;
  modalArtSeal.textContent = item.id === "shop" ? "西博" : item.id === "tower" ? "夜灯" : "唐物";
  modalDetails.innerHTML = item.details.map(([label, value]) => `<div class="detail-item"><small>${label}</small><b>${value}</b></div>`).join("");
  modalArt.style.background = item.id === "shop" ? "linear-gradient(150deg, rgba(48,52,72,.38), rgba(162,43,25,.58)), url('./public/assets/product-lifestyle.png') center / cover" : item.accent === "blue" ? "linear-gradient(150deg, #93a59e, #4e6476)" : item.accent === "gold" ? "linear-gradient(150deg, #303448, #5c5363)" : item.accent === "vermilion" ? "linear-gradient(150deg, #765147, #a22b19)" : "linear-gradient(150deg, #dda875, #735044)";
  modalArtGlyph.style.color = item.accent === "blue" ? colors.blue : item.accent === "gold" ? colors.gold : item.accent === "vermilion" ? colors.paper : colors.orange;
  collectButton.textContent = state.collected.has(item.id) ? "已在手札中" : "收进手札";
  collectButton.disabled = state.collected.has(item.id);
  modal.hidden = false;
  backdrop.hidden = false;
  document.body.classList.add("is-modal-open");
  requestAnimationFrame(() => document.getElementById("continueButton")?.focus());
}

function closeInteraction() {
  modal.hidden = true;
  backdrop.hidden = true;
  document.body.classList.remove("is-modal-open");
}

function collectActive() {
  const item = state.active;
  if (!item) return;
  if (!state.collected.has(item.id)) {
    state.collected.add(item.id);
    updateJournal();
    showToast(`已将「${item.title}」收进手札`);
    collectButton.textContent = "已在手札中";
    collectButton.disabled = true;
  }
}

function updateJournal() {
  const count = state.collected.size;
  journalCount.textContent = String(count);
  missionCount.textContent = `${count} / 4 已发现`;
  drawerProgress.textContent = `${count} / 4`;
  missionProgress.style.width = `${count / 4 * 100}%`;
  questLabel.innerHTML = count === interactables.length ? "<span>完成</span> 长安旧物已入手札" : `<span>寻迹</span> 找到${interactables.length - count}件旧物的守护人`;
  renderJournal();
}

function renderJournal() {
  if (!state.collected.size) {
    journalList.innerHTML = `<div class="journal-empty">手札还是空的。<br />沿着街巷走走，靠近发光的印记开始一段对话。</div>`;
    return;
  }
  journalList.innerHTML = interactables.filter((item) => state.collected.has(item.id)).map((item) => `<article class="journal-item"><div class="journal-item-visual">${item.glyph}</div><div><h3>${item.title}</h3><p>${item.journal}</p></div><span class="journal-item-check">✓</span></article>`).join("");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2500);
}

function updateClock() {
  const minutes = 20 + Math.floor((performance.now() / 1000) % 40);
  const hour = 16 + (minutes >= 40 ? 1 : 0);
  canvasTime.textContent = state.night ? "戌时 · 19:10" : `申时 · ${hour}:${String(minutes % 60).padStart(2, "0")}`;
}

function loop(now) {
  const delta = Math.min(42, now - state.lastTime);
  state.lastTime = now;
  updateMovement(delta);
  updateActive();
  drawScene();
  updateClock();
  requestAnimationFrame(loop);
}

function toggleJournal(open) {
  const willOpen = open ?? !journalDrawer.classList.contains("is-open");
  journalDrawer.classList.toggle("is-open", willOpen);
  journalDrawer.setAttribute("aria-hidden", String(!willOpen));
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return { x: (event.clientX - rect.left) / rect.width * WIDTH, y: (event.clientY - rect.top) / rect.height * HEIGHT };
}

canvas.addEventListener("click", (event) => {
  const point = canvasPoint(event);
  const target = interactables.find((item) => Math.hypot(item.x - point.x, (item.y - 40) - point.y) < 42);
  if (target && distance(state.player, target) < 125) openInteraction(target.id);
  else {
    state.player.target = { x: point.x, y: Math.max(350, point.y) };
    showToast("沿着路面走近发光的印记");
  }
});

window.addEventListener("keydown", (event) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(event.key)) event.preventDefault();
  if (event.key === "Escape") { closeInteraction(); toggleJournal(false); return; }
  if (event.key === "e" || event.key === "E" || event.key === " ") { if (!modal.hidden) return; openInteraction(); return; }
  state.keys.add(event.key);
});

window.addEventListener("keyup", (event) => state.keys.delete(event.key));

document.getElementById("nightToggle").addEventListener("click", (event) => {
  state.night = !state.night;
  event.currentTarget.setAttribute("aria-pressed", String(state.night));
  showToast(state.night ? "夜幕落下，月灯已亮" : "日色回到西市十字街");
});
document.getElementById("journalToggle").addEventListener("click", () => toggleJournal(true));
document.getElementById("journalClose").addEventListener("click", () => toggleJournal(false));
document.getElementById("modalClose").addEventListener("click", closeInteraction);
document.getElementById("continueButton").addEventListener("click", closeInteraction);
backdrop.addEventListener("click", closeInteraction);
collectButton.addEventListener("click", collectActive);

document.querySelectorAll("[data-target]").forEach((button) => {
  button.addEventListener("click", () => {
    const id = button.dataset.target;
    const item = interactables.find((entry) => entry.id === id);
    if (!item) return;
    document.querySelectorAll(".landmark-chip").forEach((chip) => chip.classList.toggle("is-selected", chip.dataset.target === id));
    state.player.target = { x: item.x - 70, y: item.y + 46 };
    showToast(`正在前往「${item.name}」`);
  });
});

renderJournal();
requestAnimationFrame(loop);
