# DETEKNET: Buku Kasus Auditor Jaringan

> Buku kasus auditor jaringan untuk XI TKJ.
> Pertemuan 10: Evaluasi Rancangan Topologi, Pemanfaatan AI, dan Dokumentasi Digital.

**▶ Mainkan di sini: https://heycahayaa.github.io/DETEKNET/**

## Berkas

| Keterangan | Isi |
|---|---|
| Penyusun | Cahaya Fitri Ramadhani |
| Sumber materi | Modul Ajar MIKRO-NET Pertemuan 10 |
| Dasar permainan | misi web `simulasi-p10` (Auditor, Periksa Fakta AI, Dokumentator) |
| Sasaran | siswa XI TKJ, belajar mandiri atau penguatan setelah praktikum |
| Versi | 1.0, 2026 |

Media ini bergaya game edukasi bertema detektif. Setiap level adalah satu berkas kasus. Siswa membuka berkas, mengumpulkan bukti, lalu menutup kasus. Menu navigasi ada di bagian atas layar (di HP: bagian bawah).

## Cara Menyelidiki

1. Buka [DETEKNET](https://heycahayaa.github.io/DETEKNET/) di browser.
2. Tulis nama di sampul. Nama ini dipakai di sertifikat.
3. Masuk ke **Peta kasus**. Kasus #1 terbuka lebih dulu, kasus berikutnya terbuka setelah kasus sebelumnya ditutup.
4. Selesaikan keenam kasus. Setelah itu **kuis akhir** (10 pilihan ganda + 5 isian) terbuka.
5. Lihat **Hasil**, lalu cetak sertifikat (hitam-putih, A4 mendatar).

Aturan nilai tiap kasus:

- Skor mulai dari 100.
- Setiap salah dikurangi 6.
- Setiap bantuan dikurangi 12.
- Lewat waktu ideal dikurangi 5 per menit, paling banyak 15.
- Bintang: skor ≥ 85 dapat 3, skor ≥ 65 dapat 2, di bawahnya 1.
- Yang disimpan adalah skor terbaik.

Nilai akhir dihitung dari 60% rata-rata skor kasus dan 40% nilai kuis terbaik.

### Kontrol

- **Seret secarik ke amplop** bisa dengan tiga cara:
  - tahan lalu geser dengan mouse atau jari;
  - ketuk secarik, lalu ketuk amplopnya;
  - `Tab` lalu `Enter` di secarik, kemudian `Tab` lalu `Enter` di amplop. `Esc` untuk batal.
- **Topologi**: ketuk perangkat atau kabel untuk mematikannya. Perangkat juga bisa dipilih dengan `Tab` + `Enter`.
- **Menu**: balik, sampul, peta, materi, petunjuk, kuis, hasil, atur, tentang, dan saklar suara. Di layar HP menu pindah ke bawah dan bisa digeser.

## Daftar Kasus

| No | Kasus | Asal | Isi penyelidikan |
|---|---|---|---|
| 1 | Audit Rancangan Contoh | adaptasi misi 1 | uji ping dengan mematikan perangkat, tandai SPOF, kelompokkan 10 temuan ke efisiensi/keamanan/skalabilitas, pilih prefix VLSM, hitung efisiensi IP |
| 2 | Prompt Aman & Mata Mesin | adaptasi misi 2 | pilah data boleh ditulis atau disamarkan, lengkapi templat prompt, tandai anomali di grafik lalu lintas, isi istilah AI/ML |
| 3 | Dokumentator Drive | adaptasi misi 3 | 10 berkas ke folder 01–05, atur hak akses dialog Bagikan, putar histori versi lalu pulihkan versi yang benar, urutkan 5 slide |
| 4 | Detektif Topologi | baru | tiga TKP (SMP, SMK, server e-Rapor): mode uji dan mode lingkari, ajukan tuduhan SPOF, pilih usulan redundansi |
| 5 | Sidang Fakta AI | baru | tujuh klaim asisten AI: beri putusan, pilih bukti yang sah, tulis koreksi angka |
| 6 | Arsip Berantakan | baru | rakit nama berkas, ganti nama tiga berkas, audit setelan berbagi enam berkas, isi istilah dokumentasi |

## Barang Bukti

Daftar teknik DMI dan tempat pemakaiannya.

| Teknik DMI | Di mana dipakai | Letak kode |
|---|---|---|
| Seret & lepas (pointer, ketuk-ketuk, keyboard) | K1 tahap 2, K2 tahap 1, K3 tahap 1 dan 4, K6 tahap 1 | `seretLepas` di `js/main.js` |
| Isian singkat (toleran huruf besar, koma, salah ketik 1 huruf) | K1 tahap 4, K2 tahap 4, K5 koreksi klaim 1–2, K6 tahap 4, kuis 5 soal | `isianSingkat`, `cocok` di `js/main.js` |
| Pilihan ganda | K2 templat prompt dan tindakan admin, K4 usulan perbaikan, K5 putusan dan bukti, K6 ganti nama, kuis 10 soal | `pilihanGanda` di `js/main.js`, `siapkanKuis` |
| Objek animasi interaktif | adegan sampul, topologi SVG dengan paket ping (K1, K4), grafik batang tumbuh (K2), putar histori versi (K3), ketikan obrolan AI dan cap putusan (K5), kartu balik, diagram SPOF, langkah ML (materi) | `buatTopologi` di `js/main.js`, `js/kasus-*.js`, `css/kertas.css` |
| Navigasi tombol | menu navigasi di setiap halaman (balik + sampul tetap ada), tombol lanjut/ulangi/peta di kasus | `pasangPembatas` di `js/main.js` |

Fitur pendukung:

- Suara dibuat dengan Web Audio: kertas dibalik, ketukan pensil, cap, nada benar/salah.
- Halaman berganti dengan efek kartu muncul.
- Jawaban benar ditandai warna hijau.
- Tersedia setelan kurangi animasi, dan media juga mengikuti `prefers-reduced-motion`.

## Susunan Folder

```
DETEKNET/
  index.html            sampul + daftar isi + isi nama
  peta.html             peta kasus, bintang, skor total
  kuis.html             kuis akhir
  hasil.html            rekap + sertifikat
  pengaturan.html       suara, animasi, nama, hapus progres
  kasus/kasus-1..6.html satu halaman per kasus
  catatan/              materi, petunjuk, tentang
  css/kertas.css        tampilan (tema game ceria di bagian akhir)
  js/main.js            catatan progres, suara, pembatas, komponen, halaman umum
  js/kasus-1..6.js      isi dan logika tiap kasus
```

Progres disimpan di `localStorage` dengan kunci `catatanDetektif`. Isinya nama, setelan, skor per kasus, dan nilai kuis.

## Catatan Pengembangan

- Semua berkas bisa berjalan langsung dari `file://`. Tidak ada CDN, pustaka luar, atau `fetch`.
- Huruf Fredoka dan Nunito (lisensi OFL) ditanam di `css/huruf.css`, jadi tampilan sama di semua perangkat dan tetap luring.
- Media sudah diuji di lebar 375 px dan 1366 px tanpa gulir ke samping. Target sentuh minimal 40 px. Umpan balik diumumkan lewat `aria-live`.
- Uji otomatis dijalankan dengan Playwright. Uji ini memainkan semua kasus, kuis, dan hasil, lalu memeriksa galat konsol, simpanan, dan lebar halaman.
- Belum ada uji coba dengan siswa. Data angket belum dikumpulkan.
