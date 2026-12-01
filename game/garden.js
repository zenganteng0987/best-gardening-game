// garden.js — data tanaman dan logika kebun: bedengan, tumbuh, air, tanah, panen.
// Satu-satunya tempat yang tahu angka tanaman dan aturan hari.

export const SEASONS = [
  { id: 'semi', name: 'Semi', color: '#7ec850', days: 7 },
  { id: 'panas', name: 'Panas', color: '#f2b705', days: 7 },
  { id: 'gugur', name: 'Gugur', color: '#e07b39', days: 7 },
  { id: 'dingin', name: 'Dingin', color: '#7fb3d5', days: 7 },
];

export const CROPS = [
  { id: 'wortel', name: 'Wortel', days: 2, cost: 3, value: 8, best: 'semi', leaf: '#3f9e4d', fruit: '#e67e22', blurb: 'Cepat panen, cocok untuk putaran modal.' },
  { id: 'tomat', name: 'Tomat', days: 3, cost: 5, value: 14, best: 'panas', leaf: '#2f7d32', fruit: '#d7263d', blurb: 'Seimbang; paling mahal saat musim Panas.' },
  { id: 'stroberi', name: 'Stroberi', days: 4, cost: 8, value: 22, best: 'semi', leaf: '#2e7d32', fruit: '#e91e63', blurb: 'Manis dan mahal, panennya lama.' },
  { id: 'bawang', name: 'Bawang', days: 2, cost: 4, value: 10, best: 'dingin', leaf: '#558b2f', fruit: '#9c6bb3', blurb: 'Satu-satunya yang betah di musim Dingin.' },
  { id: 'labu', name: 'Labu', days: 5, cost: 10, value: 32, best: 'gugur', leaf: '#33691e', fruit: '#ef6c00', blurb: 'Paling lama, paling besar; raja musim Gugur.' },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

export function seasonOf(day) {
  const index = Math.min(3, Math.floor((day - 1) / 7));
  return SEASONS[index];
}

export function seasonDay(day) {
  return ((day - 1) % 7) + 1;
}

export const COLS = 4;
export const ROWS = 3;
export const TARGET_COINS = 150;
export const YEAR_DAYS = 28;

export function emptyPlot() {
  return { crop: null, progress: 0, water: 40, tilled: false };
}

export function createGarden() {
  return {
    day: 1,
    coins: 40,
    seeds: { wortel: 6, tomat: 4, stroberi: 3, bawang: 4, labu: 2 },
    harvest: { wortel: 0, tomat: 0, stroberi: 0, bawang: 0, labu: 0 },
    plots: Array.from({ length: COLS * ROWS }, () => emptyPlot()),
    weather: 'cerah',
    message: 'Selamat datang di Kebun Musim! Pilih benih, lalu klik bedengan untuk menanam.',
    over: false,
    won: false,
    lastSummary: null,
  };
}

export function plotStage(plot) {
  if (!plot.crop) return -1;
  if (plot.progress >= 1) return 3;
  return Math.min(2, Math.floor(plot.progress * 3));
}

export function isReady(plot) {
  return !!plot.crop && plot.progress >= 1;
}

export function sellValue(crop, day) {
  const season = seasonOf(day);
  const bonus = crop.best === season.id ? 1.5 : 1;
  return Math.round(crop.value * bonus);
}

export function plantSeed(garden, index, cropId) {
  const plot = garden.plots[index];
  const crop = cropById(cropId);
  if (!crop || plot.crop) return false;
  if ((garden.seeds[cropId] || 0) <= 0) {
    garden.message = `Benih ${crop.name} habis. Beli dulu di toko benih.`;
    return false;
  }
  garden.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.progress = 0;
  plot.tilled = true;
  plot.water = Math.max(plot.water, 50);
  garden.message = `${crop.name} ditanam. Siram supaya tumbuh — panen dalam ${crop.days} hari.`;
  return true;
}

export function waterPlot(garden, index) {
  const plot = garden.plots[index];
  if (!plot.crop) {
    plot.tilled = true;
    plot.water = 100;
    garden.message = 'Bedengan digemburkan dan disiram. Siap ditanami.';
    return true;
  }
  plot.water = 100;
  garden.message = `${cropById(plot.crop).name} disiram sampai basah. Besok tumbuh lebih cepat.`;
  return true;
}

export function harvestPlot(garden, index) {
  const plot = garden.plots[index];
  if (!isReady(plot)) return false;
  const crop = cropById(plot.crop);
  const price = sellValue(crop, garden.day);
  garden.coins += price;
  garden.harvest[crop.id] += 1;
  garden.plots[index] = emptyPlot();
  garden.plots[index].tilled = true;
  garden.plots[index].water = 50;
  garden.message = `Panen ${crop.name}! Dijual ${price} koin${crop.best === seasonOf(garden.day).id ? ' (bonus musim!)' : ''}.`;
  return true;
}

export function buySeed(garden, cropId) {
  const crop = cropById(cropId);
  if (!crop) return false;
  if (garden.coins < crop.cost) {
    garden.message = `Koin kurang untuk benih ${crop.name} (${crop.cost} koin). Panen dulu.`;
    return false;
  }
  garden.coins -= crop.cost;
  garden.seeds[cropId] = (garden.seeds[cropId] || 0) + 1;
  garden.message = `Beli 1 benih ${crop.name} (${crop.cost} koin).`;
  return true;
}

export function endDay(garden) {
  if (garden.over) return;
  const grew = [];
  const thirsty = [];
  for (const plot of garden.plots) {
    if (!plot.crop) {
      plot.water = Math.max(0, plot.water - 10);
      continue;
    }
    const crop = cropById(plot.crop);
    if (plot.water > 0) {
      plot.progress += 1 / crop.days;
      grew.push(crop.name);
    } else {
      plot.progress += 0.5 / crop.days;
      thirsty.push(crop.name);
    }
    plot.water = Math.max(0, plot.water - 40);
    if (plot.progress > 1) plot.progress = 1;
  }
  garden.day += 1;
  const roll = Math.random();
  garden.weather = roll < 0.25 ? 'hujan' : roll < 0.6 ? 'cerah' : 'berawan';
  if (garden.weather === 'hujan') {
    for (const plot of garden.plots) plot.water = 100;
  }
  const season = seasonOf(Math.min(garden.day, YEAR_DAYS));
  const parts = [];
  if (grew.length > 0) parts.push(`${grew.length} tanaman tumbuh`);
  if (thirsty.length > 0) parts.push(`${thirsty.length} tanaman kehausan (tidak disiram)`);
  if (garden.weather === 'hujan') parts.push('hujan menyiram semua bedengan');
  garden.lastSummary = {
    day: garden.day,
    season: season.name,
    weather: garden.weather,
    grew: grew.length,
    thirsty: thirsty.length,
  };
  if (garden.day > YEAR_DAYS) {
    garden.over = true;
    garden.won = garden.coins >= TARGET_COINS;
    garden.message = garden.won
      ? `PANEN RAYA! Tahun berakhir dengan ${garden.coins} koin — target ${TARGET_COINS} koin tercapai.`
      : `Tahun berakhir dengan ${garden.coins} koin — target ${TARGET_COINS} koin belum tercapai. Coba lagi!`;
  } else {
    garden.message = `Hari ${garden.day} — musim ${season.name}, cuaca ${garden.weather}. ${parts.join(', ') || 'Kebun tenang'}.`;
  }
}
