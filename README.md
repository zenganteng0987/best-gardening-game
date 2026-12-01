[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/zenganteng0987/best-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/zenganteng0987/best-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Kebun Musim — Taman Empat Musim

Game berkebun 2D orisinal untuk bounty [Make the best gardening game](https://make.fun/c/best-gardening-game-20261201-2200) di make.fun. Dimainkan dengan keyboard dan mouse, tanpa network, langsung dari file statis di `game/`.

Referral: [7z4nfrpv](https://make.fun/r/7z4nfrpv)

## Cara main

Kamu punya 12 bedengan dan satu tahun penuh: 28 hari, 7 hari tiap musim (Semi, Panas, Gugur, Dingin). Tanam benih, siram dengan kendi air, panen saat tanaman siap, lalu akhiri hari dan lihat kebunmu tumbuh.

- **5 tanaman, jadwal panen beda-beda:** Wortel 2 hari, Tomat 3 hari, Stroberi 4 hari, Bawang 2 hari, Labu 5 hari.
- **Air dan tanah terbawa antar hari:** bedengan yang disiram tumbuh penuh besoknya; yang kering tumbuh setengah. Hujan menyiram semua bedengan gratis.
- **Pilihan musim yang nyata:** tiap tanaman punya musim bonus — panen di musimnya dijual +50%. Labu paling mahal di Gugur, tapi butuh 5 hari; Wortel cepat tapi murah. Tanam sekarang atau tunggu musimnya?
- **Target:** kumpulkan 150 koin sebelum hari ke-28 habis.

Kontrol: klik bedengan untuk menanam / menyiram / memanen · tombol 1–5 pilih benih · W kendi air · H panen · Spasi akhiri hari · M suara · R mulai lagi.

## Struktur

- `game/index.html` — halaman game
- `game/main.js` — loop gambar, input, dan adegan siap-foto
- `game/garden.js` — data tanaman dan aturan kebun (tumbuh, air, panen, hari)
- `game/ui.js` — semua gambar: kalender musim, bedengan, panel benih, inventory
- `game/audio.js` — bunyi synth WebAudio, tanpa file suara
- `game/style.css` — tampilan halaman

## Jalan lokal

```sh
node serve.ts
# buka http://localhost:8080
```

## Penyerahan

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Repo: [zenganteng0987/best-gardening-game](https://github.com/zenganteng0987/best-gardening-game)
