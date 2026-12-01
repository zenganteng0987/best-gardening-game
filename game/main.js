// main.js — titik masuk game: loop gambar, input mouse + keyboard,
// dan adegan siap-foto (?scene=cover|harvest|autumn|winter, ?palette=warm|cool).

import {
  createGarden, cropById, plantSeed, waterPlot, harvestPlot, buySeed,
  endDay, seasonOf, CROPS,
} from './garden.js';
import {
  PALETTES, LAYOUT, plotAt, plotRect, drawTopBar, drawCalendar, drawBeds,
  drawPanel, drawBottomBar, drawOverlays, drawCursorCan,
} from './ui.js';
import {
  unlockAudio, toggleMute, playPlant, playWater, playHarvest,
  playDay, playCoin, playError,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const paletteName = params.get('palette') === 'cool' ? 'cool' : 'warm';
const pal = PALETTES[paletteName];
const scene = params.get('scene') || '';

let garden = createGarden();

const ui = {
  tool: 'water',
  seed: 'tomat',
  toolRects: [],
  seedRects: [],
  endDayRect: null,
  panelBottom: 0,
};

const mouse = { x: 0, y: 0, inside: false };
let hoverPlot = -1;

function setPlot(index, cropId, progress, water) {
  const plot = garden.plots[index];
  plot.crop = cropId;
  plot.progress = progress;
  plot.water = water;
  plot.tilled = true;
}

function applyScene(name) {
  if (name === 'cover') {
    // Hari 6 Semi: semua tahap tumbuh terlihat sekaligus, kendi di tangan.
    garden.day = 6;
    garden.coins = 86;
    garden.weather = 'cerah';
    setPlot(0, 'tomat', 0.66, 80);
    setPlot(1, 'wortel', 1, 60);
    setPlot(2, 'labu', 0.4, 90);
    setPlot(3, 'stroberi', 0.75, 70);
    setPlot(4, 'tomat', 0.33, 50);
    setPlot(5, 'wortel', 0.5, 100);
    setPlot(6, 'bawang', 1, 40);
    garden.plots[7].tilled = true;
    garden.plots[7].water = 100;
    setPlot(8, 'stroberi', 0.25, 60);
    setPlot(9, 'labu', 0.8, 70);
    setPlot(10, 'tomat', 1, 55);
    garden.harvest = { wortel: 3, tomat: 2, stroberi: 0, bawang: 0, labu: 0 };
    garden.seeds = { wortel: 6, tomat: 4, stroberi: 3, bawang: 4, labu: 2 };
    ui.tool = 'water';
    ui.seed = 'tomat';
    garden.message = 'Hari 6 — musim Semi. Kendi air di tangan: klik bedengan untuk menyiram.';
  } else if (name === 'harvest') {
    // Hari 13 Panas: banyak tanaman siap panen, alat panen dipilih.
    garden.day = 13;
    garden.coins = 124;
    garden.weather = 'cerah';
    setPlot(0, 'tomat', 1, 40);
    setPlot(1, 'wortel', 1, 30);
    setPlot(2, 'stroberi', 1, 50);
    setPlot(3, 'labu', 0.6, 80);
    setPlot(4, 'tomat', 1, 35);
    setPlot(5, 'bawang', 0.5, 90);
    setPlot(6, 'wortel', 1, 25);
    setPlot(7, 'stroberi', 0.66, 70);
    setPlot(8, 'tomat', 0.5, 60);
    setPlot(9, 'labu', 0.4, 100);
    setPlot(10, 'bawang', 1, 45);
    garden.plots[11].tilled = true;
    garden.plots[11].water = 80;
    garden.harvest = { wortel: 5, tomat: 4, stroberi: 2, bawang: 1, labu: 0 };
    garden.seeds = { wortel: 4, tomat: 3, stroberi: 2, bawang: 5, labu: 3 };
    ui.tool = 'harvest';
    ui.seed = 'wortel';
    garden.message = 'Hari 13 — musim Panas. Tomat bonus musim! Klik tanaman berlabel SIAP PANEN.';
  } else if (name === 'autumn') {
    // Hari 19 Gugur: labu besar, stroberi muda, kendi di tangan.
    garden.day = 19;
    garden.coins = 142;
    garden.weather = 'berawan';
    setPlot(0, 'labu', 1, 50);
    setPlot(1, 'labu', 0.8, 90);
    setPlot(2, 'stroberi', 0.33, 60);
    setPlot(3, 'tomat', 0.66, 70);
    setPlot(4, 'bawang', 0.5, 100);
    setPlot(5, 'wortel', 1, 40);
    setPlot(6, 'labu', 0.6, 80);
    setPlot(7, 'stroberi', 0.75, 55);
    setPlot(8, 'tomat', 0.25, 90);
    setPlot(9, 'wortel', 0.5, 65);
    setPlot(10, 'bawang', 1, 35);
    garden.plots[11].tilled = true;
    garden.plots[11].water = 100;
    garden.harvest = { wortel: 6, tomat: 5, stroberi: 3, bawang: 2, labu: 1 };
    garden.seeds = { wortel: 3, tomat: 2, stroberi: 4, bawang: 3, labu: 1 };
    ui.tool = 'water';
    ui.seed = 'labu';
    garden.message = 'Hari 19 — musim Gugur. Labu bonus musim! Siram labu sebelum malam.';
  } else if (name === 'winter') {
    // Hari 26 Dingin: bawang jadi andalan, salju turun.
    garden.day = 26;
    garden.coins = 168;
    garden.weather = 'berawan';
    setPlot(0, 'bawang', 1, 45);
    setPlot(1, 'bawang', 0.75, 80);
    setPlot(2, 'tomat', 0.33, 60);
    setPlot(3, 'wortel', 0.5, 90);
    setPlot(4, 'bawang', 0.5, 70);
    setPlot(5, 'stroberi', 0.25, 100);
    setPlot(6, 'labu', 0.4, 85);
    setPlot(7, 'tomat', 1, 30);
    setPlot(8, 'bawang', 1, 40);
    setPlot(9, 'wortel', 1, 35);
    setPlot(10, 'stroberi', 0.5, 75);
    garden.plots[11].tilled = true;
    garden.plots[11].water = 90;
    garden.harvest = { wortel: 8, tomat: 6, stroberi: 4, bawang: 5, labu: 2 };
    garden.seeds = { wortel: 2, tomat: 1, stroberi: 2, bawang: 6, labu: 0 };
    ui.tool = 'plant';
    ui.seed = 'bawang';
    garden.message = 'Hari 26 — musim Dingin. Bawang bonus musim! Tanam bawang, 2 hari lagi.';
  }
}

function restart() {
  garden = createGarden();
  ui.tool = 'water';
  ui.seed = 'tomat';
  applyScene(scene);
}

function selectSeed(cropId) {
  ui.tool = 'plant';
  ui.seed = cropId;
  const crop = cropById(cropId);
  garden.message = `Benih ${crop.name} dipilih. Klik bedengan kosong untuk menanam (${crop.cost} koin sudah dibayar saat beli).`;
}

function applyToolToPlot(index) {
  if (ui.tool === 'plant') {
    if (plantSeed(garden, index, ui.seed)) playPlant();
    else playError();
  } else if (ui.tool === 'water') {
    waterPlot(garden, index);
    playWater();
  } else if (ui.tool === 'harvest') {
    if (harvestPlot(garden, index)) {
      playHarvest();
      playCoin();
    } else {
      garden.message = 'Belum siap panen — tunggu sampai bilah tumbuh penuh.';
      playError();
    }
  }
}

function inRect(x, y, r) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function handleClick(x, y) {
  unlockAudio();
  if (inRect(x, y, ui.endDayRect)) {
    if (garden.over) {
      restart();
    } else {
      endDay(garden);
      playDay();
    }
    return;
  }
  for (const tool of ui.toolRects) {
    if (inRect(x, y, tool)) {
      ui.tool = tool.id;
      if (tool.id === 'water') garden.message = 'Kendi air di tangan. Klik bedengan untuk menyiram.';
      if (tool.id === 'harvest') garden.message = 'Alat panen dipilih. Klik tanaman SIAP PANEN.';
      if (tool.id === 'plant') garden.message = `Benih ${cropById(ui.seed).name} dipilih. Klik bedengan kosong.`;
      return;
    }
  }
  for (const seed of ui.seedRects) {
    if (inRect(x, y, seed)) {
      if (x >= seed.buyX) {
        if (buySeed(garden, seed.id)) playCoin();
        else playError();
      } else {
        selectSeed(seed.id);
      }
      return;
    }
  }
  const plot = plotAt(x, y);
  if (plot >= 0) applyToolToPlot(plot);
}

function handleKey(event) {
  const key = event.key.toLowerCase();
  if (key === ' ') {
    event.preventDefault();
    if (garden.over) restart();
    else {
      endDay(garden);
      playDay();
    }
  } else if (key === 'w') {
    ui.tool = 'water';
    garden.message = 'Kendi air di tangan. Klik bedengan untuk menyiram.';
  } else if (key === 'h') {
    ui.tool = 'harvest';
    garden.message = 'Alat panen dipilih. Klik tanaman SIAP PANEN.';
  } else if (key === 'r') {
    restart();
  } else if (key === 'm') {
    const muted = toggleMute();
    garden.message = muted ? 'Suara mati.' : 'Suara hidup.';
  } else if (key >= '1' && key <= '5') {
    selectSeed(CROPS[Number(key) - 1].id);
  }
}

function drawSnowflakes() {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const flakes = [
    [120, 130], [300, 150], [520, 125], [760, 160], [880, 120],
    [180, 300], [420, 260], [640, 320], [820, 280], [240, 480],
    [480, 520], [700, 470], [860, 540], [120, 580], [560, 600],
  ];
  for (const [fx, fy] of flakes) {
    ctx.beginPath();
    ctx.arc(fx, fy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function render() {
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, 1280, 720);
  drawTopBar(ctx, pal, garden);
  drawCalendar(ctx, pal, garden);
  drawBeds(ctx, pal, garden, hoverPlot);
  drawPanel(ctx, pal, garden, ui);
  drawBottomBar(ctx, pal, garden, ui);
  drawOverlays(ctx, pal, garden);
  if (scene === 'winter') drawSnowflakes();
  drawCursorCan(ctx, pal, ui, mouse);
}

function frame() {
  render();
  requestAnimationFrame(frame);
}

canvas.addEventListener('mousemove', (event) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  mouse.x = (event.clientX - rect.left) * scaleX;
  mouse.y = (event.clientY - rect.top) * scaleY;
  mouse.inside = true;
  hoverPlot = plotAt(mouse.x, mouse.y);
});

canvas.addEventListener('mouseleave', () => {
  mouse.inside = false;
  hoverPlot = -1;
});

canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = (event.clientX - rect.left) * scaleX;
  const y = (event.clientY - rect.top) * scaleY;
  handleClick(x, y);
});

window.addEventListener('keydown', handleKey);

applyScene(scene);
requestAnimationFrame(frame);
