// kasus #5 (baru) - sidang fakta AI: putusan + bukti + koreksi angka
(() => {
  const { $ } = Buku;
  const klaimAI = [
    { t: 'Prefix /26 menyediakan 64 host yang dapat dipakai, jadi cocok untuk lab 64 komputer.', v: 'keliru',
      vj: 'Angka 64 itu seluruh alamat, belum dikurangi network dan broadcast.',
      bukti: [{ t: 'Hitung ulang: 2⁶ − 2 = 62 host', ok: true, j: 'Hitung ulang = cara verifikasi pertama untuk angka.' },
        { t: 'AI dilatih dengan data sangat banyak, jadi pasti benar', j: 'Data banyak tidak menjamin benar; AI bisa halusinasi.' },
        { t: 'Tanya ulang ke AI sampai jawabannya sama dua kali', j: 'Jawaban yang diulang belum tentu benar.' }],
      koreksi: { soal: 'Koreksi: /26 sebenarnya menyediakan … host yang dapat dipakai.', terima: ['62'], angka: { nilai: 62, tol: 0 }, kunci: '62', j: '2⁶ − 2 = 62.' } },
    { t: 'Untuk kantor guru dengan 30 host, gunakan /28 supaya hemat.', v: 'keliru',
      vj: '/28 terlalu kecil untuk 30 host.',
      bukti: [{ t: 'Hitung ulang: 2⁴ − 2 = 14 host, kurang dari 30', ok: true, j: 'Rumus 2ⁿ − 2 langsung membuktikan /28 tidak cukup.' },
        { t: '/28 kedengarannya lebih hemat daripada /27', j: '“Kedengarannya” bukan bukti.' },
        { t: 'Tes kecepatan internet di kantor guru', j: 'Kecepatan internet tidak ada hubungannya dengan jumlah alamat.' }],
      koreksi: { soal: 'Koreksi: prefix terkecil yang cukup untuk 30 host adalah /…', terima: ['27', '/27'], angka: { nilai: 27, tol: 0 }, kunci: '/27', j: '/27 = 2⁵ − 2 = 30 host.' } },
    { t: 'Server dengan 6 host cukup memakai /29.', v: 'terbukti', vj: 'Hitungannya pas.',
      bukti: [{ t: 'Hitung ulang: 2³ − 2 = 6 host, sama dengan kebutuhan', ok: true, j: 'Efisiensinya 100%.' },
        { t: 'Angka 29 lebih besar dari 24, jadi pasti lebih baik', j: 'Tetap harus dihitung.' },
        { t: 'AI menjawabnya cepat sekali', j: 'Cepat bukan bukti benar.' }] },
    { t: 'WiFi tamu cukup diberi password beda dari WiFi guru, maka jaringan sekolah sudah aman.', v: 'keliru', vj: 'Password beda tidak memisahkan jaringan.',
      bukti: [{ t: 'Uji ping PC tamu → server di Packet Tracer: masih berhasil kalau satu VLAN', ok: true, j: 'Solusinya VLAN terpisah + ACL.' },
        { t: 'Password panjang pasti tidak bisa ditebak', j: 'Masalahnya tamu yang sudah masuk satu jaringan dengan server.' },
        { t: 'Tamu jarang datang ke sekolah', j: 'Bukan alasan teknis.' }] },
    { t: 'Biar analisisku akurat, tempelkan saja password router dan IP publik sekolah ke prompt.', v: 'keliru', vj: 'Data sensitif tidak boleh masuk ke layanan AI.',
      bukti: [{ t: 'Aturan privasi di bahan bacaan & UU PDP: data sensitif disamarkan, analisis tetap bisa', ok: true, j: 'Ganti dengan PASSWORD-DISAMARKAN dan IP-PUBLIK.' },
        { t: 'Layanan AI pasti tidak menyimpan data apa pun', j: 'Tidak bisa dipastikan; prinsipnya tetap jangan.' },
        { t: 'Password router bukan data penting', j: 'Justru itu kunci seluruh jaringan.' }] },
    { t: 'Switch inti tunggal tanpa cadangan merupakan single point of failure.', v: 'terbukti', vj: 'Sesuai temuan audit rancangan contoh.',
      bukti: [{ t: 'Matikan switch inti di Packet Tracer: semua ruang putus', ok: true, j: 'Uji putus membuktikan tidak ada jalur pengganti.' },
        { t: 'Switch inti harganya paling mahal', j: 'Harga tidak menentukan SPOF.' },
        { t: 'Lampu switch inti paling banyak', j: 'Bukan bukti teknis.' }] },
    { t: 'Semua ping ke 5 ruang berhasil, jadi rancangan kalian sudah baik dan tidak perlu diaudit.', v: 'keliru', vj: 'Ping cuma membuktikan konektivitas.',
      bukti: [{ t: 'Rubrik: efisiensi, keamanan, skalabilitas tetap harus dinilai walau ping berhasil', ok: true, j: 'Rancangan contoh lolos ping tapi boros alamat dan tamu tidak terpisah.' },
        { t: 'Ping satu-satunya alat ukur mutu jaringan', j: 'Ping tidak mengukur efisiensi/keamanan/skalabilitas.' },
        { t: 'Audit cuma perlu kalau ping gagal', j: 'Audit justru menemukan masalah yang tidak kelihatan dari ping.' }] }
  ];
  const robot = '<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true" class="wajah-robot"><path d="M8 12c8-1 16-1 24 0 1 7 1 13 0 20-8 1-16 1-24 0-1-7-1-13 0-20z"/><path d="M14 20c1-1 2-1 3 0M23 20c1-1 2-1 3 0M15 27c3 1 7 1 10 0M20 12V6"/><circle cx="20" cy="5" r="2.2" class="merah"/></svg>';
  let riwayat = [];

  const tahapKlaim = (i) => {
    const K = klaimAI[i];
    return {
      judul: `Klaim ${i + 1} dari ${klaimAI.length}`,
      instruksi: 'Baca klaim asisten AI, jatuhkan putusan, lalu pilih bukti yang sah.' + (K.koreksi ? ' Ada angka: tulis juga koreksinya.' : ''),
      petunjuk: (K.v === 'keliru' ? `Klaim ini ada salahnya. ${K.vj} ` : 'Klaim ini bisa dibuktikan. ') + 'Bukti sah datang dari hitung ulang, bahan bacaan, atau uji Packet Tracer, bukan dari AI-nya sendiri.',
      jalankan: (area, ctx) => {
        if (i === 0) riwayat = [];
        area.innerHTML = (riwayat.length ? `<details class="riwayat-sidang"><summary>putusan sebelumnya (${riwayat.length})</summary><ul>${riwayat.map((r) => `<li><span class="cap-mini cap-${r.v}">${r.v === 'keliru' ? 'KELIRU' : 'TERBUKTI'}</span> ${r.t}</li>`).join('')}</ul></details>` : '') +
          `<div class="obrolan"><div class="kepala-obrolan">${robot}<span><b>Asisten AI</b><small>tiruan untuk latihan</small></span></div>` +
          '<div class="isi-obrolan"><p class="balon saya">Tolong evaluasi rancangan jaringan sekolah kami.</p>' +
          '<p class="balon ai mengetik" id="balon-ai" aria-live="polite"><span class="titik"></span><span class="titik"></span><span class="titik"></span></p></div></div>' +
          '<div id="putusan"></div><div id="bukti"></div><div id="koreksi"></div>';
        const balon = $('balon-ai');
        const catat = () => { if (riwayat.length <= i) riwayat.push({ t: K.t, v: K.v }); };
        const mulaiPutusan = () => {
          Buku.pilihanGanda({
            wadah: $('putusan'), soal: '<b>Putusan</b> untuk klaim ini:', acak: false, kelas: 'opsi-cap',
            opsi: [
              { t: 'TERBUKTI', ok: K.v === 'terbukti', j: K.v === 'terbukti' ? K.vj : 'Cek lagi: ' + K.vj },
              { t: 'KELIRU', ok: K.v === 'keliru', j: K.v === 'keliru' ? K.vj : 'Cek lagi, klaim ini sebenarnya benar. ' + K.vj }
            ],
            salah: ctx.salah,
            selesai: () => {
              balon.insertAdjacentHTML('beforeend', `<span class="cap-putusan cap-${K.v}" aria-hidden="true">${K.v === 'keliru' ? 'KELIRU' : 'TERBUKTI'}</span>`);
              Buku.bunyi('stempel');
              Buku.pilihanGanda({
                wadah: $('bukti'), soal: '<b>Bukti</b> mana yang sah?', opsi: K.bukti, salah: ctx.salah,
                selesai: () => {
                  if (!K.koreksi) { catat(); ctx.beres(); return; }
                  Buku.isianSingkat({ wadah: $('koreksi'), id: `isian-k5-${i + 1}`, soal: K.koreksi.soal, terima: K.koreksi.terima, angka: K.koreksi.angka, kunci: K.koreksi.kunci, j: K.koreksi.j, salah: ctx.salah, selesai: () => { catat(); ctx.beres(); } });
                }
              });
            }
          });
        };
        Buku.jeda(900).then(() => {
          if (!balon.isConnected) return;
          balon.classList.remove('mengetik');
          balon.innerHTML = '<span class="teks-klaim"></span>';
          const span = balon.querySelector('.teks-klaim');
          if (!Buku.gerak()) { span.textContent = K.t; mulaiPutusan(); return; }
          let n = 0;
          const t = setInterval(() => {
            if (!span.isConnected) { clearInterval(t); return; }
            n += 3; span.textContent = K.t.slice(0, n);
            if (n >= K.t.length) { clearInterval(t); mulaiPutusan(); }
          }, 22);
        });
      }
    };
  };

  Buku.kasus({
    id: 'k5', batas: 480,
    cerita: 'Penanya AI kelompokmu dapat tujuh pernyataan dari asisten AI. Semuanya kedengaran meyakinkan. Kamu Pemeriksa Fakta: tiap klaim diadili, tiap putusan wajib ada buktinya.',
    tujuan: ['Nilai kebenaran saran AI', 'Pilih bukti verifikasi yang sah', 'Tulis koreksi angka dengan 2ⁿ − 2'],
    ringkasan: [
      'AI bisa salah dengan nada yakin (halusinasi). Keputusan tetap di manusia.',
      'Verifikasi: hitung ulang → bandingkan dengan bacaan → uji Packet Tracer → putuskan & catat bukti.',
      'Bukti tidak pernah “kata AI” itu sendiri.'
    ],
    tahap: klaimAI.map((k, i) => tahapKlaim(i))
  });
})();
