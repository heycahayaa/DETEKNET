// DETEKNET - berkas utama: catatan (localStorage), suara, pembatas buku, komponen bersama, dan logika halaman non-kasus.
// Semua klik lewat satu listener di document yang membaca atribut data-aksi.
const Buku = (() => {
  'use strict';

  const KUNCI = 'catatanDetektif';
  const akar = document.body.dataset.akar || '';
  const $ = (id) => document.getElementById(id);

  const daftarKasus = [
    { id: 'k1', no: 1, berkas: 'kasus/kasus-1.html', judul: 'Audit Rancangan Contoh', jenis: 'adaptasi misi 1', ringkas: 'Uji ping, cari titik lemah, kelompokkan temuan, hitung efisiensi IP.' },
    { id: 'k2', no: 2, berkas: 'kasus/kasus-2.html', judul: 'Prompt Aman & Mata Mesin', jenis: 'adaptasi misi 2', ringkas: 'Pilah data prompt, lengkapi templat, baca grafik anomali.' },
    { id: 'k3', no: 3, berkas: 'kasus/kasus-3.html', judul: 'Dokumentator Drive', jenis: 'adaptasi misi 3', ringkas: 'Susun folder, atur hak akses, pulihkan versi, urutkan slide.' },
    { id: 'k4', no: 4, berkas: 'kasus/kasus-4.html', judul: 'Detektif Topologi', jenis: 'kasus baru', ringkas: 'Buru single point of failure di tiga topologi.' },
    { id: 'k5', no: 5, berkas: 'kasus/kasus-5.html', judul: 'Sidang Fakta AI', jenis: 'kasus baru', ringkas: 'Adili klaim asisten AI, wajib pakai bukti.' },
    { id: 'k6', no: 6, berkas: 'kasus/kasus-6.html', judul: 'Arsip Berantakan', jenis: 'kasus baru', ringkas: 'Rapikan nama berkas, bongkar setelan berbagi.' }
  ];

  // sketsa kecil untuk foto polaroid tiap kasus (garis tangan)
  const sketsa = {
    k1: '<path d="M60 14c0 8 .4 14-.3 22M60 46c-14 6-28 10-41 18M60 46c-4 7-6 12-7 18M60 46c5 6 8 12 9 18M60 46c13 5 26 11 40 18"/><rect x="49" y="36" width="23" height="11" rx="2"/><path d="M15 64h11v8H15zM46 64h11v8H46zM63 64h11v8H63zM94 64h11v8H94z"/><path class="merah" d="M41 41c2-9 34-10 38-1 3 8-31 12-37 4"/>',
    k2: '<path d="M14 72h94M14 72V12"/><path d="M22 70v-4M32 70V30M42 70V34M52 70v-6M62 70V24M72 70V22M82 70V30M92 70v-8M102 70v-4" stroke-width="5"/><path class="hijau" d="M20 66c10 0 20 1 28-1 6-6 12-37 22-40 10 4 14 30 22 38 4 2 9 2 14 2" stroke-dasharray="3 3"/><path class="merah" d="M24 28c-1-8 20-9 21 0 0 7-20 8-21 0z"/>',
    k3: '<path d="M18 26h26l6 7h52v40H18z"/><path d="M30 44h40M30 54h55M30 64h30"/><path class="merah" d="M84 16l4 14-12-6z"/>',
    k4: '<circle cx="60" cy="18" r="7"/><path d="M60 25v12M60 37c-12 6-24 12-34 20M60 37c12 6 24 12 34 20"/><rect x="48" y="35" width="24" height="9" rx="2"/><path d="M18 57h16v9H18zM86 57h16v9H86z"/><circle class="merah" cx="38" cy="34" r="12"/><path class="merah" d="M47 43l12 12"/>',
    k5: '<path d="M16 18c22-3 52-3 74 0 3 10 3 22 0 31-16 2-32 2-48 1l-14 12 3-12c-6 0-12-1-15-2-2-10-2-20 0-30z"/><path d="M26 29h52M26 39h38"/><path class="merah" d="M70 46l28-6 3 12-28 6z"/>',
    k6: '<path d="M22 20l30-4 4 30-30 4zM50 30l32 2-2 30-32-2zM70 18l26 8-8 28-26-8z"/><path d="M30 28h16M56 40h18M76 28l12 4"/><path class="merah" d="M20 66c20-4 50-5 80-2"/>'
  };

  /* ---------- catatan (progres) ---------- */
  const catatanKosong = () => ({ nama: '', setelan: { suara: true, gerak: true }, kasus: {}, ujian: null });
  let catatan = null;
  const baca = () => {
    if (catatan) return catatan;
    try { catatan = JSON.parse(localStorage.getItem(KUNCI)); } catch (e) { catatan = null; }
    if (!catatan || typeof catatan !== 'object') catatan = catatanKosong();
    catatan.setelan = Object.assign({ suara: true, gerak: true }, catatan.setelan);
    if (!catatan.kasus || typeof catatan.kasus !== 'object') catatan.kasus = {};
    if (typeof catatan.nama !== 'string') catatan.nama = '';
    return catatan;
  };
  const tulis = () => { try { localStorage.setItem(KUNCI, JSON.stringify(baca())); } catch (e) { /* tetap jalan tanpa simpan */ } };
  const rekam = (id) => baca().kasus[id] || null;
  const terbuka = (i) => i <= 0 || !!(rekam(daftarKasus[i - 1].id) || {}).selesai;
  const jumlahTutup = () => daftarKasus.filter((k) => (rekam(k.id) || {}).selesai).length;
  const totalBintang = () => daftarKasus.reduce((s, k) => s + ((rekam(k.id) || {}).bintang || 0), 0);
  const totalSkor = () => daftarKasus.reduce((s, k) => s + ((rekam(k.id) || {}).skor || 0), 0);

  const gerak = () => {
    let kurangi = false;
    try { kurangi = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    return baca().setelan.gerak !== false && !kurangi;
  };
  const terapkanGerak = () => document.documentElement.classList.toggle('diam', !gerak());
  const jeda = (ms) => new Promise((r) => setTimeout(r, gerak() ? ms : Math.min(ms, 40)));

  /* ---------- suara: kertas dibalik & ketukan pensil ---------- */
  let audioCtx = null;
  const audio = () => {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  };
  const desis = (ac, lama, f1, f2, kuat, jenis) => {
    const n = Math.floor(ac.sampleRate * lama);
    const buf = ac.createBuffer(1, n, ac.sampleRate);
    const isi = buf.getChannelData(0);
    for (let i = 0; i < n; i++) isi[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource();
    const saring = ac.createBiquadFilter();
    const g = ac.createGain();
    const t = ac.currentTime;
    src.buffer = buf;
    saring.type = jenis || 'bandpass';
    saring.frequency.setValueAtTime(f1, t);
    saring.frequency.exponentialRampToValueAtTime(f2, t + lama);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(kuat, t + lama * 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
    src.connect(saring); saring.connect(g); g.connect(ac.destination);
    src.start(t); src.stop(t + lama + 0.02);
  };
  const nada = (ac, deret) => {
    const t0 = ac.currentTime;
    deret.forEach(([f, mulai, lama, tipe]) => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = tipe || 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0 + mulai);
      g.gain.exponentialRampToValueAtTime(0.16, t0 + mulai + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + mulai + lama);
      o.connect(g); g.connect(ac.destination);
      o.start(t0 + mulai); o.stop(t0 + mulai + lama + 0.03);
    });
  };
  const bunyi = (jenis) => {
    if (!baca().setelan.suara) return;
    try {
      const ac = audio();
      if (!ac) return;
      if (jenis === 'kertas') desis(ac, 0.3, 500, 3400, 0.5);
      else if (jenis === 'ketuk') desis(ac, 0.04, 3000, 2200, 0.6, 'highpass');
      else if (jenis === 'stempel') desis(ac, 0.16, 180, 90, 0.9, 'lowpass');
      else if (jenis === 'benar') nada(ac, [[784, 0, 0.12], [1046, 0.1, 0.2]]);
      else if (jenis === 'salah') nada(ac, [[220, 0, 0.16, 'triangle'], [165, 0.13, 0.22, 'triangle']]);
      else if (jenis === 'menang') nada(ac, [[523, 0, 0.14], [659, 0.13, 0.14], [784, 0.26, 0.14], [1046, 0.39, 0.35]]);
    } catch (e) { /* tanpa Web Audio: diam */ }
  };

  /* ---------- ikon coretan tangan ---------- */
  const garis = {
    kaca: '<path d="M10.2 3.6c3.8-.3 6.6 2.6 6.3 6.4-.2 3.5-3.1 6-6.6 5.8C6.3 15.6 3.7 12.8 4 9.3c.2-3.1 2.9-5.5 6.2-5.7z"/><path d="M14.8 14.6c1.9 2 3.7 3.9 5.6 5.9"/>',
    rumah: '<path d="M3.4 11.6L12.1 4l8.6 7.3"/><path d="M5.6 10.2l.3 9.9 12.6-.2-.2-9.6"/><path d="M10 20l.1-5.1 4-.1.1 5.2"/>',
    balik: '<path d="M20 12.4c-4.5-.2-9.6.1-14.6-.1"/><path d="M10 6.8c-1.8 1.9-3.6 3.6-5.4 5.5 1.9 1.8 3.8 3.5 5.7 5.3"/>',
    peta: '<path d="M3.6 6.4l5.2-2 6.3 2.2 5.3-2.1.2 13.3-5.4 2-6.2-2.1-5.3 2z"/><path d="M8.8 4.5l.2 13.2M15.1 6.7l-.1 13.3"/>',
    buku: '<path d="M4 5.2c2.6-1 5.4-1 8 .8 2.6-1.7 5.4-1.8 8-.7l-.2 13.4c-2.6-1-5.3-.9-7.8.8-2.6-1.6-5.4-1.7-8-.6z"/><path d="M12 6c.1 4.5 0 9 .1 13.5"/>',
    tanya: '<path d="M8.6 8.6c.4-2.4 2.3-3.7 4.2-3.5 2.2.2 3.6 1.9 3.3 3.8-.4 2.3-3.6 2.7-3.9 5.3"/><path d="M12.2 18.4l.1.6"/>',
    pensil: '<path d="M4.2 19.8l1-4.4L16.3 4.4l3.4 3.3L8.6 18.7z"/><path d="M14.2 6.6l3.3 3.2"/>',
    piala: '<path d="M7.4 4.3l9.3-.1c.3 4.6-1.4 7.8-4.6 8-3.3.1-4.9-3.1-4.7-7.9z"/><path d="M7.5 5.8c-2.6-.3-3.8 1.5-2.6 3.3.8 1.2 2.1 1.4 3.1 1.2M16.6 5.7c2.6-.4 3.8 1.4 2.7 3.2-.7 1.2-2 1.5-3 1.3M12.1 12.2l-.1 4.6M8.3 20.2c2.4-.6 5.1-.6 7.6.1"/>',
    gir: '<path d="M12 8.8c1.9-.1 3.3 1.4 3.2 3.2 0 1.8-1.5 3.2-3.3 3.1-1.7 0-3.1-1.5-3-3.2.1-1.7 1.4-3.1 3.1-3.1z"/><path d="M12 3l.1 3M12.1 18l-.1 3M3.1 12.1h3M18 11.9l3 .1M5.6 5.6l2.1 2.2M16.3 16.2l2.1 2.1M5.7 18.4l2.1-2.1M16.2 7.9l2.2-2.2"/>',
    info: '<path d="M12 3.4c4.9-.2 8.7 3.6 8.6 8.6-.1 4.8-3.9 8.5-8.7 8.5-4.8-.1-8.5-3.9-8.4-8.7.1-4.6 3.8-8.3 8.5-8.4z"/><path d="M12 10.8l.1 6M12 7.3v.4"/>',
    suara: '<path d="M4.2 9.6l3.8-.1 4.6-4 .2 13-4.7-3.9-3.9.1z"/><path d="M15.6 9c1.4 1.6 1.4 4.3-.1 6M18.2 6.6c2.8 3 2.8 7.8-.1 10.9"/>',
    bisu: '<path d="M4.2 9.6l3.8-.1 4.6-4 .2 13-4.7-3.9-3.9.1z"/><path d="M16 9.3c1.5 1.8 3 3.6 4.6 5.4M20.4 9.2c-1.5 1.9-3 3.7-4.5 5.6"/>',
    kunci: '<path d="M6.2 11.2l11.6-.2.3 9.1-11.8.2z"/><path d="M8.4 11c-.3-3.4 1.2-6 3.7-6 2.6 0 3.8 2.6 3.6 5.9"/>',
    cek: '<path d="M4.6 12.8c1.5 1.4 3 3 4.4 4.6 3.1-4.4 6.6-8.5 10.6-12"/>',
    silang: '<path d="M5.8 5.6c4.2 4.1 8.2 8.4 12.5 12.6M18.4 5.4c-4.3 4.4-8.6 8.6-12.8 13"/>',
    lampu: '<path d="M12 3.2c3.4-.1 5.9 2.6 5.7 5.7-.1 2.2-1.5 3.4-2.4 4.6-.6.8-.7 1.6-.7 2.6l-5.1.1c0-1-.2-1.8-.8-2.6-1-1.2-2.4-2.5-2.4-4.7C6.4 5.8 8.8 3.3 12 3.2z"/><path d="M9.6 18.6l4.9-.1M10.4 21l3.3-.1"/>',
    jam: '<path d="M12 3.6c4.7-.1 8.4 3.6 8.4 8.4 0 4.6-3.8 8.4-8.5 8.3-4.6 0-8.3-3.8-8.2-8.5.1-4.5 3.7-8.1 8.3-8.2z"/><path d="M12 7.4l.1 4.8 3.1 1.9"/>',
    folder: '<path d="M3.4 6.6c2-.1 3.9 0 5.8 0l1.9 2 9.3-.1-.2 10.8-16.9.2z"/>',
    berkas: '<path d="M6.2 3.3l8.2.1 3.9 4 .1 13.3-12.3.1z"/><path d="M14.3 3.4l-.1 4.1 4.1-.1"/>',
    cetak: '<path d="M7.2 8.8l-.1-5.2 9.7-.1.1 5.3"/><path d="M3.6 9l16.9-.1-.2 7.9-16.6.1z"/><path d="M7.3 14.2l9.5-.1.1 6.6-9.6.1z"/>',
    ulang: '<path d="M5 5.2l-.2 5 5-.2"/><path d="M5.3 10c1.6-3.8 5.8-5.7 9.6-4.3 3.9 1.4 5.8 5.8 4.3 9.6-1.5 3.8-5.9 5.6-9.7 4.1"/>',
    panah: '<path d="M4.4 12.3c4.9-.2 10-.1 15 0"/><path d="M13.8 6.6c1.9 1.9 3.8 3.9 5.7 5.8-2 1.8-3.9 3.6-5.9 5.4"/>',
    bintang: '<path class="isi-bintang" d="M12 2.9l2.6 5.8 6.2.6-4.7 4.2 1.4 6.2L12 16.5l-5.6 3.3 1.5-6.3-4.7-4.1 6.3-.7z"/>'
  };
  const ikon = (nama, ukuran) => `<svg class="ikon ikon-${nama}" viewBox="0 0 24 24" width="${ukuran || 22}" height="${ukuran || 22}" aria-hidden="true" focusable="false">${garis[nama] || ''}</svg>`;
  const klip = '<svg class="klip" viewBox="0 0 26 64" aria-hidden="true"><path d="M17 10c.2 14 0 28 .1 42 0 5-3 8-7 8s-7-3-7-8c0-12 .1-24 0-36 0-3 2-5 5-5s5 2 5 5c0 11-.1 22 0 33"/></svg>';
  const spidol = '<svg class="spidol" viewBox="0 0 120 50" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M8 28C6 10 60 3 104 9c16 4 13 29-22 35-32 5-72 0-75-14-2-9 19-18 41-20"/></svg>';
  const bintangDeret = (n, maks) => {
    maks = maks || 3;
    let h = '';
    for (let i = 0; i < maks; i++) h += `<span class="bintang${i < n ? ' nyala' : ''}">${ikon('bintang', 24)}</span>`;
    return `<span class="deret-bintang" role="img" aria-label="${n} dari ${maks} bintang">${h}</span>`;
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const acak = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const miringAcak = (root) => (root || document).querySelectorAll('.miring:not([data-dimiringkan])').forEach((el) => {
    el.style.setProperty('--miring', (Math.random() * 4 - 2).toFixed(2) + 'deg');
    el.dataset.dimiringkan = '1';
  });
  const waktu = (d) => { d = Math.max(0, Math.round(d)); return Math.floor(d / 60) + ':' + ('0' + (d % 60)).slice(-2); };
  const tanggapi = (el, jenis, isi) => {
    if (!el) return;
    el.className = 'coretan-pinggir ' + (jenis || '');
    el.innerHTML = isi ? `${ikon(jenis === 'ok' ? 'cek' : jenis === 'err' ? 'silang' : 'info', 20)}<span>${isi}</span>` : '';
  };

  /* ---------- delegasi event ---------- */
  const aksi = {};
  const daftarkan = (nama, fn) => { aksi[nama] = fn; };
  let barusDiseret = false;
  const jalankan = (el, e) => { const fn = aksi[el.dataset.aksi]; if (fn) fn(el, e); };
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-aksi]');
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
    if (barusDiseret) { barusDiseret = false; return; }
    jalankan(el, e);
  });
  document.addEventListener('keydown', (e) => {
    const t = e.target;
    if (!t.matches) return;
    if (e.key === 'Enter' && t.matches('input[data-enter]')) {
      e.preventDefault();
      if (aksi[t.dataset.enter]) aksi[t.dataset.enter](t, e);
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && t.matches('[data-aksi]') && !t.matches('button, a, input, select, summary')) {
      e.preventDefault();
      jalankan(t, e);
    }
    if (/^Arrow(Right|Left|Up|Down)$/.test(e.key) && t.matches('[role="tab"]')) {
      e.preventDefault();
      const semua = [...t.parentNode.querySelectorAll('[role="tab"]')];
      const maju = e.key === 'ArrowRight' || e.key === 'ArrowDown';
      const tuju = semua[(semua.indexOf(t) + (maju ? 1 : semua.length - 1)) % semua.length];
      tuju.focus(); jalankan(tuju, e);
    }
    if (e.key === 'Escape') document.querySelectorAll('.meja-seret').forEach((m) => lepasPilih(m));
  });
  document.addEventListener('change', (e) => { const t = e.target.closest('[data-ubah]'); if (t && aksi[t.dataset.ubah]) aksi[t.dataset.ubah](t, e); });
  document.addEventListener('input', (e) => { const t = e.target.closest('[data-ketik]'); if (t && aksi[t.dataset.ketik]) aksi[t.dataset.ketik](t, e); });

  /* ---------- pembatas buku (navigasi di tepi kanan) ---------- */
  const tabPembatas = [
    ['sampul', 'Sampul', 'index.html', 'rumah'], ['peta', 'Peta', 'peta.html', 'peta'], ['materi', 'Materi', 'catatan/materi.html', 'buku'],
    ['petunjuk', 'Petunjuk', 'catatan/petunjuk.html', 'tanya'], ['kuis', 'Kuis', 'kuis.html', 'pensil'], ['hasil', 'Hasil', 'hasil.html', 'piala'],
    ['atur', 'Atur', 'pengaturan.html', 'gir'], ['tentang', 'Tentang', 'catatan/tentang.html', 'info']
  ];
  const pasangPembatas = () => {
    const nav = $('pembatas');
    if (!nav) return;
    const aktif = document.body.dataset.tab;
    const kembali = document.body.dataset.kembali;
    const suaraNyala = baca().setelan.suara;
    let h = kembali ? `<a class="tab-pembatas tab-balik" href="${kembali}" aria-label="Balik">${ikon('balik')}<span>balik</span></a>` : '';
    tabPembatas.forEach(([id, label, href, ik]) => {
      h += `<a class="tab-pembatas tab-${id}" href="${akar}${href}" aria-label="${label}"${id === aktif ? ' aria-current="page"' : ''}>${ikon(ik)}<span>${label.toLowerCase()}</span></a>`;
    });
    h += `<button type="button" class="tab-pembatas tab-suara" data-aksi="saklar-suara" aria-pressed="${suaraNyala}" aria-label="${suaraNyala ? 'Suara nyala' : 'Suara mati'}">${ikon(suaraNyala ? 'suara' : 'bisu')}<span>${suaraNyala ? 'suara' : 'bisu'}</span></button>`;
    nav.innerHTML = h;
  };
  daftarkan('saklar-suara', () => {
    baca().setelan.suara = !baca().setelan.suara; tulis(); pasangPembatas(); bunyi('ketuk');
    const s = $('saklar-suara-atur');
    if (s) segarSaklar(s);
  });

  /* ---------- seret & lepas (mouse/jari, ketuk-ketuk, keyboard) ---------- */
  const mejaSeret = new WeakMap();
  const seretLepas = (o) => {
    const meja = o.wadah;
    meja.classList.add('meja-seret');
    mejaSeret.set(meja, { o, pilih: null, sisa: o.item.filter((i) => !i.pengecoh).length });
    meja.innerHTML = `<p class="cara-seret">${ikon('pensil', 18)}<span>seret secarik ke amplop yang pas. bisa juga ketuk secarik lalu ketuk amplopnya (atau Tab + Enter).</span></p>` +
      `<div class="seret ${o.kelas || ''}"><div class="tumpukan" role="group" aria-label="${esc(o.judulTumpukan || 'Secarik bukti yang belum ditaruh')}">` +
      acak(o.item).map((it) => `<button type="button" class="secarik miring" data-aksi="pilih-secarik" data-id="${it.id}" aria-pressed="false">${it.html}</button>`).join('') +
      '</div><div class="deret-amplop">' + o.kotak.map((k) => `<div class="amplop" data-aksi="taruh-secarik" data-id="${k.id}" role="button" tabindex="0" aria-label="Amplop ${esc(k.label || k.id)}"><div class="label-amplop">${k.html}</div><div class="isi-amplop"></div></div>`).join('') +
      '</div></div><div class="coretan-pinggir" role="status" aria-live="polite"></div>';
    miringAcak(meja);
  };
  const lepasPilih = (meja) => {
    const st = mejaSeret.get(meja);
    if (st) st.pilih = null;
    meja.querySelectorAll('.secarik.dipilih').forEach((k) => { k.classList.remove('dipilih'); k.setAttribute('aria-pressed', 'false'); });
    meja.querySelectorAll('.amplop.siap').forEach((k) => k.classList.remove('siap'));
  };
  const cobaTaruh = (meja, kartu, amplop) => {
    const st = mejaSeret.get(meja);
    const { o } = st;
    const id = kartu.dataset.id;
    const kid = amplop.dataset.id;
    const isi = amplop.querySelector('.isi-amplop');
    const pas = !!o.benar(id, kid) && !(o.kapasitas && isi.children.length >= o.kapasitas);
    const teks = o.jelas ? o.jelas(id, kid, pas) : '';
    const papan = meja.querySelector(':scope > .coretan-pinggir');
    lepasPilih(meja);
    if (pas) {
      isi.appendChild(kartu);
      kartu.classList.add('terpaku'); kartu.disabled = true; kartu.removeAttribute('aria-pressed'); kartu.removeAttribute('data-aksi');
      amplop.classList.remove('denyut'); void amplop.offsetWidth; amplop.classList.add('denyut');
      if (o.kapasitas && isi.children.length >= o.kapasitas) amplop.classList.add('penuh');
      tanggapi(papan, 'ok', teks || 'Pas!'); bunyi('benar');
      st.sisa--;
      if (st.sisa <= 0) { meja.querySelector('.tumpukan').classList.add('habis'); if (o.selesai) o.selesai(); }
    } else {
      kartu.classList.remove('goyang'); void kartu.offsetWidth; kartu.classList.add('goyang');
      tanggapi(papan, 'err', teks || 'Belum pas, coba amplop lain.'); bunyi('salah');
      if (o.salah) o.salah();
    }
    return pas;
  };
  daftarkan('pilih-secarik', (el) => {
    const meja = el.closest('.meja-seret');
    const st = mejaSeret.get(meja);
    if (!st || el.classList.contains('terpaku')) return;
    if (st.pilih === el) { lepasPilih(meja); return; }
    lepasPilih(meja);
    st.pilih = el; el.classList.add('dipilih'); el.setAttribute('aria-pressed', 'true');
    meja.querySelectorAll('.amplop:not(.penuh)').forEach((k) => k.classList.add('siap'));
    bunyi('ketuk');
  });
  daftarkan('taruh-secarik', (el, e) => {
    const meja = el.closest('.meja-seret');
    const st = mejaSeret.get(meja);
    if (!st) return;
    if (!st.pilih) { tanggapi(meja.querySelector(':scope > .coretan-pinggir'), 'info', 'Pilih dulu satu secarik, baru ketuk amplopnya.'); return; }
    const kartu = st.pilih;
    const pas = cobaTaruh(meja, kartu, el);
    if (e && e.type === 'keydown') {
      if (!pas) kartu.focus();
      else { const berikut = meja.querySelector('.tumpukan .secarik:not(.terpaku)'); if (berikut) berikut.focus(); }
    }
  });
  document.addEventListener('pointerdown', (e) => {
    const kartu = e.target.closest('.secarik');
    if (!kartu || kartu.classList.contains('terpaku') || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const meja = kartu.closest('.meja-seret');
    if (!mejaSeret.get(meja)) return;
    const sx = e.clientX;
    const sy = e.clientY;
    let bayang = null;
    let dx = 0;
    let dy = 0;
    let sasaran = null;
    const gerakPointer = (ev) => {
      if (!bayang) {
        if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 8) return;
        const r = kartu.getBoundingClientRect();
        dx = sx - r.left; dy = sy - r.top;
        bayang = kartu.cloneNode(true);
        bayang.classList.add('bayang-seret'); bayang.classList.remove('dipilih');
        bayang.removeAttribute('data-aksi');
        bayang.style.width = r.width + 'px';
        document.body.appendChild(bayang);
        kartu.classList.add('ditinggal');
      }
      ev.preventDefault();
      bayang.style.left = (ev.clientX - dx) + 'px';
      bayang.style.top = (ev.clientY - dy) + 'px';
      const bawah = document.elementFromPoint(ev.clientX, ev.clientY);
      const s = bawah && bawah.closest ? bawah.closest('.amplop') : null;
      if (s !== sasaran) {
        if (sasaran) sasaran.classList.remove('disasar');
        if (s && meja.contains(s)) s.classList.add('disasar');
        sasaran = s;
      }
    };
    const selesaiPointer = (ev) => {
      document.removeEventListener('pointermove', gerakPointer);
      document.removeEventListener('pointerup', selesaiPointer);
      document.removeEventListener('pointercancel', selesaiPointer);
      if (!bayang) return;
      bayang.remove(); kartu.classList.remove('ditinggal');
      if (sasaran) sasaran.classList.remove('disasar');
      barusDiseret = true;
      setTimeout(() => { barusDiseret = false; }, 0);
      const bawah = ev.type === 'pointerup' ? document.elementFromPoint(ev.clientX, ev.clientY) : null;
      const amplop = bawah && bawah.closest ? bawah.closest('.amplop') : null;
      if (amplop && meja.contains(amplop)) cobaTaruh(meja, kartu, amplop);
    };
    document.addEventListener('pointermove', gerakPointer, { passive: false });
    document.addEventListener('pointerup', selesaiPointer);
    document.addEventListener('pointercancel', selesaiPointer);
  });

  /* ---------- pilihan ganda di dalam kasus ---------- */
  const kotakPG = new WeakMap();
  const pilihanGanda = (o) => {
    const opsi = o.acak === false ? o.opsi.slice() : acak(o.opsi);
    const box = document.createElement('div');
    box.className = 'soal-pg';
    box.innerHTML = (o.soal ? `<p class="kalimat-soal">${o.soal}</p>` : '') +
      `<div class="daftar-opsi ${o.kelas || ''}" role="group" aria-label="Pilihan jawaban">` +
      opsi.map((p, i) => `<button type="button" class="opsi" data-aksi="jawab-pg" data-i="${i}"><span class="huruf-opsi" aria-hidden="true">${'abcdef'[i]}.</span><span class="teks-opsi">${p.t}</span></button>`).join('') +
      '</div><div class="coretan-pinggir" role="status" aria-live="polite"></div>';
    o.wadah.appendChild(box);
    kotakPG.set(box, { o, opsi, beres: false });
    return box;
  };
  daftarkan('jawab-pg', (el) => {
    const box = el.closest('.soal-pg');
    const st = kotakPG.get(box);
    if (!st || st.beres) return;
    const p = st.opsi[+el.dataset.i];
    const papan = box.querySelector(':scope > .coretan-pinggir');
    if (p.ok) {
      st.beres = true;
      el.classList.add('benar');
      el.insertAdjacentHTML('beforeend', spidol);
      box.querySelectorAll('.opsi').forEach((x) => { x.disabled = true; });
      tanggapi(papan, 'ok', 'Tepat. ' + (p.j || st.o.j || '')); bunyi('benar');
      if (st.o.selesai) st.o.selesai();
    } else {
      el.classList.add('salah'); el.disabled = true;
      tanggapi(papan, 'err', 'Belum tepat. ' + (p.j || 'Coba pilihan lain.')); bunyi('salah');
      if (st.o.salah) st.o.salah();
    }
  });

  /* ---------- isian singkat ---------- */
  const rapikan = (s) => String(s || '').toLowerCase().replace(/[“”"'`]/g, '').replace(/\s+/g, ' ').trim().replace(/[.!?]+$/, '');
  const bersihkan = (s) => rapikan(s).replace(/^\/\s*/, '').replace(/\s*(host|%|persen)$/, '').replace(/[-_]/g, ' ').replace(/\s+/g, ' ').trim();
  const jarakEja = (a, b) => {
    const d = [];
    for (let i = 0; i <= a.length; i++) d[i] = [i];
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    return d[a.length][b.length];
  };
  const cocok = (v, o) => {
    if (o.angka) {
      const x = parseFloat(rapikan(v).replace(/^\//, '').replace(',', '.').replace(/[^0-9.\-]/g, ''));
      if (!isNaN(x) && Math.abs(x - o.angka.nilai) <= o.angka.tol) return true;
    }
    const jawab = bersihkan(v);
    if (!jawab) return false;
    return (o.terima || []).some((t) => {
      const kunci = bersihkan(t);
      return kunci === jawab || (kunci.length >= 7 && !/\d/.test(kunci) && jarakEja(kunci, jawab) <= 1);
    });
  };
  const kotakIsian = new WeakMap();
  const isianSingkat = (o) => {
    const box = document.createElement('div');
    box.className = 'soal-isian';
    box.innerHTML = `<label class="kalimat-soal" for="${o.id}">${o.soal}</label>` +
      `<div class="baris-isian"><input class="garis-isi" id="${o.id}" type="text" autocomplete="off" spellcheck="false" placeholder="${esc(o.ph || 'tulis di sini')}" data-enter="periksa-isian">` +
      `<button type="button" class="pena" data-aksi="periksa-isian">periksa</button></div><div class="coretan-pinggir" role="status" aria-live="polite"></div>`;
    o.wadah.appendChild(box);
    kotakIsian.set(box, { o, salahKe: 0, beres: false });
    return box;
  };
  daftarkan('periksa-isian', (el) => {
    const box = el.closest('.soal-isian');
    const st = kotakIsian.get(box);
    if (!st || st.beres) return;
    const inp = box.querySelector('input');
    const papan = box.querySelector(':scope > .coretan-pinggir');
    const { o } = st;
    if (!inp.value.trim()) { tanggapi(papan, 'info', 'Isi dulu jawabannya.'); inp.focus(); return; }
    if (cocok(inp.value, o)) {
      st.beres = true; inp.disabled = true; box.querySelector('button').disabled = true; box.classList.add('beres');
      tanggapi(papan, 'ok', 'Benar. ' + (o.j || '')); bunyi('benar');
      if (o.selesai) o.selesai();
    } else {
      st.salahKe++;
      box.classList.remove('goyang'); void box.offsetWidth; box.classList.add('goyang');
      tanggapi(papan, 'err', 'Belum tepat. ' + (st.salahKe >= 2 && o.kunci ? `Jawabannya: <b>${o.kunci}</b>. ${o.j || ''}` : (o.petunjuk || 'Cek lagi, coba sekali lagi.')));
      bunyi('salah');
      if (o.salah) o.salah();
    }
  });

  /* ---------- panggung topologi (SVG) ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const gambarAlat = {
    awan: '<path class="badan" d="M-26 10c-7-1-10-8-6-14 2-4 7-5 10-4 1-6 8-11 15-10 6 1 10 5 11 9 5-2 11 1 12 6 5 1 8 6 6 10-1 2-3 3-6 3z"/>',
    router: '<path class="badan" d="M0-19c11 0 19 8 19 19 0 10-8 19-19 19-10 0-19-9-19-19 0-11 9-19 19-19z"/><path class="garis-alat" d="M-10 0h20M0-10v20M6-4l4 4-4 4M-6-4l-4 4 4 4M-4-6l4-4 4 4M-4 6l4 4 4-4"/>',
    sw: '<path class="badan" d="M-25-13c17-1 34 0 51 0 1 9 0 17 0 26-17 1-34 0-51 0-1-9 0-17 0-26z"/><path class="garis-alat" d="M-18 4h4M-10 4h4M-2 4h4M6 4h4M14 4h4M-16-5h12l-3-3M16-5H4l3 3"/>',
    ap: '<path class="badan" d="M-16 0h32v14h-32z"/><path class="garis-alat" d="M-9-6c5-4 13-4 18 0M-14-12c8-6 20-6 28 0M-4-1c2-2 6-2 8 0"/>',
    server: '<path class="badan" d="M-15-20h30c1 13 0 27 0 40h-30c-1-13 0-27 0-40z"/><path class="garis-alat" d="M-10-8h20M-10 4h20M-8-14h3M-8-2h3M-8 10h3"/>'
  };
  const panggungTopo = new WeakMap();
  const buatTopologi = (wadah, cfg) => {
    const lebar = cfg.lebar || 520;
    const tinggi = cfg.tinggi || 340;
    let mati = {};
    let tanda = {};
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${lebar} ${tinggi}`);
    svg.setAttribute('class', 'topo');
    svg.setAttribute('role', 'group');
    svg.setAttribute('aria-label', cfg.label || 'Sketsa topologi');
    let h = '<g>';
    cfg.link.forEach((l) => {
      const a = cfg.node[l.a];
      const b = cfg.node[l.b];
      const atr = l.klik ? ` data-aksi="klik-topo" role="button" tabindex="0" aria-label="${l.label || l.id}"` : '';
      h += `<g class="topo-kabel${l.klik ? ' bisa' : ''}" data-id="${l.id}"${atr}>` +
        `<line class="kena" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/><line class="kawat" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/><line class="arus" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>` +
        (l.teks ? `<text class="teks-kabel" x="${(a.x + b.x) / 2 + 8}" y="${(a.y + b.y) / 2 + 12}">${l.teks}</text>` : '') + '</g>';
    });
    h += '</g><g>';
    Object.keys(cfg.node).forEach((id) => {
      const n = cfg.node[id];
      const atr = n.klik ? ` data-aksi="klik-topo" role="button" tabindex="0" aria-label="${id}${n.ket ? ', ' + n.ket : ''}"` : '';
      const ly = n.ly || 38;
      h += `<g class="topo-alat${n.klik ? ' bisa' : ''}" data-id="${id}" transform="translate(${n.x} ${n.y})"${atr}>` +
        `<circle class="kena" r="30"/><path class="lingkar-spidol" pathLength="1" d="M-30 4c-2-20 18-34 36-32 18 2 28 16 26 30-2 16-20 28-38 26-16-2-26-12-25-24 1-8 8-14 14-16"/>` +
        `<g class="ikon-alat alat-${n.ikon}">${gambarAlat[n.ikon]}</g>` +
        `<text class="nama-alat" y="${ly}">${n.label || id}</text>` + (n.ket ? `<text class="ket-alat" y="${ly + 15}">${n.ket}</text>` : '') +
        '<text class="status-alat" y="-27"></text></g>';
    });
    h += '</g><g class="lapis-paket"></g>';
    svg.innerHTML = h;
    wadah.appendChild(svg);

    const alat = (id) => svg.querySelector(`.topo-alat[data-id="${id}"]`);
    const kabel = (id) => svg.querySelector(`.topo-kabel[data-id="${id}"]`);
    const tetangga = (u, m) => cfg.link.filter((l) => !m[l.id] && (l.a === u || l.b === u)).map((l) => (l.a === u ? l.b : l.a)).filter((v) => !m[v]);
    const jangkau = (m) => {
      m = m || mati;
      const hasil = {};
      if (m[cfg.akar]) return hasil;
      hasil[cfg.akar] = true;
      const antre = [cfg.akar];
      while (antre.length) {
        const u = antre.shift();
        tetangga(u, m).forEach((v) => { if (!hasil[v]) { hasil[v] = true; antre.push(v); } });
      }
      return hasil;
    };
    const jalurKe = (tujuan) => {
      const asal = {};
      const lihat = { [cfg.akar]: true };
      const antre = [cfg.akar];
      while (antre.length) {
        const u = antre.shift();
        if (u === tujuan) break;
        tetangga(u, mati).forEach((v) => { if (!lihat[v]) { lihat[v] = true; asal[v] = u; antre.push(v); } });
      }
      if (!lihat[tujuan]) return null;
      const j = [tujuan];
      while (j[0] !== cfg.akar) j.unshift(asal[j[0]]);
      return j;
    };
    const segarkan = () => {
      const j = jangkau();
      Object.keys(cfg.node).forEach((id) => {
        const e = alat(id);
        e.classList.toggle('mati', !!mati[id]);
        e.classList.toggle('putus', !mati[id] && !j[id]);
        e.classList.toggle('ditandai', !!tanda[id]);
      });
      cfg.link.forEach((l) => {
        const e = kabel(l.id);
        e.classList.toggle('hidup', !mati[l.id] && !!j[l.a] && !!j[l.b]);
        e.classList.toggle('mati', !!mati[l.id]);
      });
      return j;
    };
    const kirimPaket = (jalur, ms, kelas) => {
      const p = document.createElementNS(NS, 'g');
      p.setAttribute('class', 'paket ' + (kelas || ''));
      p.innerHTML = '<rect x="-9" y="-6" width="18" height="12" rx="2"/><path d="M-9-6l9 7 9-7"/>';
      svg.querySelector('.lapis-paket').appendChild(p);
      const pakaiGerak = gerak();
      return new Promise((selesai) => {
        let i = 0;
        const loncat = () => {
          if (i >= jalur.length - 1) { setTimeout(() => { p.remove(); selesai(); }, pakaiGerak ? 120 : 0); return; }
          const a = cfg.node[jalur[i]];
          const b = cfg.node[jalur[i + 1]];
          const lama = pakaiGerak ? ms : 1;
          let t0 = null;
          const langkah = (ts) => {
            if (t0 === null) t0 = ts;
            const k = Math.min(1, (ts - t0) / lama);
            p.setAttribute('transform', `translate(${a.x + (b.x - a.x) * k} ${a.y + (b.y - a.y) * k})`);
            if (k < 1) requestAnimationFrame(langkah); else { i++; loncat(); }
          };
          requestAnimationFrame(langkah);
        };
        p.setAttribute('transform', `translate(${cfg.node[jalur[0]].x} ${cfg.node[jalur[0]].y})`);
        loncat();
      });
    };
    const ins = {
      svg, alat, jangkau, segarkan, kirimPaket, jalurKe, klikFn: null,
      setMati: (m) => { mati = m || {}; return segarkan(); },
      getMati: () => mati,
      setTanda: (t) => { tanda = t || {}; segarkan(); },
      status: (id, teks, kelas) => { const t = alat(id).querySelector('.status-alat'); t.textContent = teks || ''; t.setAttribute('class', 'status-alat ' + (kelas || '')); },
      // perangkat yang bila mati membuat semua target putus dari akar
      cariTersangka: () => Object.keys(cfg.node).filter((id) => {
        if (id === cfg.akar || !cfg.node[id].klik) return false;
        const j = jangkau({ [id]: true });
        return cfg.target.every((t) => !j[t]);
      })
    };
    panggungTopo.set(svg, ins);
    segarkan();
    return ins;
  };
  daftarkan('klik-topo', (el) => {
    const ins = panggungTopo.get(el.closest('svg.topo'));
    if (ins && ins.klikFn) ins.klikFn(el.dataset.id, el.classList.contains('topo-kabel') ? 'kabel' : 'alat');
  });

  /* ---------- kerangka berkas kasus ---------- */
  let berkas = null;
  const hitungNilai = (salah, bantuan, detik, batas) => {
    const telat = detik > batas ? Math.min(15, 5 * Math.ceil((detik - batas) / 60)) : 0;
    const skor = Math.max(20, 100 - 6 * salah - 12 * bantuan - telat);
    return { skor, bintang: skor >= 85 ? 3 : skor >= 65 ? 2 : 1, telat };
  };
  const balikHalaman = (el) => {
    if (!el) return;
    el.classList.remove('dibalik'); void el.offsetWidth; el.classList.add('dibalik');
    bunyi('kertas');
  };
  const polaroid = (id, teks) => `<figure class="polaroid miring"><svg viewBox="0 0 120 80" class="sketsa" aria-hidden="true">${sketsa[id]}</svg><figcaption>${teks}</figcaption></figure>`;

  const bukaKasus = (cfg) => {
    const idx = daftarKasus.findIndex((k) => k.id === cfg.id);
    const info = daftarKasus[idx];
    const kiri = $('lembar-kiri');
    const kanan = $('lembar-kanan');
    document.title = `Kasus #${info.no} ${info.judul} | DETEKNET`;
    if (!terbuka(idx)) {
      kiri.innerHTML = `<div class="map-berkas disegel"><span class="tab-map">KASUS #${info.no}</span><h1 class="tulisan-tangan">${info.judul}</h1><span class="pita-segel">DISEGEL</span></div>`;
      kanan.innerHTML = `<h2 class="tulisan-tangan">Belum bisa dibuka</h2><p>${ikon('kunci', 40)}</p><p>Tutup dulu <b>Kasus #${info.no - 1}: ${daftarKasus[idx - 1].judul}</b>.</p><p class="deret-pena"><a class="pena tebal" href="${akar}peta.html">${ikon('peta')}ke peta kasus</a></p>`;
      return;
    }
    berkas = { cfg, info, idx, salah: 0, bantuan: 0, mulai: 0, ke: 0, bantuanTahap: {}, jam: null };
    const rek = rekam(cfg.id);
    kiri.innerHTML = `<div class="map-berkas"><span class="tab-map">KASUS #${info.no}</span>${klip}${polaroid(cfg.id, 'TKP · ' + info.jenis)}` +
      `<h1 class="tulisan-tangan">${info.judul}</h1><p class="cerita">${cfg.cerita}</p>` +
      `<div class="tempel miring"><b class="tulisan-tangan">yang harus dibuktikan:</b><ul>${cfg.tujuan.map((t) => `<li>${t}</li>`).join('')}</ul></div>` +
      `<h2 class="tulisan-tangan kecil">daftar periksa</h2><ol class="ceklis-tahap" id="ceklis-tahap">${cfg.tahap.map((t, i) => `<li data-i="${i}">${t.judul}</li>`).join('')}</ol></div>`;
    kanan.innerHTML = `<p class="cap-sudut">${rek && rek.selesai ? 'PERNAH DITUTUP' : 'BERKAS BARU'}</p>` +
      `<h2 class="tulisan-tangan">Siap menyelidiki?</h2><p>${cfg.tahap.length} tahap · waktu ideal ${Math.round(cfg.batas / 60)} menit · tiap salah −6, tiap bantuan −12.</p>` +
      (rek && rek.selesai ? `<p>Rekor kamu: <b>${rek.skor}</b> ${bintangDeret(rek.bintang)}</p>` : '') +
      `<p class="deret-pena"><button type="button" class="pena tebal" id="tombol-buka" data-aksi="buka-berkas">${ikon('kaca')}${rek && rek.selesai ? 'selidiki ulang' : 'buka berkas'}</button></p>`;
    miringAcak(kiri);
  };

  const mulaiSelidik = () => {
    const { cfg } = berkas;
    Object.assign(berkas, { salah: 0, bantuan: 0, mulai: Date.now(), ke: 0, bantuanTahap: {} });
    clearInterval(berkas.jam);
    document.querySelectorAll('#ceklis-tahap li').forEach((li) => li.classList.remove('dicentang', 'sekarang'));
    const kanan = $('lembar-kanan');
    kanan.innerHTML = '<div class="pita-status" role="group" aria-label="Status">' +
      `<span>tahap <b id="st-tahap">1</b>/${cfg.tahap.length}</span><span>salah <b id="st-salah">0</b></span><span>${ikon('jam', 18)}<b id="st-waktu">0:00</b></span>` +
      `<button type="button" class="pena kuning" id="tombol-bantuan" data-aksi="minta-bantuan">${ikon('lampu', 20)}bantuan</button></div>` +
      '<h2 class="judul-tahap tulisan-tangan" id="judul-tahap" tabindex="-1"></h2><p class="instruksi" id="instruksi-tahap"></p>' +
      '<div class="tempel tempel-bantuan miring" id="catatan-bantuan" hidden role="note"></div>' +
      '<div class="area-tahap" id="area-tahap"></div>' +
      `<p class="deret-pena kanan-saja"><button type="button" class="pena tebal" id="tombol-lanjut" data-aksi="lanjut-tahap" hidden>lanjut ${ikon('panah')}</button></p>`;
    berkas.jam = setInterval(() => { const w = $('st-waktu'); if (w) w.textContent = waktu((Date.now() - berkas.mulai) / 1000); }, 1000);
    tampilTahap();
  };
  const ctxTahap = {
    salah: () => {
      berkas.salah++;
      const s = $('st-salah');
      if (s) { s.textContent = berkas.salah; s.parentNode.classList.remove('kedip'); void s.offsetWidth; s.parentNode.classList.add('kedip'); }
    },
    beres: () => {
      const b = $('tombol-lanjut');
      if (!b) return;
      const terakhir = berkas.ke >= berkas.cfg.tahap.length - 1;
      b.hidden = false;
      b.innerHTML = (terakhir ? 'tutup berkas' : `lanjut ke tahap ${berkas.ke + 2}`) + ' ' + ikon('panah');
      const li = document.querySelector(`#ceklis-tahap li[data-i="${berkas.ke}"]`);
      if (li) li.classList.add('dicentang');
    }
  };
  const tampilTahap = () => {
    const t = berkas.cfg.tahap[berkas.ke];
    $('st-tahap').textContent = berkas.ke + 1;
    document.querySelectorAll('#ceklis-tahap li').forEach((li, i) => li.classList.toggle('sekarang', i === berkas.ke));
    $('judul-tahap').textContent = `${berkas.ke + 1}. ${t.judul}`;
    $('instruksi-tahap').innerHTML = t.instruksi || '';
    $('catatan-bantuan').hidden = true;
    $('tombol-lanjut').hidden = true;
    $('tombol-bantuan').disabled = false;
    const area = $('area-tahap');
    area.innerHTML = '';
    t.jalankan(area, ctxTahap);
    const kanan = $('lembar-kanan');
    if (berkas.ke > 0) {
      balikHalaman(kanan);
      if (kanan.getBoundingClientRect().top < 0) kanan.scrollIntoView({ block: 'start' });
      $('judul-tahap').focus({ preventScroll: true });
    }
  };
  daftarkan('buka-berkas', () => { bunyi('kertas'); mulaiSelidik(); });
  daftarkan('ulang-kasus', () => { bunyi('kertas'); bukaKasus(berkas.cfg); mulaiSelidik(); });
  daftarkan('lanjut-tahap', () => {
    if (berkas.ke < berkas.cfg.tahap.length - 1) { berkas.ke++; tampilTahap(); } else tutupBerkas();
  });
  daftarkan('minta-bantuan', () => {
    const t = berkas.cfg.tahap[berkas.ke];
    if (!berkas.bantuanTahap[berkas.ke]) { berkas.bantuanTahap[berkas.ke] = true; berkas.bantuan++; }
    const c = $('catatan-bantuan');
    c.innerHTML = `<b class="tulisan-tangan">${ikon('lampu', 20)}psst, petunjuk</b> <small>(nilai −12)</small><br>${t.petunjuk}`;
    c.hidden = false; bunyi('ketuk');
    $('tombol-bantuan').disabled = true;
  });
  const tutupBerkas = () => {
    clearInterval(berkas.jam);
    const { cfg, info, idx } = berkas;
    const detik = Math.round((Date.now() - berkas.mulai) / 1000);
    const n = hitungNilai(berkas.salah, berkas.bantuan, detik, cfg.batas);
    const d = baca();
    const r = d.kasus[cfg.id] || {};
    const rekorBaru = !r.skor || n.skor > r.skor;
    r.selesai = true;
    r.main = (r.main || 0) + 1;
    if (rekorBaru) r.skor = n.skor;
    r.bintang = Math.max(r.bintang || 0, n.bintang);
    r.terakhir = { skor: n.skor, bintang: n.bintang, salah: berkas.salah, bantuan: berkas.bantuan, waktu: detik };
    d.kasus[cfg.id] = r; tulis();
    const lanjut = daftarKasus[idx + 1];
    const kanan = $('lembar-kanan');
    kanan.innerHTML = `<span class="stempel-tutup" aria-hidden="true">KASUS DITUTUP</span>` +
      `<h2 class="tulisan-tangan" id="judul-hasil" tabindex="-1">Kasus #${info.no} beres!</h2>` +
      `<div class="bintang-besar">${bintangDeret(n.bintang)}</div>` +
      `<p class="skor-tulis">skor <b id="skor-akhir">${n.skor}</b>/100${rekorBaru ? ' <span class="stabilo">rekor baru</span>' : ''}</p>` +
      `<ul class="rincian-tulis"><li>salah ${berkas.salah}× (−${berkas.salah * 6})</li><li>bantuan ${berkas.bantuan}× (−${berkas.bantuan * 12})</li>` +
      `<li>waktu ${waktu(detik)}${n.telat ? ` (lewat waktu ideal, −${n.telat})` : ' (aman)'}</li><li>rekor tersimpan: ${r.skor} ${bintangDeret(r.bintang)}</li></ul>` +
      (cfg.ringkasan ? `<div class="tempel miring"><b class="tulisan-tangan">catat ya:</b><ul>${cfg.ringkasan.map((x) => `<li>${x}</li>`).join('')}</ul></div>` : '') +
      '<p class="deret-pena">' + (lanjut ? `<a class="pena tebal" href="${lanjut.berkas.replace('kasus/', '')}">kasus #${lanjut.no} ${ikon('panah')}</a>` : `<a class="pena tebal" href="${akar}kuis.html">${ikon('pensil')}ke kuis akhir</a>`) +
      `<button type="button" class="pena" id="tombol-ulang" data-aksi="ulang-kasus">${ikon('ulang')}ulangi</button><a class="pena" href="${akar}peta.html">${ikon('peta')}peta</a></p>`;
    miringAcak(kanan);
    balikHalaman(kanan);
    if (kanan.getBoundingClientRect().top < 0) kanan.scrollIntoView({ block: 'start' });
    $('judul-hasil').focus({ preventScroll: true });
    bunyi('menang');
  };

  /* ---------- halaman: sampul (index) ---------- */
  const siapkanSampul = () => {
    const d = baca();
    const adegan = $('adegan');
    const selesaiAnimasi = () => { adegan.classList.add('selesai'); document.body.classList.add('sampul-terbuka'); };
    if (gerak()) { adegan.classList.add('main'); document.body.classList.add('membuka'); setTimeout(selesaiAnimasi, 3600); } else selesaiAnimasi();
    const sapa = () => {
      $('sapaan').textContent = d.nama ? `Halo, Detektif ${d.nama}!` : 'Tulis namamu dulu ya.';
      $('ringkas-progres').innerHTML = `${jumlahTutup()}/6 kasus ditutup · ${totalBintang()}/18 bintang${d.ujian ? ' · kuis ' + d.ujian.terbaik : ''}`;
      $('kartu-nama').hidden = !!d.nama;
    };
    daftarkan('lewati-animasi', () => { selesaiAnimasi(); bunyi('ketuk'); });
    daftarkan('ketuk-switch', (el) => {
      el.classList.remove('kedip-merah'); void el.getBoundingClientRect(); el.classList.add('kedip-merah');
      $('pesan-adegan').textContent = 'Ketahuan! Switch inti tunggal = single point of failure.';
      bunyi('stempel');
    });
    daftarkan('ketuk-kaca', (el) => {
      el.classList.remove('goyang-kaca'); void el.getBoundingClientRect(); el.classList.add('goyang-kaca');
      $('pesan-adegan').textContent = 'Detektif selalu minta bukti, bukan cuma ping berhasil.';
      bunyi('ketuk');
    });
    const simpanNama = () => {
      const v = $('nama-pemain').value.replace(/\s+/g, ' ').trim();
      if (v.length < 2) { tanggapi($('tanggapan-nama'), 'err', 'Minimal 2 huruf.'); return; }
      d.nama = v; tulis(); bunyi('benar');
      tanggapi($('tanggapan-nama'), 'ok', 'Tersimpan!');
      sapa();
    };
    daftarkan('simpan-nama-awal', simpanNama);
    daftarkan('mulai-selidik', (el, e) => {
      if (!d.nama) { e.preventDefault(); $('kartu-nama').hidden = false; tanggapi($('tanggapan-nama'), 'info', 'Isi nama dulu, dipakai di sertifikat.'); $('nama-pemain').focus(); }
    });
    sapa();
  };

  /* ---------- halaman: peta kasus ---------- */
  const siapkanPeta = () => {
    const d = baca();
    const tutup = jumlahTutup();
    $('ringkas-peta').innerHTML = `<li>${tutup} dari 6 kasus ditutup</li><li>${totalBintang()} dari 18 bintang</li><li>skor total ${totalSkor()}/600</li>` +
      `<li>kuis akhir: ${d.ujian ? 'nilai terbaik ' + d.ujian.terbaik : tutup >= 6 ? 'siap dikerjakan' : 'disegel (' + (6 - tutup) + ' kasus lagi)'}</li>` + (d.nama ? `<li>detektif: <b>${esc(d.nama)}</b></li>` : '');
    let h = daftarKasus.map((k, i) => {
      const r = rekam(k.id) || {};
      const buka = terbuka(i);
      const isi = `<span class="tab-map">KASUS #${k.no}</span>${polaroid(k.id, k.jenis)}<b class="tulisan-tangan judul-map">${k.judul}</b><span class="ringkas-map">${k.ringkas}</span>` +
        `<span class="kaki-map">${buka ? bintangDeret(r.bintang || 0) + `<span>${r.selesai ? 'skor ' + r.skor : 'belum dibuka'}</span>` : ikon('kunci') + '<span>disegel</span>'}</span>` +
        (buka ? '' : '<span class="pita-segel" aria-hidden="true">DISEGEL</span>') + (r.selesai ? '<span class="cap-kecil" aria-hidden="true">DITUTUP</span>' : '');
      return `<li>${buka ? `<a class="map-berkas mini miring${r.selesai ? ' ditutup' : ' aktif'}" href="${k.berkas}" aria-label="Kasus ${k.no}: ${k.judul}${r.selesai ? ', selesai, ' + r.bintang + ' bintang' : ', terbuka'}">${isi}</a>` : `<div class="map-berkas mini miring disegel" aria-label="Kasus ${k.no}: ${k.judul}, terkunci">${isi}</div>`}</li>`;
    }).join('');
    const kuisBuka = tutup >= 6;
    h += `<li>${kuisBuka ? '<a class="map-berkas mini miring map-kuis" href="kuis.html" id="map-kuis">' : '<div class="map-berkas mini miring map-kuis disegel" id="map-kuis">'}<span class="tab-map">UJIAN</span><b class="tulisan-tangan judul-map">Kuis Akhir</b><span class="ringkas-map">10 pilihan ganda + 5 isian.</span><span class="kaki-map">${kuisBuka ? ikon('pensil') + '<span>' + (d.ujian ? 'terbaik ' + d.ujian.terbaik : 'siap') + '</span>' : ikon('kunci') + '<span>' + (6 - tutup) + ' kasus lagi</span>'}</span>${kuisBuka ? '</a>' : '<span class="pita-segel" aria-hidden="true">DISEGEL</span></div>'}</li>`;
    $('daftar-map').innerHTML = h;
    miringAcak($('daftar-map'));
  };

  /* ---------- halaman: materi ---------- */
  const siapkanMateri = () => {
    daftarkan('buka-tab', (el) => {
      document.querySelectorAll('[role="tab"]').forEach((t) => {
        const on = t === el;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        $(t.getAttribute('aria-controls')).hidden = !on;
      });
      balikHalaman($('lembar-kanan'));
    });
    daftarkan('balik-kartu', (el) => { el.setAttribute('aria-pressed', el.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); bunyi('kertas'); });
    const host = (p) => Math.pow(2, 32 - p) - 2;
    const hitung = () => {
      const b = +$('kal-butuh').value;
      const p = +$('kal-pfx').value;
      const h = host(p);
      $('kal-butuh-v').textContent = b; $('kal-pfx-v').textContent = '/' + p;
      const meter = $('kal-isi');
      if (h < b) {
        meter.style.width = '100%'; meter.className = 'isi-meter kurang';
        $('kal-hasil').innerHTML = `/${p} cuma ${h} host. <b>Nggak cukup</b> buat ${b} host.`;
      } else {
        const e = b / h * 100;
        meter.style.width = e.toFixed(1) + '%'; meter.className = 'isi-meter ' + (e >= 50 ? 'hemat' : 'boros');
        $('kal-hasil').innerHTML = `${b} ÷ ${h} × 100% = <b>${e.toFixed(1).replace('.', ',')}%</b>${e >= 50 ? '' : ' · boros'}`;
      }
    };
    daftarkan('kalkulator', hitung);
    daftarkan('prefix-terbaik', () => {
      const b = +$('kal-butuh').value;
      let p = 30;
      while (p > 24 && host(p) < b) p--;
      $('kal-pfx').value = p; hitung(); bunyi('benar');
    });
    hitung();
    const dg = $('diagram-spof');
    daftarkan('rusak-inti', () => {
      dg.classList.add('inti-rusak'); bunyi('stempel');
      $('info-spof').textContent = dg.classList.contains('ada-cadangan') ? 'Inti rusak, tapi INTI-2 ambil alih. Ruang tetap nyambung.' : 'Inti rusak! Keempat ruang putus. Itulah single point of failure.';
    });
    daftarkan('pasang-cadangan', (el) => {
      const on = !dg.classList.contains('ada-cadangan');
      dg.classList.toggle('ada-cadangan', on); el.setAttribute('aria-pressed', on ? 'true' : 'false');
      el.textContent = on ? 'lepas inti cadangan' : 'pasang inti cadangan'; bunyi('ketuk');
      $('info-spof').textContent = on ? 'INTI-2 + jalur ganda terpasang. Coba rusak inti lagi.' : 'Cadangan dilepas.';
    });
    daftarkan('pulihkan-inti', () => { dg.classList.remove('inti-rusak'); $('info-spof').textContent = 'Inti diperbaiki. Semua nyambung.'; bunyi('ketuk'); });
    const V = [3, 46, 41, 9, 63, 68, 52, 66, 30, 12, 7, 4];
    const N = [3, 3, 3, 8, 60, 65, 50, 62, 28, 10, 6, 4];
    const TEKS = [
      '<b>1. Kumpulkan data.</b> Router dan switch mencatat volume lalu lintas, tujuan, dan waktu.',
      '<b>2. Pelajari pola normal.</b> Model membentuk baseline: ramai jam pelajaran, sepi malam.',
      '<b>3. Deteksi penyimpangan.</b> Yang jauh dari baseline ditandai anomali, misalnya lonjakan pukul 02.00.',
      '<b>4. Rekomendasi tindakan.</b> Admin memeriksa lalu memutuskan: pindai malware atau blokir. Keputusan tetap di manusia.'
    ];
    let langkah = 0;
    $('st-batang').innerHTML = V.map((v, i) => `<rect class="st-b" x="${10 + i * 24}" y="110" width="16" height="0" data-v="${v}" data-i="${i}"/>`).join('');
    $('st-baseline').setAttribute('d', N.map((n, i) => `${i ? 'L' : 'M'}${18 + i * 24} ${110 - n * 1.3}`).join(' '));
    const stepper = () => {
      document.querySelectorAll('.langkah-ml li').forEach((li, i) => { li.classList.toggle('sekarang', i === langkah); li.classList.toggle('lewat', i < langkah); });
      $('teks-ml').innerHTML = TEKS[langkah];
      document.querySelectorAll('.st-b').forEach((r) => {
        const h = +r.dataset.v * 1.3;
        r.style.y = (110 - h) + 'px'; r.style.height = h + 'px';
        r.classList.toggle('anomali', langkah >= 2 && (r.dataset.i === '1' || r.dataset.i === '2'));
      });
      $('stepper-ml').classList.toggle('tampil-baseline', langkah >= 1);
      $('ml-mundur').disabled = langkah === 0; $('ml-maju').disabled = langkah === 3;
    };
    daftarkan('ml-maju', () => { if (langkah < 3) { langkah++; stepper(); bunyi('ketuk'); } });
    daftarkan('ml-mundur', () => { if (langkah > 0) { langkah--; stepper(); bunyi('ketuk'); } });
    stepper();
    daftarkan('sorot-nama', (el) => {
      el.parentNode.querySelectorAll('button').forEach((x) => x.classList.toggle('stabilo', x === el));
      $('ket-anatomi').textContent = el.dataset.ket; bunyi('ketuk');
    });
  };

  /* ---------- halaman: pengaturan ---------- */
  const segarSaklar = (b) => {
    const on = baca().setelan[b.dataset.kunci] !== false;
    b.setAttribute('aria-checked', on ? 'true' : 'false');
    b.querySelector('.teks-saklar').textContent = on ? 'nyala' : 'mati';
  };
  const siapkanPengaturan = () => {
    const d = baca();
    const papan = $('tanggapan-atur');
    document.querySelectorAll('.saklar').forEach(segarSaklar);
    daftarkan('saklar-setelan', (el) => {
      const k = el.dataset.kunci;
      d.setelan[k] = d.setelan[k] === false; tulis(); terapkanGerak(); segarSaklar(el); pasangPembatas(); bunyi('ketuk');
      tanggapi(papan, 'ok', (k === 'suara' ? 'Suara ' : 'Animasi ') + (d.setelan[k] ? 'dinyalakan.' : 'dimatikan.'));
    });
    $('ganti-nama').value = d.nama || '';
    const simpanNama = () => {
      const v = $('ganti-nama').value.replace(/\s+/g, ' ').trim();
      if (v.length < 2) { tanggapi(papan, 'err', 'Nama minimal 2 huruf.'); return; }
      d.nama = v; tulis(); bunyi('benar'); tanggapi(papan, 'ok', `Nama disimpan: ${esc(v)}.`);
    };
    daftarkan('simpan-nama', simpanNama);
    daftarkan('reset-tanya', () => {
      $('konfirmasi-reset').hidden = false; $('reset-batal').focus(); bunyi('ketuk');
    });
    daftarkan('reset-batal', () => { $('konfirmasi-reset').hidden = true; $('reset-tanya').focus(); });
    daftarkan('reset-ya', () => {
      d.kasus = {}; d.ujian = null; tulis();
      $('konfirmasi-reset').hidden = true; bunyi('kertas');
      tanggapi(papan, 'ok', 'Progres dihapus. Semua kasus disegel lagi kecuali kasus #1.');
      $('reset-tanya').focus();
    });
  };

  /* ---------- halaman: kuis akhir ---------- */
  const soalPG = [
    { s: 'Sebuah ruang butuh 25 host. Prefix paling efisien adalah …', o: ['/27', '/24', '/26', '/28'], j: '/27 = 2⁵ − 2 = 30 host. /28 cuma 14, /26 dan /24 boros.' },
    { s: 'Single point of failure adalah …', o: ['Satu perangkat atau jalur yang bila gagal membuat sebagian besar jaringan terputus', 'Router dengan banyak port', 'Satu VLAN untuk tiap ruang', 'Link ganda antara dua switch'], j: 'SPOF tidak punya jalur pengganti.' },
    { s: 'Cara paling tepat mengamankan WiFi tamu di sekolah adalah …', o: ['Menempatkannya di VLAN terpisah dengan ACL/firewall yang memblok akses ke jaringan internal', 'Memakai password yang panjang saja', 'Menggabungkannya dengan VLAN kantor', 'Menambah access point'], j: 'Password tidak memisahkan jaringan. VLAN + ACL membuat tamu cuma bisa ke internet.' },
    { s: 'Skalabilitas jaringan berarti …', o: ['Jaringan bisa berkembang tanpa dirombak total', 'Jaringan paling murah', 'Jaringan tanpa VLAN', 'Internet yang cepat'], j: 'Indikatornya ruang alamat & port cadangan serta susunan inti–distribusi–akses.' },
    { s: 'Data yang TIDAK boleh dimasukkan ke layanan AI adalah …', o: ['Password router dan IP publik sekolah', 'Jumlah host tiap ruang', 'Nama VLAN', 'Jenis topologi'], j: 'Data sensitif disamarkan, misalnya PASSWORD-DISAMARKAN dan IP-PUBLIK.' },
    { s: 'AI bilang “/26 menyediakan 64 host yang dapat dipakai”. Sikap yang tepat …', o: ['Memverifikasi dengan 2ⁿ − 2, ternyata 62 host', 'Langsung menerapkannya', 'Bertanya ulang sampai AI setuju', 'Membuang semua jawaban AI'], j: 'Saran AI dicek dulu dengan hitung ulang.' },
    { s: 'Deteksi anomali berbasis machine learning bekerja dengan …', o: ['Mempelajari pola lalu lintas normal lalu menandai yang menyimpang', 'Memblokir semua lalu lintas', 'Mengganti router otomatis', 'Menambah bandwidth'], j: 'Model membentuk baseline, yang jauh menyimpang ditandai anomali.' },
    { s: 'Hak akses Drive untuk guru penilai yang cuma memberi masukan adalah …', o: ['Pemberi komentar', 'Pemilik', 'Editor', 'Siapa saja yang memiliki link dapat mengedit'], j: 'Guru bisa memberi masukan tanpa mengubah isi.' },
    { s: 'Fitur Google Docs untuk melihat siapa mengubah apa dan memulihkan versi lama …', o: ['Histori versi', 'Ekspor PDF', 'Hitungan kata', 'Pemeriksa ejaan'], j: 'File > Histori versi > Lihat histori versi.' },
    { s: 'Nama berkas yang paling sesuai konvensi adalah …', o: ['20261209_Kel3_Evaluasi-Topologi_v2', 'laporan fix banget.docx', 'Untitled document', 'final2.docx'], j: 'Format TanggalKelompok_Isi_Versi.' }
  ];
  const soalIsian = [
    { s: 'Jumlah host yang bisa dipakai pada prefix /27 adalah …', terima: ['30', '30 host'], angka: { nilai: 30, tol: 0 }, kunci: '30', j: '2⁵ − 2 = 30.' },
    { s: 'Jawaban AI yang terdengar meyakinkan tapi tidak sesuai fakta disebut …', terima: ['halusinasi', 'halusinasi ai', 'hallucination'], kunci: 'halusinasi', j: 'Makanya saran AI wajib dicek.' },
    { s: 'Gambaran perilaku normal jaringan sebagai pembanding deteksi anomali disebut …', terima: ['baseline', 'base line', 'garis dasar', 'pola normal'], kunci: 'baseline', j: 'Yang jauh dari baseline = anomali.' },
    { s: 'Komponen yang bila gagal membuat sebagian besar jaringan berhenti disebut single point of …', terima: ['failure', 'single point of failure', 'kegagalan', 'spof'], kunci: 'failure', j: 'Single point of failure (SPOF).' },
    { s: 'Hak akses Drive untuk kepala sekolah yang cukup membaca rancangan final adalah …', terima: ['pelihat', 'viewer', 'melihat', 'hanya lihat', 'lihat saja'], kunci: 'Pelihat', j: 'Tidak perlu mengubah atau berkomentar.' }
  ];
  const siapkanKuis = () => {
    const kiri = $('lembar-kiri');
    const kanan = $('lembar-kanan');
    const sisa = 6 - jumlahTutup();
    if (sisa > 0) {
      kiri.innerHTML = '<h1 class="tulisan-tangan">Ujian Akhir</h1><p>Kuis ini masih disegel.</p>';
      kanan.innerHTML = `<p>${ikon('kunci', 40)}</p><p id="pesan-segel">Tutup <b>${sisa} kasus lagi</b> buat membuka kuis.</p><p class="deret-pena"><a class="pena tebal" href="peta.html">${ikon('peta')}ke peta</a></p>`;
      return;
    }
    let soal = [];
    let jawaban = [];
    let ke = 0;
    const layarAwal = () => {
      const u = baca().ujian;
      kiri.innerHTML = `<h1 class="tulisan-tangan">Ujian Akhir</h1><div class="tempel miring"><p>15 soal: <b>10 pilihan ganda</b> (6 poin) + <b>5 isian</b> (8 poin). Urutan diacak. Boleh lompat soal sebelum dikumpulkan. Pembahasan muncul setelahnya. KKM 75.</p></div>` +
        (u ? `<p>nilai terbaik: <b>${u.terbaik}</b> · terakhir: ${u.skor}</p>` : '');
      kanan.innerHTML = `<h2 class="tulisan-tangan">Siap?</h2><p>Kerjakan sendiri, jangan buka catatan dulu ya.</p><p class="deret-pena"><button type="button" class="pena tebal" id="tombol-mulai-kuis" data-aksi="mulai-ujian">${ikon('pensil')}${u ? 'kerjakan ulang' : 'mulai'}</button>` +
        (u ? `<a class="pena" href="hasil.html">${ikon('piala')}hasil</a>` : '') + '</p>';
      miringAcak(kiri);
    };
    const nomor = () => {
      $('nomor-soal').innerHTML = soal.map((q, i) => {
        const isi = jawaban[i] !== null && jawaban[i] !== '';
        return `<button type="button" class="no-soal${i === ke ? ' sekarang' : ''}${isi ? ' terisi' : ''}${q.jenis === 'isian' ? ' no-isian' : ''}" data-aksi="lompat-soal" data-i="${i}" aria-label="Soal ${i + 1}${isi ? ', sudah dijawab' : ''}"${i === ke ? ' aria-current="step"' : ''}>${i + 1}</button>`;
      }).join('');
    };
    const tampil = () => {
      const q = soal[ke];
      $('konfirmasi-kumpul').innerHTML = '';
      nomor();
      let h = `<p class="jenis-soal">soal ${ke + 1}/${soal.length} · ${q.jenis === 'pg' ? 'pilihan ganda' : 'isian singkat'}</p>`;
      if (q.jenis === 'pg') {
        h += `<p class="kalimat-soal" id="teks-soal">${q.s}</p><div class="daftar-opsi" role="radiogroup" aria-labelledby="teks-soal">` +
          q.opsi.map((o, i) => `<button type="button" class="opsi" role="radio" aria-checked="${jawaban[ke] === i}" data-aksi="pilih-jawaban" data-i="${i}"><span class="huruf-opsi" aria-hidden="true">${'abcd'[i]}.</span><span class="teks-opsi">${o.t}</span>${jawaban[ke] === i ? spidol : ''}</button>`).join('') + '</div>';
      } else {
        h += `<label class="kalimat-soal" for="jawab-isian">${q.s}</label><input class="garis-isi" id="jawab-isian" type="text" autocomplete="off" spellcheck="false" placeholder="tulis jawaban" value="${esc(jawaban[ke] || '')}" data-ketik="isi-jawaban" data-enter="soal-berikut">`;
      }
      $('kertas-soal').innerHTML = h;
      $('tombol-sebelum').disabled = ke === 0;
      $('tombol-berikut').innerHTML = ke < soal.length - 1 ? `berikutnya ${ikon('panah')}` : `${ikon('cek')}kumpulkan`;
    };
    daftarkan('mulai-ujian', () => {
      bunyi('kertas');
      soal = acak(soalPG.map((q) => ({ jenis: 'pg', s: q.s, j: q.j, opsi: acak(q.o.map((t, i) => ({ t, ok: i === 0 }))) })))
        .concat(acak(soalIsian.map((q) => ({ jenis: 'isian', s: q.s, j: q.j, q }))));
      jawaban = soal.map(() => null);
      ke = 0;
      kiri.innerHTML = '<h1 class="tulisan-tangan">Ujian Akhir</h1><p>Lompat ke soal (garis putus = isian):</p><div class="nomor-soal" id="nomor-soal" role="group" aria-label="Nomor soal"></div>';
      kanan.innerHTML = '<div id="kertas-soal" class="kertas-soal"></div>' +
        `<p class="deret-pena antara"><button type="button" class="pena" id="tombol-sebelum" data-aksi="soal-sebelum">${ikon('balik')}sebelumnya</button><button type="button" class="pena tebal" id="tombol-berikut" data-aksi="soal-berikut"></button></p><div id="konfirmasi-kumpul"></div>`;
      tampil();
    });
    daftarkan('soal-sebelum', () => { if (ke > 0) { ke--; tampil(); bunyi('kertas'); } });
    daftarkan('soal-berikut', () => {
      if (ke < soal.length - 1) { ke++; tampil(); bunyi('kertas'); return; }
      const kosong = jawaban.filter((j) => j === null || j === '').length;
      if (!kosong) { nilaiUjian(); return; }
      $('konfirmasi-kumpul').innerHTML = `<div class="tempel miring" role="alertdialog" aria-labelledby="teks-konfirmasi"><p id="teks-konfirmasi">Masih ada <b>${kosong} soal</b> kosong. Kumpulkan aja?</p>` +
        '<p class="deret-pena"><button type="button" class="pena tebal" id="kumpul-ya" data-aksi="kumpul-ya">ya, kumpulkan</button><button type="button" class="pena" data-aksi="kumpul-batal">cek lagi</button></p></div>';
      miringAcak($('konfirmasi-kumpul'));
      $('kumpul-ya').focus();
    });
    daftarkan('lompat-soal', (el) => { ke = +el.dataset.i; tampil(); bunyi('ketuk'); });
    daftarkan('pilih-jawaban', (el) => { jawaban[ke] = +el.dataset.i; tampil(); bunyi('ketuk'); const b = document.querySelector(`#kertas-soal .opsi[data-i="${el.dataset.i}"]`); if (b) b.focus(); });
    daftarkan('isi-jawaban', (el) => { jawaban[ke] = el.value; nomor(); });
    daftarkan('kumpul-ya', () => nilaiUjian());
    daftarkan('kumpul-batal', () => { $('konfirmasi-kumpul').innerHTML = ''; });
    daftarkan('ulang-ujian', () => aksi['mulai-ujian']());
    const nilaiUjian = () => {
      let skor = 0;
      let benarPG = 0;
      let benarIsian = 0;
      const hasil = soal.map((q, i) => {
        let ok;
        let jwb;
        let kunci;
        if (q.jenis === 'pg') {
          ok = jawaban[i] !== null && q.opsi[jawaban[i]].ok;
          jwb = jawaban[i] === null ? '(kosong)' : q.opsi[jawaban[i]].t;
          kunci = q.opsi.find((o) => o.ok).t;
          if (ok) { skor += 6; benarPG++; }
        } else {
          ok = !!jawaban[i] && cocok(jawaban[i], q.q);
          jwb = jawaban[i] ? esc(jawaban[i]) : '(kosong)';
          kunci = q.q.kunci;
          if (ok) { skor += 8; benarIsian++; }
        }
        return { q, ok, jwb, kunci };
      });
      const d = baca();
      const lama = d.ujian;
      d.ujian = { skor, terbaik: Math.max(skor, lama ? lama.terbaik : 0), pg: benarPG, isian: benarIsian, tanggal: new Date().toISOString() };
      tulis();
      bunyi(skor >= 75 ? 'menang' : 'kertas');
      kiri.innerHTML = `<h1 class="tulisan-tangan">Ujian Akhir</h1><span class="stempel-tutup" aria-hidden="true">${skor >= 75 ? 'LULUS' : 'ULANGI'}</span>` +
        `<p class="skor-tulis" id="judul-nilai-kuis" tabindex="-1">nilai <b id="skor-kuis">${skor}</b>/100</p><p>PG benar ${benarPG}/10 · isian benar ${benarIsian}/5 · KKM 75.</p>` +
        `<p class="deret-pena"><a class="pena tebal" href="hasil.html">${ikon('piala')}hasil & sertifikat</a><button type="button" class="pena" data-aksi="ulang-ujian">${ikon('ulang')}ulangi</button></p>`;
      kanan.innerHTML = '<h2 class="tulisan-tangan">Pembahasan</h2><ol class="pembahasan">' + hasil.map((x) =>
        `<li class="${x.ok ? 'ok' : 'err'}"><p class="kalimat-soal">${x.q.s}</p><p><span class="tanda-${x.ok ? 'ok' : 'err'}">${x.ok ? 'benar' : 'salah'}</span> · jawabanmu: ${x.jwb}</p>` +
        (x.ok ? '' : `<p>kunci: <b>${x.kunci}</b></p>`) + `<p class="ket-bahas">${x.q.j}</p></li>`).join('') + '</ol>';
      balikHalaman(kanan);
      window.scrollTo(0, 0);
      $('judul-nilai-kuis').focus();
    };
    layarAwal();
  };

  /* ---------- halaman: hasil & sertifikat ---------- */
  const siapkanHasil = () => {
    const d = baca();
    const tutup = jumlahTutup();
    $('isi-rekap').innerHTML = daftarKasus.map((k) => {
      const r = rekam(k.id) || {};
      return `<tr><th scope="row">#${k.no} ${k.judul}<small>${k.jenis}</small></th><td>${bintangDeret(r.bintang || 0)}</td><td>${r.selesai ? r.skor : '–'}</td><td>${r.main ? r.main + '×' : 'belum'}</td></tr>`;
    }).join('') + `<tr class="baris-kuis"><th scope="row">Kuis akhir<small>10 PG + 5 isian</small></th><td>${d.ujian ? `PG ${d.ujian.pg}/10, isian ${d.ujian.isian}/5` : '–'}</td><td>${d.ujian ? d.ujian.terbaik : '–'}</td><td>${d.ujian ? 'terakhir ' + d.ujian.skor : 'belum'}</td></tr>`;
    const rata = tutup ? Math.round(totalSkor() / 6) : 0;
    const kuis = d.ujian ? d.ujian.terbaik : 0;
    const akhir = Math.round(0.6 * rata + 0.4 * kuis);
    const predikat = akhir >= 86 ? 'Detektif Utama' : akhir >= 75 ? 'Auditor Andal' : akhir >= 60 ? 'Auditor Muda' : 'Calon Auditor';
    $('ringkas-hasil').innerHTML = `<li>${tutup}/6 kasus · <b id="total-bintang">${totalBintang()}</b>/18 bintang</li><li>rata-rata kasus ${rata}</li><li>kuis ${d.ujian ? kuis : '–'}</li><li>nilai akhir <b id="nilai-akhir">${d.ujian && tutup === 6 ? akhir : '–'}</b></li>`;
    const w = $('wadah-sertifikat');
    if (tutup < 6 || !d.ujian) {
      w.innerHTML = `<div class="tempel miring"><p>${ikon('kunci', 20)} Sertifikat kebuka setelah <b>6 kasus ditutup</b> dan <b>kuis dikerjakan</b>.</p><p>Sisa: ${6 - tutup} kasus${d.ujian ? '' : ', kuis belum'}.</p>` +
        `<p class="deret-pena"><a class="pena tebal" href="${tutup < 6 ? 'peta.html' : 'kuis.html'}">${tutup < 6 ? 'lanjut menyelidiki' : 'kerjakan kuis'} ${ikon('panah')}</a></p></div>`;
      miringAcak(w);
      return;
    }
    const tgl = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    w.innerHTML = '<div class="sertifikat" id="sertifikat"><div class="bingkai-sertifikat">' +
      '<p class="sert-atas">DETEKNET · Buku Kasus Auditor Jaringan</p><p class="sert-judul">Sertifikat</p><p>diberikan kepada</p>' +
      `<p class="sert-nama" id="sert-nama">${esc(d.nama || 'Detektif Tanpa Nama')}</p>` +
      '<p class="sert-isi">yang sudah menutup enam berkas kasus evaluasi topologi, pemanfaatan AI, dan dokumentasi digital, serta menyelesaikan kuis akhir dengan predikat</p>' +
      `<p class="sert-predikat">${predikat}</p>` +
      `<table class="sert-tabel"><tr><td>Bintang</td><td>${totalBintang()} / 18</td><td>Rata-rata kasus</td><td>${rata}</td></tr><tr><td>Nilai kuis</td><td>${kuis}</td><td>Nilai akhir</td><td><b>${akhir}</b></td></tr></table>` +
      `<p class="sert-bawah"><span>XI TKJ · Modul Ajar MIKRO-NET Pertemuan 10</span><span>${tgl}</span></p><span class="sert-cap" aria-hidden="true">TERVERIFIKASI</span></div></div>` +
      `<p class="deret-pena"><button type="button" class="pena tebal" id="tombol-cetak" data-aksi="cetak-sertifikat">${ikon('cetak')}cetak</button><a class="pena" href="kuis.html">${ikon('ulang')}perbaiki nilai kuis</a></p>`;
    daftarkan('cetak-sertifikat', () => { bunyi('ketuk'); window.print(); });
  };

  /* ---------- mulai ---------- */
  baca();
  terapkanGerak();
  pasangPembatas();
  document.querySelectorAll('[data-ikon]').forEach((s) => { if (!s.innerHTML) s.innerHTML = ikon(s.dataset.ikon); });
  document.querySelectorAll('[data-klip]').forEach((s) => { s.innerHTML = klip; });
  miringAcak();
  const halaman = { sampul: siapkanSampul, peta: siapkanPeta, materi: siapkanMateri, atur: siapkanPengaturan, kuis: siapkanKuis, hasil: siapkanHasil };
  if (halaman[document.body.dataset.hal]) halaman[document.body.dataset.hal]();
  if (gerak()) { const k = $('lembar-kanan'); if (k) k.classList.add('dibalik'); }

  return {
    aksi: daftarkan, kasus: bukaKasus, seretLepas, pilihanGanda, isianSingkat, topologi: buatTopologi,
    tanggapi, bunyi, jeda, gerak, ikon, esc, acak, miringAcak, $
  };
})();
