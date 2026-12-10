// kasus #1 - adaptasi misi 1 "Auditor Jaringan" (simulasi-p10 di web)
(() => {
  const { $ } = Buku;
  const ruang = ['Lab TKJ', 'Lab RPL', 'Kantor', 'AP WiFi', 'Server'];
  const rancanganContoh = {
    lebar: 520, tinggi: 356, akar: 'R-Sekolah', target: ruang, label: 'Topologi rancangan contoh',
    node: {
      Internet: { x: 260, y: 30, ikon: 'awan', ly: 34 },
      'R-Sekolah': { x: 260, y: 98, ikon: 'router', ket: 'titik uji ping', ly: 32 },
      'SW Inti': { x: 260, y: 212, ikon: 'sw', ket: '24/24 port', klik: true, ly: 30 },
      'Lab TKJ': { x: 56, y: 300, ikon: 'sw', ket: '40 host', klik: true, ly: 30 },
      'Lab RPL': { x: 158, y: 300, ikon: 'sw', ket: '40 host', klik: true, ly: 30 },
      Kantor: { x: 260, y: 300, ikon: 'sw', ket: '25 host', klik: true, ly: 30 },
      'AP WiFi': { x: 362, y: 300, ikon: 'ap', ket: '100 host', klik: true, ly: 30 },
      Server: { x: 464, y: 300, ikon: 'server', ket: '6 host', klik: true, ly: 34 }
    },
    link: [
      { id: 'isp', a: 'Internet', b: 'R-Sekolah' },
      { id: 'uplink', a: 'R-Sekolah', b: 'SW Inti', klik: true, label: 'Kabel uplink R-Sekolah ke SW Inti', teks: 'uplink' }
    ].concat(ruang.map((r) => ({ id: 'l-' + r, a: 'SW Inti', b: r })))
  };

  const temuan = [
    { id: 't1', t: 'Server 6 host memakai /24', b: 'ef', j: 'cuma 6 dari 254 alamat terpakai (≈ 2,4%).' },
    { id: 't2', t: 'Semua ruang pakai /24 tanpa lihat kebutuhan', b: 'ef', j: 'prefix belum disesuaikan jumlah host (belum VLSM).' },
    { id: 't3', t: 'Beli 3 router padahal 1 cukup', b: 'ef', j: 'perangkat berlebih, biaya tidak sebanding manfaat.' },
    { id: 't4', t: 'WiFi tamu satu jaringan dengan kantor & server', b: 'ka', j: 'tamu bisa menjangkau data guru dan server.' },
    { id: 't5', t: 'Password WiFi ditempel di dinding', b: 'ka', j: 'siapa pun yang lewat bisa masuk jaringan.' },
    { id: 't6', t: 'Satu switch inti tanpa cadangan', b: 'ka', j: 'SPOF mengancam ketersediaan layanan (bagian keamanan).' },
    { id: 't7', t: 'Tidak ada ACL/firewall antarsegmen', b: 'ka', j: 'lalu lintas antarsegmen tidak disaring.' },
    { id: 't8', t: 'Port switch inti 24/24 sudah terpakai', b: 'sk', j: 'tidak ada port cadangan untuk ruang baru.' },
    { id: 't9', t: 'Tanpa susunan inti–distribusi–akses', b: 'sk', j: 'tambah gedung = rombak jaringan.' },
    { id: 't10', t: 'Tidak ada blok alamat cadangan untuk lab baru', b: 'sk', j: 'pengembangan nanti harus menata ulang alamat.' }
  ];
  const namaAspek = { ef: 'Efisiensi', ka: 'Keamanan', sk: 'Skalabilitas' };
  const segmen = [
    { id: 'wifi', nama: 'WiFi siswa', butuh: 100, p: 25 },
    { id: 'tkj', nama: 'Lab TKJ', butuh: 40, p: 26 },
    { id: 'rpl', nama: 'Lab RPL', butuh: 40, p: 26 },
    { id: 'kantor', nama: 'Kantor guru', butuh: 25, p: 27 },
    { id: 'server', nama: 'Server', butuh: 6, p: 29 }
  ];
  const host = (p) => Math.pow(2, 32 - p) - 2;

  let topo = null;
  let ctxNow = null;
  let putaran = 0;
  const bagianDiuji = new Set();
  let spofBeres = false;

  const ujiPing = (namaMati) => {
    const nomor = ++putaran;
    ruang.forEach((r) => topo.status(r, ''));
    const m = topo.getMati();
    const janji = ruang.map((r) => {
      const jalur = topo.jalurKe(r);
      if (jalur) return topo.kirimPaket(jalur, 380).then(() => { if (nomor === putaran) topo.status(r, '✓ balas', 'ok'); return true; });
      const sampai = (m['SW Inti'] || m.uplink) ? ['R-Sekolah', 'SW Inti'] : ['R-Sekolah', 'SW Inti', r];
      return topo.kirimPaket(sampai, 380, 'gagal').then(() => { if (nomor === putaran) topo.status(r, 'RTO', 'err'); return false; });
    });
    // teks hasil langsung dari perhitungan, animasi menyusul
    const j = topo.jangkau();
    const putus = ruang.filter((r) => !j[r]);
    let t = namaMati ? namaMati + ' mati. ' : '';
    t += putus.length ? `Ruang putus: ${putus.join(', ')} (${putus.length} dari 5 ruang).` : 'Ping ke 5 ruang berhasil. Tapi apa berarti rancangannya sudah efisien, aman, dan siap berkembang?';
    $('info-ping').textContent = t;
    Promise.all(janji).then(() => { if (nomor === putaran) Buku.bunyi(putus.length >= 5 ? 'salah' : 'ketuk'); });
  };

  Buku.aksi('k1-nyalakan', () => { topo.setMati({}); ujiPing(''); });
  Buku.aksi('k1-tandai', (el) => {
    if (spofBeres) return;
    el.setAttribute('aria-pressed', el.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    Buku.bunyi('ketuk');
  });
  Buku.aksi('k1-cek-spof', (el) => {
    if (spofBeres) return;
    const pilih = {};
    document.querySelectorAll('#pilih-spof .tanda-pilih').forEach((b) => { pilih[b.dataset.id] = b.getAttribute('aria-pressed') === 'true'; });
    const papan = $('cek-spof');
    if (pilih.inti && pilih.uplink && !pilih.tkj && !pilih.ap && !pilih.server) {
      spofBeres = true; el.disabled = true;
      document.querySelectorAll('#pilih-spof .tanda-pilih').forEach((b) => { b.disabled = true; });
      Buku.tanggapi(papan, 'ok', 'Tepat! SW Inti dan satu-satunya uplink adalah single point of failure: kalau salah satunya gagal, 5 ruang putus. Solusi: inti cadangan atau uplink ganda. (Router tunggal juga titik lemah untuk internet, dibahas di kasus #4.)');
      Buku.bunyi('benar'); ctxNow.beres();
    } else {
      const c = [];
      if (!pilih.inti || !pilih.uplink) c.push('Masih ada bagian yang kalau gagal memutus 5 ruang sekaligus. Coba matikan SW Inti dan kabel uplink.');
      if (pilih.tkj || pilih.ap || pilih.server) c.push('Yang kalau mati cuma memutus 1 ruang bukan SPOF seluruh jaringan.');
      Buku.tanggapi(papan, 'err', c.join(' ')); Buku.bunyi('salah'); ctxNow.salah();
    }
  });
  Buku.aksi('k1-ubah-prefix', (el) => {
    el.closest('tr').querySelector('.host-tersedia').textContent = el.value ? host(+el.value) + ' host' : '–';
  });
  let prefixBeres = false;
  Buku.aksi('k1-cek-prefix', (el) => {
    if (prefixBeres) return;
    let salah = 0;
    let kosong = 0;
    const pesan = [];
    segmen.forEach((s) => {
      const sel = $('pfx-' + s.id);
      const tr = sel.closest('tr');
      const sel2 = tr.querySelector('.sel-cek');
      if (!sel.value) { kosong++; sel2.innerHTML = ''; return; }
      const v = +sel.value;
      if (v === s.p) { sel2.innerHTML = '<span class="tanda-ok">✓</span>'; tr.classList.add('baris-ok'); sel.disabled = true; }
      else {
        salah++; tr.classList.remove('baris-ok'); sel2.innerHTML = '<span class="tanda-err">✗</span>';
        pesan.push(`${s.nama}: /${v} = ${host(v)} host, ${host(v) < s.butuh ? 'kurang dari ' + s.butuh + '.' : 'kebesaran, masih ada prefix lebih kecil yang cukup.'}`);
      }
    });
    const papan = $('cek-prefix');
    if (kosong) { Buku.tanggapi(papan, 'info', `Masih ada ${kosong} segmen belum dipilih.`); return; }
    if (!salah) {
      prefixBeres = true; el.disabled = true;
      Buku.tanggapi(papan, 'ok', 'Semua pas! WiFi /25, lab /26, kantor /27, server /29. Hemat dan masih ada sisa alamat buat pengembangan.');
      Buku.bunyi('benar'); ctxNow.beres();
    } else {
      for (let i = 0; i < salah; i++) ctxNow.salah();
      Buku.tanggapi(papan, 'err', pesan.join('<br>')); Buku.bunyi('salah');
    }
  });

  Buku.kasus({
    id: 'k1', batas: 420,
    cerita: 'Kelompok 3 mau mengajukan rancangan jaringan ke kepala sekolah. Semua ping berhasil, jadi mereka yakin sudah beres. Tugasmu: buktikan rancangan itu efisien, aman, dan siap berkembang… atau tidak.',
    tujuan: ['Ping berhasil ≠ rancangan baik', 'Temukan single point of failure', 'Kelompokkan temuan ke 3 aspek', 'Pilih prefix VLSM & hitung efisiensi IP'],
    ringkasan: [
      'Ping cuma membuktikan konektivitas.',
      'SW Inti dan satu-satunya uplink = single point of failure.',
      'Efisiensi = host dibutuhkan ÷ host tersedia × 100%, host tersedia = 2ⁿ − 2.'
    ],
    tahap: [
      {
        judul: 'Uji ping & cari titik lemah',
        instruksi: 'Ketuk perangkat atau kabel <b>uplink</b> untuk mematikannya, paket ping langsung dikirim dari R-Sekolah. Uji minimal 2 bagian, lalu tandai mana yang <b>single point of failure</b>.',
        petunjuk: 'SPOF = bagian yang kalau gagal memutus <i>sebagian besar</i> jaringan. Matikan SW Inti, lalu kabel uplink. Bandingkan dengan mematikan satu switch ruang.',
        jalankan: (area, ctx) => {
          ctxNow = ctx; spofBeres = false; bagianDiuji.clear();
          area.innerHTML = '<div class="panggung kertas-milimeter" id="panggung-1"></div>' +
            '<p class="deret-pena"><button type="button" class="pena" data-aksi="k1-nyalakan">nyalakan semua</button></p>' +
            '<p class="papan-info" id="info-ping" role="status" aria-live="polite"></p>' +
            '<div class="kotak-tanya"><p class="kalimat-soal">Tandai semua yang termasuk <b>single point of failure</b>:</p><div class="pilih-banyak" id="pilih-spof">' +
            [['inti', 'SW Inti'], ['uplink', 'Uplink R-Sekolah–SW Inti'], ['tkj', 'SW Lab TKJ'], ['ap', 'AP WiFi'], ['server', 'Server']]
              .map(([id, t]) => `<button type="button" class="tanda-pilih" data-aksi="k1-tandai" data-id="${id}" aria-pressed="false">${t}</button>`).join('') +
            '</div><button type="button" class="pena tebal" id="tombol-cek-spof" data-aksi="k1-cek-spof" disabled>uji minimal 2 bagian dulu (0/2)</button>' +
            '<div class="coretan-pinggir" id="cek-spof" role="status" aria-live="polite"></div></div>';
          topo = Buku.topologi($('panggung-1'), rancanganContoh);
          topo.klikFn = (id, jenis) => {
            if (topo.getMati()[id]) { topo.setMati({}); ujiPing(''); return; }
            topo.setMati({ [id]: true });
            bagianDiuji.add(id);
            if (!spofBeres) {
              const b = $('tombol-cek-spof');
              b.disabled = bagianDiuji.size < 2;
              b.textContent = bagianDiuji.size < 2 ? `uji minimal 2 bagian dulu (${bagianDiuji.size}/2)` : 'periksa jawaban';
            }
            ujiPing(jenis === 'kabel' ? 'Kabel uplink' : id);
          };
          ujiPing('');
        }
      },
      {
        judul: 'Kelompokkan temuan audit',
        instruksi: 'Masukkan tiap temuan ke amplop aspek yang tepat: <b>Efisiensi</b>, <b>Keamanan</b>, atau <b>Skalabilitas</b>.',
        petunjuk: 'Efisiensi = hemat alamat, perangkat, biaya. Keamanan = perlindungan data + ketersediaan (termasuk SPOF). Skalabilitas = siap dikembangkan: port, alamat cadangan, susunan hierarkis.',
        jalankan: (area, ctx) => {
          Buku.seretLepas({
            wadah: area, kelas: 'tiga-amplop',
            item: temuan.map((t) => ({ id: t.id, html: t.t })),
            kotak: [
              { id: 'ef', label: 'Efisiensi', html: '<b>Efisiensi</b><small>alamat, perangkat, biaya</small>' },
              { id: 'ka', label: 'Keamanan', html: '<b>Keamanan</b><small>perlindungan & ketersediaan</small>' },
              { id: 'sk', label: 'Skalabilitas', html: '<b>Skalabilitas</b><small>siap dikembangkan</small>' }
            ],
            benar: (i, k) => temuan.find((t) => t.id === i).b === k,
            jelas: (i, k, ok) => {
              const t = temuan.find((x) => x.id === i);
              return ok ? `“${t.t}” → ${namaAspek[k]}: ${t.j}` : `“${t.t}” bukan ${namaAspek[k]}. Pikirkan dampaknya: ${t.j}`;
            },
            salah: ctx.salah, selesai: ctx.beres
          });
        }
      },
      {
        judul: 'Pilih prefix VLSM',
        instruksi: 'Rancangan contoh pakai /24 untuk semua ruang. Pilih <b>prefix terkecil yang masih cukup</b> untuk tiap segmen (host = 2ⁿ − 2).',
        petunjuk: '/25 = 126 host, /26 = 62, /27 = 30, /28 = 14, /29 = 6. Ambil yang paling kecil tapi tetap ≥ kebutuhan.',
        jalankan: (area, ctx) => {
          ctxNow = ctx; prefixBeres = false;
          const opsi = [24, 25, 26, 27, 28, 29, 30];
          area.innerHTML = '<div class="gulir-tabel"><table class="tabel-catatan"><caption>Tabel VLSM baru</caption><thead><tr><th scope="col">Segmen</th><th scope="col">Butuh</th><th scope="col">Prefix</th><th scope="col">Tersedia</th><th scope="col">Cek</th></tr></thead><tbody>' +
            segmen.map((s) => `<tr><th scope="row">${s.nama}</th><td>${s.butuh}</td><td><label class="sr-only" for="pfx-${s.id}">Prefix ${s.nama}</label>` +
              `<select class="garis-isi pendek" id="pfx-${s.id}" data-ubah="k1-ubah-prefix"><option value="">pilih</option>${opsi.map((p) => `<option value="${p}">/${p}</option>`).join('')}</select></td>` +
              '<td class="host-tersedia">–</td><td class="sel-cek" aria-live="polite"></td></tr>').join('') +
            '</tbody></table></div><p class="deret-pena"><button type="button" class="pena tebal" data-aksi="k1-cek-prefix">periksa prefix</button></p>' +
            '<div class="coretan-pinggir" id="cek-prefix" role="status" aria-live="polite"></div>';
        }
      },
      {
        judul: 'Hitung efisiensi alamat IP',
        instruksi: 'Rumus: <b>efisiensi = host dibutuhkan ÷ host tersedia × 100%</b>. Desimal boleh pakai koma atau titik.',
        petunjuk: 'Kantor: 25 ÷ 30 × 100% ≈ 83,3%. Server di /24: 6 ÷ 254 × 100% ≈ 2,4%. Server di /29: 6 ÷ 6 × 100%.',
        jalankan: (area, ctx) => {
          let sisa = 3;
          const satu = () => { if (!--sisa) ctx.beres(); };
          area.innerHTML = '<p class="contoh-hitung">contoh: Lab TKJ 40 host di /26 (62 host) → 40 ÷ 62 × 100% ≈ 64,5%</p>';
          Buku.isianSingkat({ wadah: area, id: 'isian-k1-1', soal: '1. Kantor guru butuh 25 host, pakai /27. Efisiensinya ≈ … %', ph: 'angka', angka: { nilai: 83.33, tol: 0.5 }, kunci: '83,3', j: '25 ÷ 30 × 100% ≈ 83,3%.', petunjuk: '/27 = 2⁵ − 2 = 30 host.', salah: ctx.salah, selesai: satu });
          Buku.isianSingkat({ wadah: area, id: 'isian-k1-2', soal: '2. Di rancangan contoh, server (6 host) pakai /24. Efisiensinya ≈ … %', ph: 'angka desimal', angka: { nilai: 2.36, tol: 0.1 }, kunci: '2,4', j: '6 ÷ 254 × 100% ≈ 2,4%. Boros banget.', petunjuk: '/24 = 2⁸ − 2 = 254 host.', salah: ctx.salah, selesai: satu });
          Buku.isianSingkat({ wadah: area, id: 'isian-k1-3', soal: '3. Kalau server dipindah ke /29, efisiensinya jadi … %', ph: 'angka', angka: { nilai: 100, tol: 0.01 }, kunci: '100', j: '/29 = 6 host, 6 ÷ 6 = 100%.', petunjuk: 'Hitung dulu host di /29.', salah: ctx.salah, selesai: satu });
        }
      }
    ]
  });
})();
