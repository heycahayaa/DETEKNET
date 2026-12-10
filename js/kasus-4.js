// kasus #4 (baru) - detektif topologi: buru SPOF di tiga sekolah, jawaban dihitung pakai BFS
(() => {
  const { $ } = Buku;
  const aksesBersama = (prefix, inti, akses) => akses.reduce((arr, s, i) => arr.concat(inti.map((c, j) => ({ id: `${prefix}${j}${i}`, a: c, b: s }))), []);

  const berkasTKP = [
    {
      nama: 'SMP Harapan Jaya', akarNama: 'Internet',
      cerita: 'Sekolah kecil, satu router, satu switch inti. Kepala sekolah heran: “Kalau ada yang rusak, kok semua ruang ikut mati?”',
      cfg: {
        lebar: 520, tinggi: 340, akar: 'Internet', target: ['SW Lab', 'SW Kantor', 'AP Aula', 'SW Perpus'],
        node: {
          Internet: { x: 260, y: 34, ikon: 'awan', ly: 36 },
          Router: { x: 260, y: 112, ikon: 'router', klik: true, ly: 36 },
          'SW Inti': { x: 260, y: 196, ikon: 'sw', klik: true, ly: 30 },
          'SW Lab': { x: 64, y: 290, ikon: 'sw', klik: true, ly: 30 },
          'SW Kantor': { x: 194, y: 290, ikon: 'sw', klik: true, ly: 30 },
          'AP Aula': { x: 326, y: 290, ikon: 'ap', klik: true, ly: 30 },
          'SW Perpus': { x: 456, y: 290, ikon: 'sw', klik: true, ly: 30 }
        },
        link: [{ id: 'a1', a: 'Internet', b: 'Router' }, { id: 'a2', a: 'Router', b: 'SW Inti' }].concat(aksesBersama('a', ['SW Inti'], ['SW Lab', 'SW Kantor', 'AP Aula', 'SW Perpus']))
      },
      fix: { soal: 'Usulan perbaikan paling tepat untuk SMP Harapan Jaya …', opsi: [
        { t: 'Tambah switch inti kedua dan router cadangan, lalu hubungkan tiap switch akses ke kedua inti', ok: true, j: 'Kedua titik lemah dapat cadangan + jalur ganda.' },
        { t: 'Tambah satu access point lagi di aula', j: 'AP tambahan tidak menghilangkan titik lemah di router & inti.' },
        { t: 'Ganti kabel uplink dengan warna lain biar gampang dikenali', j: 'Warna kabel tidak menambah jalur cadangan.' },
        { t: 'Gabungkan semua ruang dalam satu VLAN', j: 'Malah melemahkan keamanan, SPOF tetap ada.' }] }
    },
    {
      nama: 'SMK Nusantara', akarNama: 'Internet',
      cerita: 'Sudah pakai dua switch inti, tiap switch akses tersambung ke keduanya. Mereka bilang jaringannya “anti-putus”. Masa sih?',
      cfg: {
        lebar: 520, tinggi: 340, akar: 'Internet', target: ['SW TKJ', 'SW RPL', 'SW Kantor', 'AP WiFi'],
        node: {
          Internet: { x: 260, y: 30, ikon: 'awan', ly: 36 },
          Router: { x: 260, y: 104, ikon: 'router', klik: true, ly: 36 },
          'Inti-1': { x: 140, y: 186, ikon: 'sw', klik: true, ly: 30 },
          'Inti-2': { x: 380, y: 186, ikon: 'sw', klik: true, ly: 30 },
          'SW TKJ': { x: 64, y: 290, ikon: 'sw', klik: true, ly: 30 },
          'SW RPL': { x: 194, y: 290, ikon: 'sw', klik: true, ly: 30 },
          'SW Kantor': { x: 326, y: 290, ikon: 'sw', klik: true, ly: 30 },
          'AP WiFi': { x: 456, y: 290, ikon: 'ap', klik: true, ly: 30 }
        },
        link: [{ id: 'b1', a: 'Internet', b: 'Router' }, { id: 'b2', a: 'Router', b: 'Inti-1' }, { id: 'b3', a: 'Router', b: 'Inti-2' }, { id: 'b4', a: 'Inti-1', b: 'Inti-2' }]
          .concat(aksesBersama('b', ['Inti-1', 'Inti-2'], ['SW TKJ', 'SW RPL', 'SW Kantor', 'AP WiFi']))
      },
      fix: { soal: 'Inti sudah redundan. Usulan berikutnya yang paling tepat …', opsi: [
        { t: 'Tambah router cadangan (atau dua jalur ISP) yang tersambung ke kedua switch inti', ok: true, j: 'Router tunggal titik lemah terakhir menuju internet.' },
        { t: 'Tambah switch inti ketiga', j: 'Inti sudah ganda; masalahnya bukan di situ.' },
        { t: 'Lepas Inti-2 biar hemat', j: 'Malah bikin SPOF baru di Inti-1.' },
        { t: 'Pasang password WiFi yang lebih panjang', j: 'Itu soal keamanan akses, bukan ketersediaan jalur.' }] }
    },
    {
      nama: 'e-Rapor SMKN Sawit Raya', akarNama: 'server e-Rapor',
      cerita: 'Server e-Rapor harus bisa diakses semua ruang saat bagi rapor. Router dan inti sudah ganda, tapi masih ada keluhan. Telusuri jalur dari server ke tiap ruang.',
      cfg: {
        lebar: 520, tinggi: 340, akar: 'Server e-Rapor', target: ['SW TKJ', 'SW RPL', 'SW Kantor', 'AP WiFi'],
        node: {
          'Server e-Rapor': { x: 62, y: 60, ikon: 'server', ly: 36, label: 'e-Rapor' },
          'SW Server': { x: 62, y: 180, ikon: 'sw', klik: true, ly: 30 },
          'Router-1': { x: 250, y: 52, ikon: 'router', klik: true, ly: 36 },
          'Router-2': { x: 420, y: 52, ikon: 'router', klik: true, ly: 36 },
          'Inti-1': { x: 210, y: 180, ikon: 'sw', klik: true, ly: 30 },
          'Inti-2': { x: 400, y: 180, ikon: 'sw', klik: true, ly: 30 },
          'SW TKJ': { x: 110, y: 290, ikon: 'sw', klik: true, ly: 30 },
          'SW RPL': { x: 232, y: 290, ikon: 'sw', klik: true, ly: 30 },
          'SW Kantor': { x: 354, y: 290, ikon: 'sw', klik: true, ly: 30 },
          'AP WiFi': { x: 470, y: 290, ikon: 'ap', klik: true, ly: 30 }
        },
        link: [{ id: 'c1', a: 'Server e-Rapor', b: 'SW Server' }, { id: 'c2', a: 'SW Server', b: 'Inti-1' }, { id: 'c3', a: 'Inti-1', b: 'Inti-2' },
          { id: 'c4', a: 'Router-1', b: 'Inti-1' }, { id: 'c5', a: 'Router-1', b: 'Inti-2' }, { id: 'c6', a: 'Router-2', b: 'Inti-1' }, { id: 'c7', a: 'Router-2', b: 'Inti-2' }]
          .concat(aksesBersama('c', ['Inti-1', 'Inti-2'], ['SW TKJ', 'SW RPL', 'SW Kantor', 'AP WiFi']))
      },
      fix: { soal: 'Biar e-Rapor tetap bisa diakses walau satu perangkat rusak, usulannya …', opsi: [
        { t: 'Sambungkan server ke switch server cadangan dan beri uplink ke Inti-2 juga (jalur ganda)', ok: true, j: 'Server tidak lagi bergantung pada satu switch dan satu inti.' },
        { t: 'Tambah router ketiga', j: 'Router tidak ada di jalur server → ruang, dan sudah ganda.' },
        { t: 'Pindahkan server ke jaringan WiFi tamu', j: 'Bahaya: server penting jangan satu segmen dengan tamu.' },
        { t: 'Matikan Inti-2 biar jalurnya sederhana', j: 'Malah membuang cadangan yang sudah ada.' }] }
    }
  ];

  let tkp = null;
  let topo = null;
  let mode = 'uji';
  let tersangka = {};
  let tuduhanBeres = false;
  let ctxNow = null;

  const tulisInfo = () => {
    const m = Object.keys(topo.getMati());
    const j = topo.jangkau();
    const putus = tkp.cfg.target.filter((t) => !j[t]);
    tkp.cfg.target.forEach((t) => topo.status(t, j[t] ? '' : 'putus', 'err'));
    const daftar = Object.keys(tersangka);
    $('info-tkp').innerHTML = (m.length ? `<b>${m[0]}</b> dimatikan: ${putus.length ? `${putus.length} dari ${tkp.cfg.target.length} ruang putus dari ${tkp.akarNama}${putus.length === tkp.cfg.target.length ? ' (semua!)' : ''}.` : 'semua ruang masih nyambung lewat jalur lain.'}` : 'Semua perangkat menyala.') +
      ` Tersangka dilingkari: ${daftar.length ? daftar.join(', ') : 'belum ada'}.`;
  };
  const kirimSemua = () => {
    const j = topo.jangkau();
    tkp.cfg.target.forEach((t) => { if (j[t]) { const p = topo.jalurKe(t); if (p) topo.kirimPaket(p, 260); } });
  };
  Buku.aksi('k4-mode', (el) => {
    mode = el.dataset.mode;
    document.querySelectorAll('.pilih-mode button').forEach((b) => b.setAttribute('aria-pressed', b === el ? 'true' : 'false'));
    $('panggung-4').classList.toggle('mode-lingkari', mode === 'tandai');
    Buku.bunyi('ketuk');
  });
  Buku.aksi('k4-nyalakan', () => { if (tuduhanBeres) return; topo.setMati({}); kirimSemua(); tulisInfo(); });
  Buku.aksi('k4-tuduh', (el) => {
    if (tuduhanBeres) return;
    const papan = $('cek-tuduh');
    const t = Object.keys(tersangka);
    const spof = topo.cariTersangka();
    if (!t.length) { Buku.tanggapi(papan, 'info', 'Belum ada tersangka. Pindah ke mode lingkari, lalu ketuk perangkat yang dicurigai.'); return; }
    const salahTuduh = t.filter((x) => !spof.includes(x));
    const lolos = spof.filter((x) => !tersangka[x]);
    if (!salahTuduh.length && !lolos.length) {
      tuduhanBeres = true; el.disabled = true; $('tombol-nyala-4').disabled = true;
      topo.setMati({}); tulisInfo();
      Buku.tanggapi(papan, 'ok', `Tuduhan terbukti! Single point of failure: <b>${spof.join(' dan ')}</b>. Kalau salah satunya mati, semua ruang putus dari ${tkp.akarNama}.`);
      Buku.bunyi('benar');
      Buku.pilihanGanda({ wadah: $('usulan-perbaikan'), soal: tkp.fix.soal, opsi: tkp.fix.opsi, salah: ctxNow.salah, selesai: ctxNow.beres });
    } else {
      const c = salahTuduh.map((x) => {
        const j = topo.jangkau({ [x]: true });
        const n = tkp.cfg.target.filter((tt) => !j[tt]).length;
        return `${x} kalau mati cuma memutus ${n} dari ${tkp.cfg.target.length} ruang, jadi ada jalur pengganti.`;
      });
      if (lolos.length) c.push(`Masih ada ${lolos.length} tersangka yang lolos. Uji perangkat lain di jalur menuju ${tkp.akarNama}.`);
      Buku.tanggapi(papan, 'err', c.join(' ')); Buku.bunyi('salah'); ctxNow.salah();
    }
  });

  const tahapTKP = (i) => {
    const K = berkasTKP[i];
    return {
      judul: `TKP ${'ABC'[i]}: ${K.nama}`,
      instruksi: `${K.cerita}<br><b>Mode uji</b>: ketuk perangkat untuk mematikannya. <b>Mode lingkari</b>: lingkari semua perangkat yang kalau mati memutus <b>seluruh</b> ruang dari ${K.akarNama}, lalu ajukan tuduhan.`,
      petunjuk: `SPOF = perangkat tanpa jalur pengganti. Uji tiap perangkat di jalur antara ${K.akarNama} dan ruang-ruang. Kalau setelah dimatikan masih ada ruang yang nyala, itu bukan SPOF.${i === 2 ? ' Lihat jalur dari server: berapa kabel yang keluar dari SW Server?' : ''}`,
      jalankan: (area, ctx) => {
        tkp = K; ctxNow = ctx; mode = 'uji'; tersangka = {}; tuduhanBeres = false;
        area.innerHTML = `<div class="pilih-mode" role="group" aria-label="Mode alat"><button type="button" class="tanda-pilih" data-aksi="k4-mode" data-mode="uji" id="mode-uji" aria-pressed="true">${Buku.ikon('gir', 18)}mode uji</button>` +
          `<button type="button" class="tanda-pilih" data-aksi="k4-mode" data-mode="tandai" id="mode-lingkari" aria-pressed="false">${Buku.ikon('kaca', 18)}mode lingkari</button></div>` +
          '<div class="panggung kertas-milimeter" id="panggung-4"></div><p class="papan-info" id="info-tkp" role="status" aria-live="polite"></p>' +
          `<p class="deret-pena"><button type="button" class="pena" id="tombol-nyala-4" data-aksi="k4-nyalakan">nyalakan semua</button><button type="button" class="pena tebal" id="tombol-tuduh" data-aksi="k4-tuduh">${Buku.ikon('kaca')}ajukan tuduhan</button></p>` +
          '<div class="coretan-pinggir" id="cek-tuduh" role="status" aria-live="polite"></div><div id="usulan-perbaikan"></div>';
        topo = Buku.topologi($('panggung-4'), K.cfg);
        topo.klikFn = (id) => {
          if (tuduhanBeres) return;
          if (mode === 'uji') {
            const m = topo.getMati()[id] ? {} : { [id]: true };
            topo.setMati(m); Buku.bunyi(Object.keys(m).length ? 'stempel' : 'ketuk'); kirimSemua();
          } else {
            if (tersangka[id]) delete tersangka[id]; else tersangka[id] = true;
            topo.setTanda(tersangka); Buku.bunyi('ketuk');
          }
          tulisInfo();
        };
        tulisInfo(); kirimSemua();
      }
    };
  };

  Buku.kasus({
    id: 'k4', batas: 480,
    cerita: 'Tiga sekolah minta jasamu sebagai detektif topologi. Semua yakin jaringannya tangguh. Buktikan di mana titik lemahnya dengan uji matikan perangkat, tuduh dengan tepat, lalu usulkan perbaikan.',
    tujuan: ['Uji ketersediaan dengan mematikan perangkat', 'Tentukan single point of failure', 'Pilih usulan redundansi yang tepat'],
    ringkasan: [
      'SPOF = perangkat tanpa jalur pengganti.',
      'Redundansi (perangkat cadangan + jalur ganda) menghilangkan SPOF.',
      'Telusuri jalur dari sumber layanan (internet/server) ke tiap ruang.'
    ],
    tahap: [tahapTKP(0), tahapTKP(1), tahapTKP(2)]
  });
})();
