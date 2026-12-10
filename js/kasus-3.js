// kasus #3 - adaptasi misi 3 "Dokumentator Drive"
(() => {
  const { $ } = Buku;
  const folder = { f1: '01-Perencanaan', f2: '02-Evaluasi', f3: '03-Konfigurasi', f4: '04-Dokumentasi', f5: '05-Presentasi' };
  const isiFolder = { f1: 'kebutuhan, topologi, VLSM, RAB', f2: 'evaluasi, log AI, verifikasi', f3: '.pkt, export', f4: 'foto, tangkapan layar', f5: 'slide final' };
  const berkasDrive = [
    { id: 'b1', t: '20261209_Kel3_Log-Prompt-AI_v1', b: 'f2', j: 'log prompt AI termasuk evaluasi.' },
    { id: 'b2', t: '20261202_Kel3_Tabel-VLSM_v2', b: 'f1', j: 'tabel VLSM dokumen perencanaan dari P9.' },
    { id: 'b3', t: '20261209_Kel3_Uji-Ping-Tamu.png', b: 'f4', j: 'tangkapan layar hasil uji masuk dokumentasi.' },
    { id: 'b4', t: '20261209_Kel3_Presentasi_v3', b: 'f5', j: 'slide final masuk presentasi.' },
    { id: 'b5', t: '20261209_Kel3_Rancangan-Perbaikan_v1.pkt', b: 'f3', j: 'berkas Packet Tracer masuk konfigurasi.' },
    { id: 'b6', t: '20261202_Kel3_RAB_v1', b: 'f1', j: 'rencana anggaran termasuk perencanaan.' },
    { id: 'b7', t: '20261209_Kel3_Lembar-Verifikasi_v1', b: 'f2', j: 'lembar verifikasi saran AI termasuk evaluasi.' },
    { id: 'b8', t: '20261209_Kel3_Foto-Rak-Switch.jpg', b: 'f4', j: 'foto perangkat masuk dokumentasi.' },
    { id: 'b9', t: '20261209_Kel3_Export-Konfigurasi-R1.txt', b: 'f3', j: 'export konfigurasi router masuk konfigurasi.' },
    { id: 'b10', t: '20261202_Kel3_Topologi-Awal.png', b: 'f1', j: 'gambar topologi awal bagian perencanaan.' }
  ];
  const hakAkses = ['Pelihat', 'Pemberi komentar', 'Editor'];
  const orang = [
    { id: 'anggota', nama: 'Anggota Kelompok 3 (4 orang)', ava: 'K3', b: 2 },
    { id: 'guru', nama: 'Guru penilai', ava: 'G', b: 1 },
    { id: 'reviewer', nama: 'Kelompok 4 (auditor)', ava: 'K4', b: 1 },
    { id: 'praktisi', nama: 'Praktisi jaringan (penilai tamu)', ava: 'PJ', b: 1 },
    { id: 'kepsek', nama: 'Kepala sekolah (baca hasil final)', ava: 'KS', b: 0 }
  ];
  const bagianDok = ['Topologi dan tabel VLSM', 'Temuan audit tiga aspek', 'Rekomendasi AI dan verifikasi'];
  const versi = [
    { id: 'v1', waktu: '9 Des, 08.10', oleh: 'Rina', nama: 'Sebelum audit', isi: [0], ubah: 'menambahkan topologi dan tabel VLSM' },
    { id: 'v2', waktu: '9 Des, 08.40', oleh: 'Bima', isi: [0, 1], baru: 1, ubah: 'menambahkan temuan audit' },
    { id: 'v3', waktu: '9 Des, 09.15', oleh: 'Sari', isi: [0, 1, 2], baru: 2, ubah: 'menambahkan rekomendasi AI dan verifikasi' },
    { id: 'v4', waktu: '9 Des, 09.30', oleh: 'Dodi', isi: [0, 2], hapus: 1, ubah: 'nggak sengaja menghapus temuan audit' }
  ];
  const slide = [
    { id: 'sl1', t: 'Kebutuhan dan rancangan awal', k: 'topologi dan tabel VLSM', no: 1 },
    { id: 'sl2', t: 'Temuan audit', k: 'tiga aspek beserta skor', no: 2 },
    { id: 'sl3', t: 'Rekomendasi AI', k: 'diterima, ditolak, alasannya', no: 3 },
    { id: 'sl4', t: 'Rancangan perbaikan', k: 'hasil uji Packet Tracer', no: 4 },
    { id: 'sl5', t: 'Kesimpulan', k: 'keterbatasan dan rencana', no: 5 }
  ];

  let ctxNow = null;
  let aksesBeres = false;
  let versiPilih = '';
  let historiJalan = false;
  let versiBeres = false;

  Buku.aksi('k3-simpan-akses', (el) => {
    if (aksesBeres) return;
    const c = [];
    let salah = 0;
    let kosong = 0;
    orang.forEach((o) => {
      const v = $('akses-' + o.id).value;
      const baris = document.querySelector(`.baris-bagi[data-id="${o.id}"]`);
      baris.classList.remove('baris-ok', 'baris-err');
      if (v === '') { kosong++; return; }
      if (+v === o.b) baris.classList.add('baris-ok');
      else { salah++; baris.classList.add('baris-err'); c.push(`${o.nama}: ${hakAkses[+v]} ${+v > o.b ? 'kebesaran' : 'kekecilan'} buat perannya.`); }
    });
    const u = $('akses-umum').value;
    if (u === '') kosong++;
    else if (u !== '0') { salah++; c.push('Akses umum lewat link itu berisiko: tautan bisa diteruskan ke siapa saja' + (u === '2' ? ' dan mereka bisa mengubah/menghapus isi.' : '.')); }
    const papan = $('cek-akses');
    if (kosong) { Buku.tanggapi(papan, 'info', `Masih ada ${kosong} pilihan kosong.`); return; }
    if (!salah) {
      aksesBeres = true; el.disabled = true;
      document.querySelectorAll('.dialog-bagi select').forEach((s) => { s.disabled = true; });
      Buku.tanggapi(papan, 'ok', 'Pas: anggota Editor, guru/auditor/praktisi Pemberi komentar, kepala sekolah Pelihat, akses umum Dibatasi.');
      Buku.bunyi('benar'); ctxNow.beres();
    } else {
      for (let i = 0; i < salah; i++) ctxNow.salah();
      Buku.tanggapi(papan, 'err', c.join('<br>')); Buku.bunyi('salah');
    }
  });

  const gambarDok = (vi, sorot) => {
    const v = versi[vi];
    $('dok-versi').innerHTML = '<div class="judul-dok">20261209_Kel3_Evaluasi-Topologi</div>' + bagianDok.map((b, i) => {
      if (v.isi.includes(i)) return `<div class="bagian-dok${sorot && v.baru === i ? ' baru' : ''}"><b>${i + 1}.</b> ${b}<span class="garis-palsu"></span><span class="garis-palsu pendek"></span></div>`;
      if (sorot && v.hapus === i) return `<div class="bagian-dok hapus"><b>${i + 1}.</b> ${b}</div>`;
      return '';
    }).join('');
  };
  const gambarDaftar = (aktif) => {
    $('daftar-versi').innerHTML = '<p class="judul-daftar">histori versi</p>' + versi.slice().reverse().map((v) =>
      `<button type="button" class="baris-versi${versiPilih === v.id ? ' dipilih' : ''}${aktif === v.id ? ' diputar' : ''}" data-aksi="k3-pilih-versi" data-versi="${v.id}" aria-pressed="${versiPilih === v.id}"><b>${v.waktu}${v.nama ? ` · “${v.nama}”` : ''}</b><small>${v.oleh} ${v.ubah}</small></button>`).join('');
  };
  Buku.aksi('k3-pilih-versi', (el) => {
    if (historiJalan || versiBeres) return;
    versiPilih = el.dataset.versi;
    const vi = +versiPilih.slice(1) - 1;
    gambarDaftar(versiPilih); gambarDok(vi, false); Buku.bunyi('ketuk');
    $('info-versi').textContent = `Pratinjau versi ${versi[vi].waktu} (${versi[vi].oleh}). Tekan pulihkan kalau ini yang benar.`;
  });
  Buku.aksi('k3-putar', () => {
    if (historiJalan || versiBeres) return;
    historiJalan = true; versiPilih = '';
    versi.reduce((pr, v, i) => pr.then(() => {
      gambarDaftar(v.id); gambarDok(i, true); Buku.bunyi('kertas');
      $('info-versi').textContent = `${v.waktu}: ${v.oleh} ${v.ubah}.`;
      return Buku.jeda(1000);
    }), Promise.resolve()).then(() => {
      historiJalan = false;
      $('info-versi').textContent = 'Versi terakhir kehilangan Temuan audit. Ketuk versi yang mau dipulihkan.';
    });
  });
  Buku.aksi('k3-pulihkan', (el) => {
    if (historiJalan || versiBeres) return;
    const papan = $('cek-versi');
    if (!versiPilih) { Buku.tanggapi(papan, 'info', 'Pilih dulu satu versi di histori.'); return; }
    if (versiPilih === 'v3') {
      versiBeres = true; gambarDok(2, false);
      Buku.tanggapi(papan, 'ok', 'Tepat! Versi 09.15 (Sari) masih lengkap 3 bagian. Habis dipulihkan, kasih nama versi “Final” dan ingatkan teman pakai mode Saran.');
      Buku.bunyi('benar'); el.disabled = true; $('tombol-putar').disabled = true; ctxNow.beres();
    } else {
      ctxNow.salah(); Buku.bunyi('salah');
      Buku.tanggapi(papan, 'err', versiPilih === 'v4' ? 'Versi ini justru yang kehilangan Temuan audit.' : `Versi ini lengkap sampai waktunya, tapi kerjaan teman sesudahnya (${versiPilih === 'v1' ? 'temuan audit dan rekomendasi AI' : 'rekomendasi AI'}) ikut hilang. Cari versi terbaru yang masih lengkap.`);
    }
  });

  Buku.kasus({
    id: 'k3', batas: 480,
    cerita: 'Rancangan sudah diaudit dan diperbaiki. Sekarang giliran Dokumentator: folder Drive kelompok campur aduk, hak akses belum diatur, dan ada bagian dokumen yang tiba-tiba hilang.',
    tujuan: ['Taruh berkas di folder 01–05', 'Atur hak akses sesuai peran', 'Pulihkan versi dokumen yang benar', 'Urutkan 5 slide presentasi'],
    ringkasan: [
      'Folder: 01-Perencanaan, 02-Evaluasi, 03-Konfigurasi, 04-Dokumentasi, 05-Presentasi.',
      'Anggota = Editor, guru/reviewer/praktisi = Pemberi komentar, pembaca = Pelihat, akses umum Dibatasi.',
      'Pulihkan versi terbaru yang masih lengkap.'
    ],
    tahap: [
      {
        judul: 'Susun berkas ke folder',
        instruksi: 'Lihat bagian <b>Isi</b> di nama berkas, lalu masukkan ke subfolder yang pas.',
        petunjuk: 'Perencanaan = hasil P9 (topologi, VLSM, RAB). Evaluasi = lembar evaluasi, log AI, verifikasi. Konfigurasi = .pkt dan export. Dokumentasi = foto & tangkapan layar. Presentasi = slide final.',
        jalankan: (area, ctx) => {
          Buku.seretLepas({
            wadah: area, kelas: 'lima-amplop amplop-folder', judulTumpukan: 'Berkas yang belum dirapikan',
            item: berkasDrive.map((b) => ({ id: b.id, html: `<span class="nama-berkas">${b.t}</span>` })),
            kotak: Object.keys(folder).map((k) => ({ id: k, label: folder[k], html: `${Buku.ikon('folder', 20)}<b>${folder[k]}</b><small>${isiFolder[k]}</small>` })),
            benar: (i, k) => berkasDrive.find((b) => b.id === i).b === k,
            jelas: (i, k, ok) => { const b = berkasDrive.find((x) => x.id === i); return ok ? `${folder[k]}: ${b.j}` : `Bukan ${folder[k]}. Lihat isinya lagi.`; },
            salah: ctx.salah, selesai: ctx.beres
          });
        }
      },
      {
        judul: 'Atur hak akses',
        instruksi: 'Ini tiruan dialog <b>Bagikan</b> folder kelompok. Pilih hak akses tiap orang, lalu atur akses umum.',
        petunjuk: 'Kasih hak sekecil mungkin yang masih cukup. Yang ikut mengerjakan = Editor, yang memberi masukan = Pemberi komentar, yang cuma baca = Pelihat. Tautan publik bahaya.',
        jalankan: (area, ctx) => {
          ctxNow = ctx; aksesBeres = false;
          area.innerHTML = '<div class="dialog-bagi" role="group" aria-labelledby="judul-bagi"><p class="kepala-bagi" id="judul-bagi">Bagikan “MikroNet_XI-TKJT_Kelompok-3”</p>' +
            orang.map((o) => `<div class="baris-bagi" data-id="${o.id}"><span class="ava" aria-hidden="true">${o.ava}</span><label for="akses-${o.id}">${o.nama}</label>` +
              `<select class="garis-isi pendek" id="akses-${o.id}"><option value="">pilih</option>${hakAkses.map((a, i) => `<option value="${i}">${a}</option>`).join('')}</select></div>`).join('') +
            '<div class="akses-umum"><label for="akses-umum"><b>Akses umum</b></label><select class="garis-isi" id="akses-umum"><option value="">pilih</option><option value="0">Dibatasi (hanya yang ditambahkan)</option><option value="1">Siapa saja yang punya link: Pelihat</option><option value="2">Siapa saja yang punya link: Editor</option></select></div>' +
            '<p class="deret-pena kanan-saja"><button type="button" class="pena tebal" data-aksi="k3-simpan-akses">simpan</button></p></div><div class="coretan-pinggir" id="cek-akses" role="status" aria-live="polite"></div>';
        }
      },
      {
        judul: 'Pulihkan versi dokumen',
        instruksi: 'Bagian <b>Temuan audit</b> hilang. Tekan <b>putar histori</b> buat lihat perubahan dari waktu ke waktu, lalu pilih versi yang tepat.',
        petunjuk: 'Cari versi <i>terbaru</i> yang masih memuat 3 bagian. Versi lebih lama juga lengkap sampai waktunya, tapi kerjaan teman setelahnya ikut hilang.',
        jalankan: (area, ctx) => {
          ctxNow = ctx; versiPilih = ''; historiJalan = false; versiBeres = false;
          area.innerHTML = '<div class="wadah-versi"><div class="dok-versi miring" id="dok-versi" aria-live="polite"></div><div class="daftar-versi" id="daftar-versi"></div></div>' +
            '<p class="papan-info" id="info-versi" role="status" aria-live="polite">Dokumen sekarang (versi terakhir). Ada yang hilang? Putar historinya.</p>' +
            `<p class="deret-pena"><button type="button" class="pena" id="tombol-putar" data-aksi="k3-putar">${Buku.ikon('jam')}putar histori</button><button type="button" class="pena tebal" data-aksi="k3-pulihkan">pulihkan versi ini</button></p>` +
            '<div class="coretan-pinggir" id="cek-versi" role="status" aria-live="polite"></div>';
          gambarDaftar(''); gambarDok(3, false);
          Buku.miringAcak(area);
        }
      },
      {
        judul: 'Urutkan 5 slide',
        instruksi: 'Taruh kartu slide ke nomor urut yang runtut, dari kebutuhan sampai kesimpulan.',
        petunjuk: 'Alurnya: masalah awal → temuan → rekomendasi AI → perbaikan & uji → kesimpulan.',
        jalankan: (area, ctx) => {
          Buku.seretLepas({
            wadah: area, kelas: 'amplop-urut', kapasitas: 1, judulTumpukan: 'Kartu slide',
            item: slide.map((s) => ({ id: s.id, html: `<b>${s.t}</b><small>${s.k}</small>` })),
            kotak: slide.map((s) => ({ id: 'n' + s.no, label: 'Slide ' + s.no, html: `<b>slide ${s.no}</b>` })),
            benar: (i, k) => 'n' + slide.find((s) => s.id === i).no === k,
            jelas: (i, k, ok) => { const s = slide.find((x) => x.id === i); return ok ? `Slide ${s.no}: ${s.t}.` : `“${s.t}” belum pas di ${k.replace('n', 'slide ')}. Ingat alurnya.`; },
            salah: ctx.salah, selesai: ctx.beres
          });
        }
      }
    ]
  });
})();
