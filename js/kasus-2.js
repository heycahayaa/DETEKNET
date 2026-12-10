// kasus #2 - adaptasi misi 2 "Periksa Fakta AI": prompt aman, templat prompt, grafik anomali, istilah
(() => {
  const { $ } = Buku;
  const dataPrompt = [
    { id: 'd1', t: 'Lab TKJ butuh 40 host', b: 'aman', j: 'jumlah host dibutuhkan untuk menilai efisiensi.' },
    { id: 'd2', t: 'Password WiFi: Sawit#2026', b: 'samar', j: 'tulis PASSWORD-DISAMARKAN.' },
    { id: 'd3', t: 'IP publik sekolah 103.47.xx.xx', b: 'samar', j: 'ganti jadi IP-PUBLIK.' },
    { id: 'd4', t: 'Tabel VLSM 192.168.20.0/23', b: 'aman', j: 'IP privat aman dipakai sebagai contoh.' },
    { id: 'd5', t: 'Nama dan NIS siswa pengguna lab', b: 'samar', j: 'data pribadi dilindungi UU PDP; cukup jumlah host.' },
    { id: 'd6', t: 'Satu switch inti 24 port, satu uplink', b: 'aman', j: 'deskripsi topologi dibutuhkan dan tidak rahasia.' },
    { id: 'd7', t: 'Username admin router: admin-tkj', b: 'samar', j: 'akun admin tidak perlu untuk menilai rancangan.' },
    { id: 'd8', t: 'WiFi tamu satu VLAN dengan server', b: 'aman', j: 'kelemahan rancangan boleh dibahas tanpa data rahasia.' },
    { id: 'd9', t: 'Nomor HP admin jaringan', b: 'samar', j: 'data pribadi, tidak ada hubungannya dengan analisis.' },
    { id: 'd10', t: 'Ada 3 access point untuk WiFi siswa', b: 'aman', j: 'jumlah perangkat membantu menilai rancangan.' }
  ];
  const slotPrompt = [
    { soal: 'Baris <b>Peranmu</b> paling pas diisi …', opsi: [
      { t: 'auditor jaringan untuk sekolah menengah kejuruan.', ok: true, j: 'Peran jelas bikin jawaban AI fokus ke audit.' },
      { t: 'peretas yang mencoba membobol router sekolah.', j: 'Tidak etis dan bukan tujuan audit.' },
      { t: '(dikosongkan saja)', j: 'Tanpa peran, jawaban AI cenderung umum.' }] },
    { soal: 'Baris <b>Rancangan kami</b> paling pas diisi …', opsi: [
      { t: '[deskripsi topologi dan tabel VLSM, tanpa password, tanpa IP publik]', ok: true, j: 'Data teknis secukupnya, yang sensitif disamarkan.' },
      { t: '[salinan konfigurasi router lengkap dengan password]', j: 'Password tidak boleh masuk ke layanan AI.' },
      { t: '[foto kartu pelajar semua anggota]', j: 'Data pribadi tidak dibutuhkan dan wajib dilindungi.' }] },
    { soal: 'Baris <b>Tugas</b> paling pas diisi …', opsi: [
      { t: 'evaluasi efisiensi alamat IP, keamanan, dan skalabilitas; maksimal 5 rekomendasi.', ok: true, j: 'Spesifik sesuai rubrik dan jumlahnya dibatasi.' },
      { t: 'buatkan laporan lengkap supaya kami tinggal mengumpulkan.', j: 'Tidak jujur; AI cuma alat bantu analisis.' },
      { t: 'tebak saja apakah jaringan kami bagus.', j: 'Terlalu kabur, susah diverifikasi.' }] },
    { soal: 'Kalimat <b>penutup</b> prompt yang paling pas …', opsi: [
      { t: 'Tandai bagian yang kamu tidak yakin kebenarannya.', ok: true, j: 'Membantu Pemeriksa Fakta memilih yang dicek duluan.' },
      { t: 'Jawab dengan yakin walaupun tidak tahu.', j: 'Malah memancing halusinasi AI.' },
      { t: 'Jangan sertakan alasan apa pun.', j: 'Tanpa alasan, rekomendasi susah diverifikasi.' }] }
  ];
  const lalulintas = [
    ['00', 3, 3], ['02', 46, 3], ['04', 41, 3], ['06', 9, 8], ['08', 63, 60], ['10', 68, 65],
    ['12', 52, 50], ['14', 66, 62], ['16', 30, 28], ['18', 12, 10], ['20', 7, 6], ['22', 4, 4]
  ];
  const jamAnomali = ['02', '04'];
  const SKALA = 72;
  let ctxNow = null;
  let grafikBeres = false;

  Buku.aksi('k2-tandai-jam', (el) => {
    if (grafikBeres) return;
    el.setAttribute('aria-pressed', el.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    Buku.bunyi('ketuk');
  });
  Buku.aksi('k2-cek-anomali', (el) => {
    if (grafikBeres) return;
    const pilih = [...document.querySelectorAll('.batang[aria-pressed="true"]')].map((b) => b.dataset.jam);
    const papan = $('cek-anomali');
    if (!pilih.length) { Buku.tanggapi(papan, 'info', 'Ketuk dulu batang jam yang janggal.'); return; }
    const lebih = pilih.filter((j) => !jamAnomali.includes(j));
    const kurang = jamAnomali.filter((j) => !pilih.includes(j));
    if (!lebih.length && !kurang.length) {
      grafikBeres = true; el.disabled = true;
      document.querySelectorAll('.batang').forEach((b) => { b.disabled = true; if (jamAnomali.includes(b.dataset.jam)) b.classList.add('anomali'); });
      Buku.tanggapi(papan, 'ok', 'Tepat! Jam 02.00 dan 04.00 melonjak ke 40-an Mbps, padahal normalnya ±3 Mbps. Ini anomali.');
      Buku.bunyi('benar');
      Buku.pilihanGanda({
        wadah: $('tindakan-admin'), soal: 'Sistem sudah menandai anomali. Tindakan admin yang paling tepat …',
        opsi: [
          { t: 'Memeriksa PC Lab TKJ-07, memindai malware, lalu memutuskan perlu diblokir atau tidak', ok: true, j: 'ML cuma menandai; keputusan tetap di manusia.' },
          { t: 'Mematikan seluruh jaringan sekolah malam itu juga', j: 'Berlebihan; anomali cuma dari satu PC.' },
          { t: 'Mengabaikannya karena terjadi malam hari', j: 'Justru lalu lintas malam yang tinggi itu janggal.' },
          { t: 'Menambah bandwidth internet sekolah', j: 'Masalahnya perilaku menyimpang, bukan kurang bandwidth.' }
        ],
        salah: ctxNow.salah, selesai: ctxNow.beres
      });
    } else {
      const c = [];
      if (lebih.length) c.push(`Jam ${lebih.join(', ')} masih sesuai pola normal (batang hampir sama dengan garis baseline). Ramai belum tentu janggal.`);
      if (kurang.length) c.push('Masih ada jam yang batangnya jauh di atas baseline.');
      Buku.tanggapi(papan, 'err', c.join(' ')); Buku.bunyi('salah'); ctxNow.salah();
    }
  });

  Buku.kasus({
    id: 'k2', batas: 420,
    cerita: 'Penanya AI kelompokmu mau minta rekomendasi ke layanan AI. Sebelum prompt dikirim, pastikan tidak ada data sensitif yang bocor. Habis itu, admin sekolah menunjukkan grafik lalu lintas yang ditandai sistem machine learning. Ada yang aneh.',
    tujuan: ['Pilah data: boleh ditulis atau disamarkan', 'Lengkapi templat prompt yang etis', 'Temukan anomali dari baseline', 'Ingat istilah AI & ML'],
    ringkasan: [
      'Password, IP publik, akun admin, dan data pribadi jangan masuk ke layanan AI.',
      'Prompt bagus: peran, konteks, rancangan tanpa data sensitif, tugas spesifik, format, minta AI menandai yang tidak yakin.',
      'Machine learning belajar baseline lalu menandai perilaku yang menyimpang.'
    ],
    tahap: [
      {
        judul: 'Pilah data untuk prompt',
        instruksi: 'Mana yang <b>boleh ditulis</b> di prompt, mana yang harus <b>disamarkan/dihapus</b>?',
        petunjuk: 'Tanya dua hal: data ini perlu untuk menilai rancangan? Data ini rahasia/pribadi? Password, IP publik, akun admin, nama, NIS, nomor HP → samarkan.',
        jalankan: (area, ctx) => {
          Buku.seretLepas({
            wadah: area, kelas: 'dua-amplop',
            item: dataPrompt.map((d) => ({ id: d.id, html: d.t })),
            kotak: [
              { id: 'aman', label: 'Boleh ditulis', html: '<b>Boleh ditulis</b><small>dibutuhkan untuk analisis</small>' },
              { id: 'samar', label: 'Samarkan atau hapus', html: '<b>Samarkan / hapus</b><small>data sensitif / pribadi</small>' }
            ],
            benar: (i, k) => dataPrompt.find((d) => d.id === i).b === k,
            jelas: (i, k, ok) => { const d = dataPrompt.find((x) => x.id === i); return `${ok ? '' : 'Bukan di situ. '}“${d.t}”: ${d.j}`; },
            salah: ctx.salah, selesai: ctx.beres
          });
        }
      },
      {
        judul: 'Lengkapi templat prompt',
        instruksi: 'Isi bagian kosong di templat satu per satu.',
        petunjuk: 'Prompt bagus punya peran jelas, data secukupnya tanpa yang sensitif, tugas spesifik sesuai rubrik, dan minta AI menandai bagian yang tidak yakin.',
        jalankan: (area, ctx) => {
          area.innerHTML = '<div class="kertas-prompt" aria-label="Templat prompt">' +
            '<p><b>Peranmu:</b> <span class="rumpang" id="rumpang-0">________</span></p>' +
            '<p><b>Konteks:</b> jaringan SMK, Lab TKJ 40 host, Lab RPL 40 host, kantor guru 25 host, WiFi siswa 100 host, server 6 host.</p>' +
            '<p><b>Rancangan kami:</b> <span class="rumpang" id="rumpang-1">________</span></p>' +
            '<p><b>Tugas:</b> <span class="rumpang" id="rumpang-2">________</span></p>' +
            '<p><b>Format:</b> tabel aspek, temuan, rekomendasi, alasan.</p>' +
            '<p><span class="rumpang" id="rumpang-3">________</span></p></div><div id="soal-rumpang"></div>';
          let ke = 0;
          const ketik = (el, teks) => {
            el.classList.add('terisi');
            if (!Buku.gerak()) { el.textContent = teks; return; }
            let i = 0;
            el.textContent = '';
            const t = setInterval(() => { i += 2; el.textContent = teks.slice(0, i); if (i >= teks.length) clearInterval(t); }, 18);
          };
          const soal = () => {
            const s = slotPrompt[ke];
            $('soal-rumpang').innerHTML = '';
            area.querySelectorAll('.rumpang').forEach((x, i) => x.classList.toggle('sekarang', i === ke));
            Buku.pilihanGanda({
              wadah: $('soal-rumpang'), soal: `${ke + 1}/4. ${s.soal}`, opsi: s.opsi, salah: ctx.salah,
              selesai: () => {
                ketik($('rumpang-' + ke), s.opsi.find((x) => x.ok).t);
                ke++;
                if (ke < slotPrompt.length) setTimeout(() => { if (area.isConnected) soal(); }, Buku.gerak() ? 900 : 50);
                else { area.querySelectorAll('.rumpang').forEach((x) => x.classList.remove('sekarang')); ctx.beres(); }
              }
            });
          };
          soal();
        }
      },
      {
        judul: 'Mata mesin: baca grafik',
        instruksi: 'Sistem ML sudah belajar pola normal (garis putus <span class="contoh-baseline">baseline</span>). Ketuk batang jam yang <b>menyimpang jauh</b> dari pola normalnya, lalu periksa.',
        petunjuk: 'Bandingkan batang dengan garis baseline di batang yang sama, bukan dengan batang lain. Jam pelajaran memang ramai; yang janggal itu lonjakan saat harusnya sepi.',
        jalankan: (area, ctx) => {
          ctxNow = ctx; grafikBeres = false;
          area.innerHTML = '<div class="wadah-grafik"><p class="judul-grafik">Lalu lintas PC Lab TKJ-07 (Mbps), Selasa</p><div class="grafik" id="grafik" role="group" aria-label="Grafik lalu lintas per 2 jam">' +
            lalulintas.map(([jam, v, n]) => `<button type="button" class="batang" data-aksi="k2-tandai-jam" data-jam="${jam}" aria-pressed="false" aria-label="Pukul ${jam}.00, ${v} Mbps, normal ${n} Mbps">` +
              `<span class="isi-batang" style="height:0%" data-h="${(v / SKALA * 100).toFixed(1)}"></span><span class="garis-normal" style="bottom:${(n / SKALA * 100).toFixed(1)}%"></span><span class="jam-batang">${jam}</span></button>`).join('') +
            '</div><p class="keterangan-grafik"><span class="kt kt-isi"></span>hari ini <span class="kt kt-normal"></span>pola normal <span class="kt kt-tanda"></span>ditandai</p></div>' +
            '<p class="deret-pena"><button type="button" class="pena tebal" data-aksi="k2-cek-anomali">periksa tanda</button></p><div class="coretan-pinggir" id="cek-anomali" role="status" aria-live="polite"></div><div id="tindakan-admin"></div>';
          area.querySelectorAll('.isi-batang').forEach((b, i) => {
            setTimeout(() => { b.style.height = b.dataset.h + '%'; }, Buku.gerak() ? 120 + i * 70 : 0);
          });
        }
      },
      {
        judul: 'Kunci istilah',
        instruksi: 'Tulis istilah yang tepat. Huruf besar/kecil bebas.',
        petunjuk: 'Pola normal = baseline. Jawaban AI meyakinkan tapi salah = halusinasi. ML belajar dari data.',
        jalankan: (area, ctx) => {
          let sisa = 3;
          const satu = () => { if (!--sisa) ctx.beres(); };
          Buku.isianSingkat({ wadah: area, id: 'isian-k2-1', soal: '1. Gambaran perilaku normal jaringan sebagai pembanding deteksi anomali disebut …', terima: ['baseline', 'base line', 'garis dasar', 'pola normal'], kunci: 'baseline', j: 'Pola normal yang dipelajari model.', salah: ctx.salah, selesai: satu });
          Buku.isianSingkat({ wadah: area, id: 'isian-k2-2', soal: '2. Jawaban AI yang terdengar meyakinkan tapi tidak sesuai fakta disebut …', terima: ['halusinasi', 'halusinasi ai', 'hallucination'], kunci: 'halusinasi', j: 'Makanya saran AI wajib dicek.', salah: ctx.salah, selesai: satu });
          Buku.isianSingkat({ wadah: area, id: 'isian-k2-3', soal: '3. Machine learning membuat komputer belajar mengenali pola dari …', terima: ['data', 'data latih', 'data latihan', 'kumpulan data'], kunci: 'data', j: 'Belajar dari data, bukan aturan yang ditulis satu-satu.', salah: ctx.salah, selesai: satu });
        }
      }
    ]
  });
})();
