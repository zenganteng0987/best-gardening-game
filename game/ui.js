// ui.js — semua gambar di layar: kalender musim, bedengan, tanaman, panel benih,
// inventory panen, kendi air di tangan, dan tombol. Tidak ada logika aturan di sini.

import { CROPS, SEASONS, COLS, ROWS, cropById, plotStage, isReady, seasonOf, seasonDay, sellValue, TARGET_COINS } from './garden.js';

export const PALETTES = {
  warm: {
    bg: '#fdf3d8', panel: '#fffaf0', panelEdge: '#d9c39a', ink: '#3d2b1a', muted: '#8a6d4b',
    grass: '#8fbf5a', grassDark: '#7aab48', soil: '#8a5a33', soilWet: '#6e4525',
    soilDry: '#a9805a', topBar: '#4c7a3d', topInk: '#ffffff', accent: '#e07b39',
  },
  cool: {
    bg: '#e8f3ec', panel: '#f4faf6', panelEdge: '#a9c8b4', ink: '#1e3a2a', muted: '#5f7d6b',
    grass: '#5da87a', grassDark: '#4c9468', soil: '#6b4a2f', soilWet: '#54371f',
    soilDry: '#97795c', topBar: '#2e6b4f', topInk: '#ffffff', accent: '#2e8b6a',
  },
};

export const LAYOUT = {
  plotX: 28, plotY: 116, plotW: 196, plotH: 148, plotGapX: 14, plotGapY: 10,
  panelX: 908, panelW: 344, panelY: 108,
  bottomY: 648,
};

export function plotRect(index) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  return {
    x: LAYOUT.plotX + col * (LAYOUT.plotW + LAYOUT.plotGapX),
    y: LAYOUT.plotY + row * (LAYOUT.plotH + LAYOUT.plotGapY),
    w: LAYOUT.plotW,
    h: LAYOUT.plotH,
  };
}

export function plotAt(x, y) {
  for (let i = 0; i < COLS * ROWS; i++) {
    const r = plotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawTopBar(ctx, pal, garden) {
  ctx.fillStyle = pal.topBar;
  ctx.fillRect(0, 0, 1280, 60);
  ctx.fillStyle = pal.topInk;
  ctx.font = 'bold 26px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('KEBUN MUSIM', 24, 31);
  ctx.font = '13px Verdana, sans-serif';
  ctx.fillText('Taman Empat Musim', 24, 50);
  const season = seasonOf(Math.min(garden.day, 28));
  ctx.font = 'bold 20px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Hari ${garden.day} / 28  ·  Musim ${season.name}`, 640, 26);
  ctx.font = '13px Verdana, sans-serif';
  ctx.fillText(`Cuaca: ${garden.weather}  ·  Target: ${TARGET_COINS} koin`, 640, 48);
  ctx.textAlign = 'right';
  ctx.font = 'bold 22px Verdana, sans-serif';
  ctx.fillText(`${garden.coins} koin`, 1256, 26);
  ctx.font = '13px Verdana, sans-serif';
  ctx.fillText('Klik bedengan: tanam / siram / panen', 1256, 48);
  ctx.textAlign = 'left';
}

export function drawCalendar(ctx, pal, garden) {
  ctx.fillStyle = pal.panel;
  roundRect(ctx, 24, 66, 856, 38, 8);
  ctx.fill();
  ctx.strokeStyle = pal.panelEdge;
  ctx.stroke();
  ctx.font = 'bold 11px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  let x = 34;
  for (const season of SEASONS) {
    ctx.fillStyle = season.color;
    ctx.fillRect(x, 74, 10, 10);
    ctx.fillStyle = pal.ink;
    ctx.fillText(season.name, x + 14, 79);
    x += 62;
  }
  const cellW = 19;
  const startX = 300;
  for (let d = 1; d <= 28; d++) {
    const cx = startX + (d - 1) * cellW;
    const s = seasonOf(d);
    ctx.fillStyle = d === garden.day ? '#d7263d' : s.color;
    roundRect(ctx, cx, 73, 16, 22, 3);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), cx + 8, 84);
  }
  ctx.textAlign = 'left';
}

export function drawPlant(ctx, crop, stage, cx, baseY, size) {
  const s = size / 60;
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(s, s);
  if (stage === 0) {
    // Kecambah: dua daun kecil
    ctx.strokeStyle = '#2f7d32';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -12); ctx.stroke();
    ctx.fillStyle = '#66bb6a';
    ctx.beginPath(); ctx.ellipse(-6, -12, 7, 4, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(6, -12, 7, 4, 0.6, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 1) {
    // Semak muda
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy, r] of [[-10, -8, 9], [0, -14, 11], [10, -8, 9], [-5, -4, 8], [5, -4, 8]]) {
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#2f7d32';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -10); ctx.stroke();
  } else if (stage === 2) {
    // Semak besar, buah muda
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy, r] of [[-14, -10, 11], [0, -18, 13], [14, -10, 11], [-8, -4, 10], [8, -4, 10], [0, -6, 11]]) {
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    ctx.globalAlpha = 0.85;
    for (const [dx, dy] of [[-9, -12], [8, -14], [0, -8]]) {
      ctx.beginPath(); ctx.arc(dx, dy, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else {
    // Siap panen: buah besar, berkilau
    if (crop.id === 'labu') {
      ctx.fillStyle = crop.leaf;
      ctx.beginPath(); ctx.ellipse(-16, -6, 14, 6, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(16, -6, 14, 6, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.ellipse(0, -12, 20, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#bf5b00';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-8, -24); ctx.quadraticCurveTo(-8, -12, -8, 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, -24); ctx.quadraticCurveTo(8, -12, 8, 2); ctx.stroke();
      ctx.fillStyle = '#fff3e0';
      ctx.beginPath(); ctx.ellipse(-7, -17, 4, 3, -0.5, 0, Math.PI * 2); ctx.fill();
    } else if (crop.id === 'wortel') {
      ctx.fillStyle = crop.leaf;
      for (const dx of [-12, -4, 4, 12]) {
        ctx.beginPath(); ctx.moveTo(dx, -4); ctx.quadraticCurveTo(dx - 3, -20, dx + 2, -26); ctx.quadraticCurveTo(dx + 6, -14, dx, -4); ctx.fill();
      }
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.moveTo(-9, -2); ctx.lineTo(9, -2); ctx.lineTo(0, 14); ctx.closePath(); ctx.fill();
    } else if (crop.id === 'bawang') {
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 3;
      for (const dx of [-10, 0, 10]) {
        ctx.beginPath(); ctx.moveTo(dx, 0); ctx.quadraticCurveTo(dx, -18, dx + 4, -26); ctx.stroke();
      }
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.ellipse(-6, -2, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(7, -2, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = crop.leaf;
      for (const [dx, dy, r] of [[-14, -10, 11], [0, -18, 13], [14, -10, 11], [-8, -4, 10], [8, -4, 10]]) {
        ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = crop.fruit;
      for (const [dx, dy, r] of [[-10, -12, 6], [9, -14, 6], [0, -8, 6], [-2, -18, 5]]) {
        ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath(); ctx.arc(-12, -14, 2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(7, -16, 2, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

export function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt || 0);
  ctx.scale(scale, scale);
  // Badan kendi
  ctx.fillStyle = '#5b8dd9';
  roundRect(ctx, -16, -14, 32, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#4a7bc2';
  ctx.fillRect(-16, -14, 32, 6);
  // Gagang
  ctx.strokeStyle = '#3d6aa8';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-14, -10); ctx.quadraticCurveTo(-28, -12, -26, 2); ctx.stroke();
  // Moncong
  ctx.strokeStyle = '#4a7bc2';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(14, -6); ctx.lineTo(28, -14); ctx.stroke();
  ctx.fillStyle = '#7fb3d5';
  ctx.beginPath(); ctx.arc(29, -15, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawGardener(ctx, pal, x, y, holdingCan) {
  // Pekebun kecil memegang kendi air di sudut kebun
  ctx.save();
  ctx.translate(x, y);
  // Kaki dan badan
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(-9, -22, 18, 22);
  ctx.fillStyle = '#8d6e63';
  ctx.fillRect(-9, -22, 18, 8);
  // Kepala + topi jerami
  ctx.fillStyle = '#ffcc9e';
  ctx.beginPath(); ctx.arc(0, -32, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath(); ctx.ellipse(0, -40, 17, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-8, -50, 16, 10);
  // Lengan ke kendi
  ctx.strokeStyle = '#5d4037';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(6, -18); ctx.lineTo(22, -8); ctx.stroke();
  if (holdingCan) drawWateringCan(ctx, 30, -6, 0.9, -0.25);
  ctx.restore();
}

export function drawBeds(ctx, pal, garden, hoverPlot) {
  ctx.fillStyle = pal.grass;
  roundRect(ctx, 16, 108, 876, 528, 12);
  ctx.fill();
  ctx.fillStyle = pal.grassDark;
  for (let i = 0; i < 40; i++) {
    const gx = 24 + ((i * 53) % 840);
    const gy = 116 + ((i * 37) % 500);
    ctx.beginPath(); ctx.arc(gx, gy, 3, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < COLS * ROWS; i++) {
    const r = plotRect(i);
    const plot = garden.plots[i];
    const wet = plot.water >= 60;
    ctx.fillStyle = wet ? pal.soilWet : plot.tilled ? pal.soil : pal.soilDry;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = i === hoverPlot ? '#ffd54f' : 'rgba(0,0,0,0.25)';
    ctx.lineWidth = i === hoverPlot ? 4 : 2;
    ctx.stroke();
    // Garis garu
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let g = 1; g <= 3; g++) {
      ctx.beginPath();
      ctx.moveTo(r.x + 14, r.y + (g * r.h) / 4);
      ctx.lineTo(r.x + r.w - 14, r.y + (g * r.h) / 4);
      ctx.stroke();
    }
    // Tetes air = tanah basah
    if (wet) {
      ctx.fillStyle = '#4fc3f7';
      for (const [dx, dy] of [[20, 18], [r.w - 26, 22], [30, r.h - 20]]) {
        ctx.beginPath(); ctx.arc(r.x + dx, r.y + dy, 4, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (plot.crop) {
      const crop = cropById(plot.crop);
      const stage = plotStage(plot);
      drawPlant(ctx, crop, stage, r.x + r.w / 2, r.y + r.h - 34, 78);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(crop.name, r.x + r.w / 2, r.y + 22);
      ctx.font = '11px Verdana, sans-serif';
      if (isReady(plot)) {
        ctx.fillStyle = '#ffd54f';
        roundRect(ctx, r.x + r.w / 2 - 52, r.y + r.h - 28, 104, 20, 10);
        ctx.fill();
        ctx.fillStyle = '#5d4037';
        ctx.fillText('SIAP PANEN!', r.x + r.w / 2, r.y + r.h - 14);
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        const left = Math.ceil((1 - plot.progress) * crop.days);
        ctx.fillText(`panen ${left} hari lagi`, r.x + r.w / 2, r.y + r.h - 14);
      }
      // Bilah tumbuh
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(r.x + 16, r.y + r.h - 8, r.w - 32, 5);
      ctx.fillStyle = '#8bc34a';
      ctx.fillRect(r.x + 16, r.y + r.h - 8, (r.w - 32) * plot.progress, 5);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.font = '12px Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(plot.tilled ? 'Bedengan kosong — siap tanam' : 'Klik: gemburkan + siram', r.x + r.w / 2, r.y + r.h / 2);
    }
  }
  ctx.textAlign = 'left';
  drawGardener(ctx, pal, 60, 630, true);
  ctx.fillStyle = pal.ink;
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.fillText('Mira si pekebun — kendi air selalu di tangan', 96, 626);
}

export function drawPanel(ctx, pal, garden, ui) {
  const x = LAYOUT.panelX;
  const w = LAYOUT.panelW;
  ctx.fillStyle = pal.panel;
  roundRect(ctx, x, LAYOUT.panelY, w, 528, 12);
  ctx.fill();
  ctx.strokeStyle = pal.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  let y = LAYOUT.panelY + 12;
  ctx.fillStyle = pal.ink;
  ctx.font = 'bold 15px Verdana, sans-serif';
  ctx.fillText('Alat', x + 16, y + 8);
  y += 30;
  const tools = [
    { id: 'plant', label: 'Tanam benih', key: '1–5' },
    { id: 'water', label: 'Kendi air — siram', key: 'W' },
    { id: 'harvest', label: 'Panen', key: 'H' },
  ];
  ui.toolRects = [];
  for (const tool of tools) {
    const active = ui.tool === tool.id;
    ctx.fillStyle = active ? pal.accent : '#efe6d2';
    roundRect(ctx, x + 14, y, w - 28, 32, 8);
    ctx.fill();
    if (active) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke(); }
    if (tool.id === 'water') drawWateringCan(ctx, x + 36, y + 16, 0.7, -0.2);
    ctx.fillStyle = active ? '#ffffff' : pal.ink;
    ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.fillText(tool.label, x + (tool.id === 'water' ? 58 : 30), y + 17);
    ctx.font = '11px Verdana, sans-serif';
    ctx.fillStyle = active ? '#ffe0c2' : pal.muted;
    ctx.textAlign = 'right';
    ctx.fillText(tool.key, x + w - 26, y + 17);
    ctx.textAlign = 'left';
    ui.toolRects.push({ id: tool.id, x: x + 14, y, w: w - 28, h: 32 });
    y += 38;
  }
  // Benih
  y += 4;
  ctx.fillStyle = pal.ink;
  ctx.font = 'bold 15px Verdana, sans-serif';
  ctx.fillText('Benih — klik untuk memilih, lalu klik bedengan', x + 16, y + 8);
  y += 28;
  ui.seedRects = [];
  for (const crop of CROPS) {
    const count = garden.seeds[crop.id] || 0;
    const selected = ui.tool === 'plant' && ui.seed === crop.id;
    ctx.fillStyle = selected ? '#e8f5e9' : '#f7f1e3';
    roundRect(ctx, x + 14, y, w - 28, 40, 8);
    ctx.fill();
    if (selected) { ctx.strokeStyle = '#43a047'; ctx.lineWidth = 2; ctx.stroke(); }
    drawPlant(ctx, crop, 3, x + 38, y + 30, 34);
    ctx.fillStyle = pal.ink;
    ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.fillText(crop.name, x + 62, y + 15);
    ctx.font = '11px Verdana, sans-serif';
    ctx.fillStyle = pal.muted;
    ctx.fillText(`${crop.days} hari · ${crop.cost} koin · jual ${crop.value}`, x + 62, y + 31);
    ctx.fillStyle = crop.best === seasonOf(garden.day).id ? '#d7263d' : pal.muted;
    ctx.font = 'bold 11px Verdana, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`x${count}  ${crop.best === seasonOf(garden.day).id ? '★ musim ini!' : ''}`, x + w - 26, y + 15);
    ctx.textAlign = 'left';
    ctx.fillStyle = pal.accent;
    ctx.font = 'bold 11px Verdana, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`+ Beli ${crop.cost}`, x + w - 26, y + 31);
    ctx.textAlign = 'left';
    ui.seedRects.push({ id: crop.id, x: x + 14, y, w: w - 28, h: 40, buyX: x + w - 90 });
    y += 42;
  }
  // Panen
  y += 2;
  ctx.fillStyle = pal.ink;
  ctx.font = 'bold 15px Verdana, sans-serif';
  ctx.fillText('Panen tersimpan', x + 16, y + 8);
  y += 28;
  const totalHarvest = CROPS.reduce((n, c) => n + (garden.harvest[c.id] || 0), 0);
  if (totalHarvest === 0) {
    ctx.fillStyle = pal.muted;
    ctx.font = '12px Verdana, sans-serif';
    ctx.fillText('Belum ada panen. Tanaman siap panen langsung terjual.', x + 16, y + 10);
    y += 20;
  } else {
    // Satu ringkasan rapat (bukan baris per jenis) supaya kotak bonus musim
    // di bawahnya selalu muat, berapa pun jenis panennya.
    const bits = CROPS.filter((c) => (garden.harvest[c.id] || 0) > 0)
      .map((c) => `${c.name} x${garden.harvest[c.id]}`);
    ctx.fillStyle = pal.ink;
    ctx.font = '13px Verdana, sans-serif';
    const lines = [];
    let line = '';
    for (const bit of bits) {
      const trial = line ? `${line}  ·  ${bit}` : bit;
      if (ctx.measureText(trial).width > w - 60 && line) {
        lines.push(line);
        line = bit;
      } else {
        line = trial;
      }
    }
    if (line) lines.push(line);
    for (const ln of lines.slice(0, 2)) {
      ctx.fillText(ln, x + 16, y + 12);
      y += 18;
    }
    if (lines.length > 2) {
      ctx.fillStyle = pal.muted;
      ctx.font = '11px Verdana, sans-serif';
      ctx.fillText(`+ ${lines.length - 2} baris lagi`, x + 16, y + 12);
      y += 18;
    }
  }
  // Bonus musim: posisi tetap di bawah panel supaya selalu terlihat.
  y = LAYOUT.panelY + 528 - 48;
  // Bonus musim
  const season = seasonOf(garden.day);
  ctx.fillStyle = season.color;
  roundRect(ctx, x + 14, y + 4, w - 28, 36, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.fillText(`Bonus musim ${season.name}:`, x + 26, y + 18);
  ctx.font = '12px Verdana, sans-serif';
  const best = CROPS.filter((c) => c.best === season.id).map((c) => c.name).join(' & ');
  ctx.fillText(`${best} dijual +50% hari ini`, x + 26, y + 33);
  ui.panelBottom = y + 48;
}

export function drawBottomBar(ctx, pal, garden, ui) {
  ctx.fillStyle = pal.panel;
  roundRect(ctx, 16, LAYOUT.bottomY, 1248, 60, 10);
  ctx.fill();
  ctx.strokeStyle = pal.panelEdge;
  ctx.stroke();
  ctx.fillStyle = pal.ink;
  ctx.font = '13px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(garden.message, 32, LAYOUT.bottomY + 18, 900);
  ctx.fillStyle = pal.muted;
  ctx.font = '12px Verdana, sans-serif';
  ctx.fillText('Pilih alat, lalu klik bedengan. Akhiri hari untuk melihat tanaman tumbuh.', 32, LAYOUT.bottomY + 42);
  // Tombol Akhiri Hari
  const bx = 1000;
  const by = LAYOUT.bottomY + 10;
  ctx.fillStyle = pal.accent;
  roundRect(ctx, bx, by, 240, 40, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(garden.over ? 'Main Lagi (R)' : 'Akhiri Hari — Tidur (Spasi)', bx + 120, by + 21);
  ctx.textAlign = 'left';
  ui.endDayRect = { x: bx, y: by, w: 240, h: 40 };
}

export function drawOverlays(ctx, pal, garden) {
  if (!garden.over) return;
  ctx.fillStyle = 'rgba(20,30,15,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#fffaf0';
  roundRect(ctx, 390, 230, 500, 240, 16);
  ctx.fill();
  ctx.fillStyle = garden.won ? '#2e7d32' : '#8d6e63';
  ctx.font = 'bold 30px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(garden.won ? 'PANEN RAYA!' : 'Musim Berakhir', 640, 290);
  ctx.fillStyle = pal.ink;
  ctx.font = '16px Verdana, sans-serif';
  ctx.fillText(`Koin akhir: ${garden.coins}  (target ${TARGET_COINS})`, 640, 335);
  const total = CROPS.reduce((n, c) => n + (garden.harvest[c.id] || 0), 0);
  ctx.fillText(`Total panen: ${total} buah dari 12 bedengan`, 640, 365);
  ctx.font = '13px Verdana, sans-serif';
  ctx.fillStyle = pal.muted;
  ctx.fillText('Tekan R untuk mulai musim baru', 640, 410);
  ctx.textAlign = 'left';
}

export function drawCursorCan(ctx, pal, ui, mouse) {
  if (ui.tool !== 'water' || !mouse.inside) return;
  drawWateringCan(ctx, mouse.x, mouse.y - 6, 1.0, -0.35);
  ctx.fillStyle = 'rgba(79,195,247,0.9)';
  for (let i = 0; i < 3; i++) {
    const dx = 34 + i * 6;
    const dy = 4 + i * 8;
    ctx.beginPath(); ctx.arc(mouse.x + dx, mouse.y + dy, 2.5, 0, Math.PI * 2); ctx.fill();
  }
}
