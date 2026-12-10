// kasus #6 (baru) - arsip berantakan: nama berkas & setelan berbagi
(() => {
  const { $ } = Buku;
  const potongan = [
    { id: 'p1', t: '20261209', slot: 's1' }, { id: 'p2', t: 'Kel3', slot: 's2' }, { id: 'p3', t: 'Evaluasi-Topologi', slot: 's3' }, { id: 'p4', t: 'v2', slot: 's4' },
    { id: 'p5', t: 'final-fix-banget', pengecoh: true }, { id: 'p6', t: 'Untitled', pengecoh: true }
  ];
  const slotNama = [{ id: 's1', n: 'Tanggal' }, { id: 's2', n: 'Kelompok' }, { id: 's3', n: 'Isi' }, { id: 's4', n: 'Versi' }];
  const gantiNama = [
    { lama: 'laporan fix banget.docx', isi: 'lembar verifikasi saran AI, versi pertama, 9 Des 2026, Kelompok 3', opsi: [
      { t: '20261209_Kel3_Lembar-Verifikasi_v1', ok: true, j: 'Tanggal, kelompok, isi, versi lengkap dan urut.' },
      { t: 'Kel3_lembar verifikasi FINAL', j: 'Tanpa tanggal & versi; “FINAL” bikin bingung kalau ada revisi.' },
      { t: '20261209_Lembar-Verifikasi', j: 'Kelompok dan versi tidak ada.' },
      { t: 'v1_Kel3_20261209_Verifikasi', j: 'Urutannya tidak sesuai format.' }] },
    { lama: 'Untitled presentation', isi: 'slide presentasi Kelompok 3, revisi ketiga, 9 Des 2026', opsi: [
      { t: '20261209_Kel3_Presentasi_v3', ok: true, j: 'Sesuai konvensi, versinya jelas.' },
      { t: 'Presentasi baru (3)', j: '“(3)” bukan penanda versi yang jelas.' },
      { t: '20261209_Kel3_Presentasi', j: 'Versinya tidak ada.' },
      { t: 'slide bener yang dipakai', j: 'Tidak informatif buat orang lain.' }] },
    { lama: 'foto1.jpg', isi: 'tangkapan layar uji ping PC tamu → server, 9 Des 2026, Kelompok 3', opsi: [
      { t: '20261209_Kel3_Uji-Ping-Tamu.jpg', ok: true, j: 'Isinya langsung kebaca dari nama.' },
      { t: 'foto1_revisi.jpg', j: 'Tetap tidak menjelaskan isi.' },
      { t: 'Kel3_foto.jpg', j: 'Tanpa tanggal dan isi.' },
      { t: '20261209_foto.jpg', j: 'Isi dan kelompok tidak jelas.' }] }
  ];
  const setelanBagi = [
    { id: 'a', nama: '20261209_Kel3_Log-Prompt-AI_v1', set: ['Anggota Kelompok 3: Editor', 'Akses umum: <b>Siapa saja yang punya link: Editor</b>'], b: 'benahi', j: 'Tautan edit bisa diteruskan ke siapa saja, log bisa diubah/dihapus. Ubah akses umum jadi Dibatasi.' },
    { id: 'b', nama: '20261202_Kel3_Tabel-VLSM_v2', set: ['Anggota Kelompok 3: Editor', 'Guru penilai: Pemberi komentar', 'Akses umum: Dibatasi'], b: 'tepat', j: 'Sesuai peran, tanpa tautan publik.' },
    { id: 'c', nama: '20261209_Kel3_Lembar-Verifikasi_v1', set: ['Anggota Kelompok 3: Editor', 'Guru penilai: <b>Editor</b>', 'Akses umum: Dibatasi'], b: 'benahi', j: 'Guru penilai cukup Pemberi komentar supaya masukan tidak langsung menimpa isi.' },
    { id: 'd', nama: '20261209_Kel3_Presentasi_v3', set: ['Anggota Kelompok 3: Editor', 'Kepala sekolah: Pelihat', 'Akses umum: Dibatasi'], b: 'tepat', j: 'Kepala sekolah cukup membaca hasil final.' },
    { id: 'e', nama: '20261209_Kel3_Export-Konfigurasi-R1.txt', set: ['Anggota Kelompok 3: Editor', 'Akses umum: <b>Siapa saja yang punya link: Pelihat</b>'], b: 'benahi', j: 'Berkas konfigurasi router bisa berisi info sensitif; jangan dibuka untuk siapa pun yang punya link.' },
    { id: 'f', nama: '20261209_Kel3_Uji-Ping-Tamu.jpg', set: ['Anggota Kelompok 3: Editor', 'Kelompok 4 (auditor): Pemberi komentar', 'Akses umum: Dibatasi'], b: 'tepat', j: 'Auditor kasih temuan lewat komentar; pas.' }
  ];
  let ctxNow = null;
  let belumDiaudit = 0;

  const segarNama = () => {
    const meja = $('meja-nama');
    const hasil = $('nama-jadi');
    if (!meja || !hasil) return;
    hasil.innerHTML = '<span class="label-mini">nama berkas:</span> <code>' + slotNama.map((s) => {
      const k = meja.querySelector(`.amplop[data-id="${s.id}"] .secarik`);
      return k ? Buku.esc(k.textContent) : `<span class="kosong">${s.n}</span>`;
    }).join('_') + '</code>';
  };
  Buku.aksi('k6-buka-berkas', (el) => {
    const buka = el.getAttribute('aria-expanded') !== 'true';
    el.setAttribute('aria-expanded', buka ? 'true' : 'false');
    $(el.getAttribute('aria-controls')).hidden = !buka;
    Buku.bunyi('kertas');
  });
  Buku.aksi('k6-vonis', (el) => {
    const box = el.closest('.berkas-drive');
    const f = setelanBagi.find((x) => x.id === box.dataset.id);
    const papan = box.querySelector('.coretan-pinggir');
    if (el.dataset.v === f.b) {
      box.querySelectorAll('[data-aksi="k6-vonis"]').forEach((b) => { b.disabled = true; });
      box.classList.add(f.b === 'benahi' ? 'dilingkari-merah' : 'dicentang-hijau');
      Buku.tanggapi(papan, 'ok', f.j); Buku.bunyi('benar');
      belumDiaudit--;
      $('info-audit').textContent = `${setelanBagi.length - belumDiaudit} dari 6 berkas sudah diaudit.`;
      if (!belumDiaudit) ctxNow.beres();
    } else {
      el.disabled = true;
      Buku.tanggapi(papan, 'err', f.b === 'benahi' ? 'Lihat lagi baris yang dicetak tebal. Ada yang berisiko.' : 'Setelan ini sebenarnya sudah sesuai peran.');
      Buku.bunyi('salah'); ctxNow.salah();
    }
  });

  Buku.kasus({
    id: 'k6', batas: 420,
    cerita: 'Teknisi sekolah mau pindah tugas. Penggantinya dapat folder Drive yang berantakan: nama berkas asal-asalan dan setelan berbagi yang mencurigakan. Bongkar sebelum ada data bocor.',
    tujuan: ['Rakit nama TanggalKelompok_Isi_Versi', 'Ganti nama berkas yang tidak jelas', 'Temukan setelan berbagi yang berisiko', 'Ingat istilah dokumentasi'],
    ringkasan: [
      'Format nama: 20261209_Kel3_Evaluasi-Topologi_v2.',
      'Hindari “Siapa saja yang punya link”, apalagi sebagai Editor.',
      'Hak akses sekecil mungkin yang masih cukup.'
    ],
    tahap: [
      {
        judul: 'Rakit nama berkas',
        instruksi: 'Berkas: <i>hasil evaluasi topologi Kelompok 3, versi kedua, 9 Desember 2026</i>. Seret potongan nama ke slotnya. Ada potongan pengecoh, biarkan saja.',
        petunjuk: 'Urutannya Tanggal (tahun-bulan-tanggal tanpa spasi), Kelompok, Isi, Versi. “final-fix-banget” dan “Untitled” contoh nama buruk.',
        jalankan: (area, ctx) => {
          area.innerHTML = '<div id="meja-nama"></div><p class="nama-jadi" id="nama-jadi" aria-live="polite"></p>';
          Buku.seretLepas({
            wadah: $('meja-nama'), kelas: 'amplop-urut amplop-nama', kapasitas: 1, judulTumpukan: 'Potongan nama',
            item: potongan.map((p) => ({ id: p.id, html: p.t, pengecoh: p.pengecoh })),
            kotak: slotNama.map((s) => ({ id: s.id, label: s.n, html: `<b>${s.n}</b>` })),
            benar: (i, k) => potongan.find((p) => p.id === i).slot === k,
            jelas: (i, k, ok) => {
              const p = potongan.find((x) => x.id === i);
              const s = slotNama.find((x) => x.id === k);
              setTimeout(segarNama, 0);
              if (ok) return `“${p.t}” pas di slot ${s.n}.`;
              return p.pengecoh ? `“${p.t}” justru contoh nama yang harus dihindari.` : `“${p.t}” bukan bagian ${s.n}.`;
            },
            salah: ctx.salah,
            selesai: () => { setTimeout(() => { segarNama(); $('nama-jadi').classList.add('jadi'); }, 0); ctx.beres(); }
          });
          segarNama();
        }
      },
      {
        judul: 'Ganti nama berkas',
        instruksi: 'Tiga berkas namanya asal. Pilih nama baru yang sesuai konvensi.',
        petunjuk: 'Cek empat unsur: tanggal (20261209), kelompok (Kel3), isi yang jelas, versi (v1, v2, …), dipisah garis bawah dengan urutan itu.',
        jalankan: (area, ctx) => {
          let ke = 0;
          const soal = () => {
            const g = gantiNama[ke];
            const w = document.createElement('div');
            w.className = 'blok-ganti';
            w.innerHTML = `<div class="berkas-lama">${Buku.ikon('berkas', 24)}<span><s>${g.lama}</s><small>isi: ${g.isi}</small></span></div>`;
            area.appendChild(w);
            Buku.pilihanGanda({ wadah: w, soal: `${ke + 1}/3. Nama baru yang tepat …`, opsi: g.opsi, salah: ctx.salah, selesai: () => {
              w.querySelector('.berkas-lama').classList.add('diganti');
              ke++;
              if (ke < gantiNama.length) soal(); else ctx.beres();
            } });
          };
          soal();
        }
      },
      {
        judul: 'Audit setelan berbagi',
        instruksi: 'Buka tiap kartu berkas untuk lihat siapa saja yang punya akses. Putuskan: <b>sudah tepat</b> atau <b>perlu dibenahi</b>.',
        petunjuk: 'Tanda bahaya: “Siapa saja yang punya link”, berkas konfigurasi yang dibuka untuk umum, dan hak yang lebih besar dari perannya (misal guru penilai jadi Editor).',
        jalankan: (area, ctx) => {
          ctxNow = ctx; belumDiaudit = setelanBagi.length;
          area.innerHTML = '<div class="daftar-drive">' + setelanBagi.map((f) =>
            `<div class="berkas-drive" data-id="${f.id}"><button type="button" class="kepala-drive" data-aksi="k6-buka-berkas" aria-expanded="false" aria-controls="setelan-${f.id}">${Buku.ikon('berkas')}<span class="nama-berkas">${f.nama}</span><span class="lipat" aria-hidden="true">▾</span></button>` +
            `<div class="setelan-drive" id="setelan-${f.id}" hidden><ul>${f.set.map((s) => `<li>${s}</li>`).join('')}</ul>` +
            `<p class="deret-pena"><button type="button" class="pena kecil" data-aksi="k6-vonis" data-v="tepat">${Buku.ikon('cek', 18)}sudah tepat</button><button type="button" class="pena kecil" data-aksi="k6-vonis" data-v="benahi">${Buku.ikon('silang', 18)}perlu dibenahi</button></p>` +
            '<div class="coretan-pinggir" role="status" aria-live="polite"></div></div></div>').join('') +
            '</div><p class="papan-info" id="info-audit" role="status" aria-live="polite">0 dari 6 berkas sudah diaudit.</p>';
        }
      },
      {
        judul: 'Kunci istilah dokumentasi',
        instruksi: 'Tulis istilah yang tepat.',
        petunjuk: 'Unsur terakhir nama berkas = versi. Anggota yang mengerjakan = Editor. Masukan tanpa menimpa = mode Saran.',
        jalankan: (area, ctx) => {
          let sisa = 3;
          const satu = () => { if (!--sisa) ctx.beres(); };
          Buku.isianSingkat({ wadah: area, id: 'isian-k6-1', soal: '1. Format nama berkas: Tanggal Kelompok _ Isi _ …', terima: ['versi', 'version', 'nomor versi'], kunci: 'Versi', j: 'Contoh: _v2.', salah: ctx.salah, selesai: satu });
          Buku.isianSingkat({ wadah: area, id: 'isian-k6-2', soal: '2. Hak akses Drive untuk anggota kelompok yang ikut mengerjakan dokumen …', terima: ['editor', 'edit', 'pengedit'], kunci: 'Editor', j: 'Anggota perlu mengubah isi.', salah: ctx.salah, selesai: satu });
          Buku.isianSingkat({ wadah: area, id: 'isian-k6-3', soal: '3. Biar masukan tidak langsung menimpa tulisan teman, pakai komentar atau mode …', terima: ['saran', 'mode saran', 'suggesting', 'menyarankan'], kunci: 'Saran', j: 'Mode Saran menampilkan usulan yang bisa diterima/ditolak pemilik.', salah: ctx.salah, selesai: satu });
        }
      }
    ]
  });
})();
