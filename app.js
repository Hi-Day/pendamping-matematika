// Tampilan dan alur sesi. Requirement tampilan: docs/04-requirement-ui-ux.md.
// Keputusan (soal berikutnya, kapan bantuan terbuka) ada di model.js dan di sini sebagai aturan, bukan di AI.
const { TAHAP, SKILLS, SOAL, HINTS, STRATEGI, JENIS_SALAH } = globalThis.Bank;
const M = globalThis.Model;
const PER_SESI = { 1: 8, 2: 8, 3: 5, 4: 3 };
const USIA = { 1: '5–7', 2: '8–10', 3: '11–13', 4: '14–18' };
const LANGKAH = ['Tebak', 'Coba', 'Jelaskan', 'Refleksi'];
const MIN_DRAF = 30;                    // bantuan untuk soal bukti baru terbuka setelah ada tulisan sepanjang ini
const WAKTU_SIM = 4.5 * 3600e3;         // simulasi lomba: 4 jam 30 menit
const kosong = () => ({ riwayat: [], sesi: [], tambahan: [], awal: 1, didampingi: true, kenal: false });
// Versi statis (misalnya GitHub Pages) tidak punya server, jadi tombol AI disembunyikan. Ditandai oleh build.js.
const ADA_AI = !document.documentElement.hasAttribute('data-statis');

const baca = kunci => { try { return JSON.parse(localStorage.getItem(kunci)); } catch { return null; } };
const tulis = (kunci, nilai) => { try { localStorage.setItem(kunci, JSON.stringify(nilai)); } catch { /* draf saja, boleh gagal */ } };
const buang = kunci => { try { localStorage.removeItem(kunci); } catch { /* abaikan */ } };

// Beberapa profil per perangkat (kakak-adik, atau satu tablet bersama). Tiap profil punya catatan sendiri.
// Profil pertama memakai kunci lama tanpa akhiran, supaya catatan yang sudah ada tetap terbaca.
const KUNCI_PROFIL = 'pendamping-profil';
const profilAwal = baca(KUNCI_PROFIL);
let profil = profilAwal && Array.isArray(profilAwal.daftar) && profilAwal.daftar.some(p => p && p.id === profilAwal.aktif)
  ? profilAwal : { aktif: 'utama', daftar: [{ id: 'utama', nama: 'Profil 1' }] };
const akhiran = id => (id === 'utama' ? '' : ':' + id);
const K = jenis => 'pendamping-' + jenis + akhiran(profil.aktif);
const profilAktif = () => profil.daftar.find(p => p.id === profil.aktif);

let data = muat();
let sesi = null;
let jam = null;

// ---------- Telemetri riset ----------
// Hanya aktif di versi berserver dan hanya setelah persetujuan (layar persetujuan()). Peserta dikenali lewat kode acak per profil.
// Peristiwa diantrekan di localStorage lalu dikirim berkelompok ke /api/log, jadi tidak hilang saat luring atau halaman ditutup.
const VERSI_APP = '2026-11-28', VERSI_SETUJU = 1;
const KONTAK_RISET = ''; // isi dengan nama peneliti dan kontaknya; tampil di layar persetujuan
const KUNCI_ANTRE = 'pendamping-antre';
const hex = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, '0')).join('');
const SID = hex(8); // satu kode per pemuatan halaman
const muatRiset = () => baca(K('riset')) || {}; // { pid, setuju, t, versi, hapusTunda }
let riset = muatRiset();
// shortcut: dua tab terbuka bersamaan saling menimpa salinan antrean di localStorage (yang di memori tetap terkirim); pindah ke IndexedDB jika itu jadi masalah
let antre = baca(KUNCI_ANTRE);
if (!Array.isArray(antre)) antre = [];
let urut = 0, kirimJalan = false, kirimNanti = null;

function log(jenis, isi) {
  if (!ADA_AI || !riset.setuju) return;
  // teks panjang dipotong supaya satu peristiwa selalu muat dalam satu kiriman
  antre.push(JSON.parse(JSON.stringify({ ...isi, v: 1, pid: riset.pid, sid: SID, seq: urut++, t: Date.now(), jenis },
    (_, v) => (typeof v === 'string' && v.length > 20000 ? v.slice(0, 20000) : v))));
  if (antre.length > 3000) antre.shift(); // luring sangat lama: buang yang tertua daripada memenuhi penyimpanan
  tulis(KUNCI_ANTRE, antre);
  clearTimeout(kirimNanti);
  kirimNanti = setTimeout(kirimLog, 4000);
}

async function kirimLog(akhir) {
  if (kirimJalan || !antre.length) return;
  kirimJalan = true;
  const pid = antre[0].pid; // satu peserta per kiriman
  let n = 0, ukuran = 0, lanjut = false;
  while (n < antre.length && n < 200 && antre[n].pid === pid) {
    ukuran += JSON.stringify(antre[n]).length;
    if (n && ukuran > 60000) break;
    n++;
  }
  try {
    const res = await fetch('/api/log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pid, ev: antre.slice(0, n) }), keepalive: akhir === true });
    // 4xx selain 429 tidak akan pernah diterima: buang supaya antrean tidak macet. Galat lain dicoba lagi nanti.
    lanjut = res.ok || (res.status >= 400 && res.status < 500 && res.status !== 429);
    if (lanjut) { antre.splice(0, n); tulis(KUNCI_ANTRE, antre); }
  } catch { /* luring: coba lagi pada peristiwa berikutnya */ }
  kirimJalan = false;
  if (lanjut) kirimLog(akhir);
}

// Penarikan diri: minta server menghapus berkas peserta. Jika luring, dicoba lagi saat app dibuka.
async function hapusRiset() {
  try {
    const res = await fetch('/api/tarik', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pid: riset.pid }) });
    if (res.ok) { delete riset.hapusTunda; tulis(K('riset'), riset); }
  } catch { /* luring */ }
}

document.addEventListener('visibilitychange', () => { log('terlihat', { ya: !document.hidden }); if (document.hidden) kirimLog(true); });
addEventListener('pagehide', () => kirimLog(true));
addEventListener('error', e => log('galat', { pesan: e.message, sumber: (e.filename || '').split('/').pop() + ':' + e.lineno }));
addEventListener('unhandledrejection', e => log('galat', { pesan: String(e.reason && e.reason.message || e.reason) }));

// shortcut: localStorage (batas sekitar 5 MB) cukup untuk beberapa tahun catatan; pindah ke IndexedDB atau berkas saat ekspor mendekati 3 MB
function muat() {
  try { return { ...kosong(), ...JSON.parse(localStorage.getItem(K('v1'))) }; } catch { return kosong(); }
}
function simpan() {
  try { localStorage.setItem(K('v1'), JSON.stringify(data)); }
  catch { alert('Data tidak bisa disimpan di perangkat ini. Ekspor data dari layar orang tua supaya tidak hilang.'); }
}
const bank = () => SOAL.concat(data.tambahan);
const skills = () => M.mulaiDari(SKILLS, data.awal);
const tahapKini = () => M.tahapAktif(data.riwayat, skills());

// ---------- Alat bantu tampilan ----------

const ada = x => x != null && x !== false;
function el(tag, attrs = {}, ...anak) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else e.setAttribute(k, v);
  }
  e.append(...anak.flat().filter(ada));
  return e;
}

// Ikon dan maskot ditanam sebagai SVG: tampil sama di semua perangkat dan tidak butuh internet.
const IKON = {
  play: '<path class="isi" d="M8 5.5v13l11-6.5z"/>',
  suara: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  lampu: '<path d="M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.8 10.6c.7.6 1.1 1.4 1.3 2.4h5c.2-1 .6-1.8 1.3-2.4A6 6 0 0 0 12 3z"/>',
  panah: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  centang: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  ulang: '<path d="M4.5 12a7.5 7.5 0 1 0 2.3-5.4M4.5 4.5v4.6h4.6"/>',
  gembok: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  bintang: '<path class="isi" d="M12 2.8l2.8 5.8 6.4.9-4.7 4.4 1.2 6.3L12 17.2 6.3 20.2l1.2-6.3L2.8 9.5l6.4-.9z"/>',
  orang: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1.4-3.6 4.6-5 8-5s6.6 1.4 8 5"/>',
  piala: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM12 13v4M8.5 20h7M8 6H5a3 3 0 0 0 3 3.5M16 6h3a3 3 0 0 1-3 3.5"/>',
  senyum: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14c1 1.4 2.2 2 3.5 2s2.5-.6 3.5-2M9 9.5v.5M15 9.5v.5"/>',
  pikir: '<circle cx="12" cy="12" r="9"/><path d="M9 15.5h5.5M9 10v.5M15 10v.5M7.5 7.5l2.5-.8"/>',
  jempol: '<path d="M7 11v9H4v-9zM7 11l4-7c1.5 0 2.5 1 2.5 2.5V10h4.6a2 2 0 0 1 2 2.4l-1.2 6a2 2 0 0 1-2 1.6H7"/>',
  unduh: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  kembali: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
};
const MASKOT = '<circle cx="32" cy="36" r="25" fill="#f59e0b"/><path d="M32 11V5" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="5" r="3.2" fill="#2563eb"/>' +
  '<circle cx="23" cy="32" r="4.2" fill="#0f172a"/><circle cx="41" cy="32" r="4.2" fill="#0f172a"/><circle cx="24.4" cy="30.6" r="1.4" fill="#fff"/><circle cx="42.4" cy="30.6" r="1.4" fill="#fff"/>' +
  '<path d="M23 44c3 3.5 6 5 9 5s6-1.5 9-5" fill="none" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>';
function svg(isi, kelas, kotak = '0 0 24 24') {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', kotak);
  s.setAttribute('class', kelas);
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = isi; // isi selalu konstanta dari IKON atau MASKOT, tidak pernah data
  return s;
}
const ikon = nama => svg(IKON[nama], 'ikon');
const maskot = () => svg(MASKOT, 'maskot', '0 0 64 64');

const tombol = (teks, onclick, cls = '', ik) => el('button', { class: cls, type: 'button', onclick }, ik && ikon(ik), teks);
const kotak = (label, baris = 4) => el('textarea', { rows: baris, 'aria-label': label, placeholder: label });
const lencana = (jenis, teks) => el('span', { class: 'lencana ' + jenis }, ikon(jenis === 'benar' ? 'centang' : 'ulang'), teks);

// Tiga tema: Bermain (tahap 1), Fondasi (tahap 2), Fokus (tahap 3 dan 4, layar orang tua, simulasi).
function tema(tahap) {
  document.documentElement.dataset.tema = tahap === 1 ? 'bermain' : tahap === 2 ? 'fondasi' : 'fokus';
}

// Rumus ditulis sebagai LaTeX di antara $...$ (atau $$...$$ untuk baris tersendiri) dan dirender KaTeX.
// Jika KaTeX gagal dimuat, teks tampil apa adanya.
const RUMUS = { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false };
const rumus = e => { if (window.renderMathInElement) renderMathInElement(e, RUMUS); return e; };

function layar(...anak) {
  clearInterval(jam);
  const app = document.getElementById('app');
  app.replaceChildren(...anak.flat().filter(ada));
  rumus(app);
  window.scrollTo(0, 0);
}

// Pratinjau rumus di bawah kolom tulis; hanya muncul jika tulisan memuat tanda dolar.
function pratinjau(tulisan) {
  const p = el('div', { class: 'solusi pratinjau', 'aria-label': 'Pratinjau rumus' });
  const segar = () => { p.textContent = tulisan.value.includes('$') ? tulisan.value : ''; rumus(p); };
  tulisan.addEventListener('input', segar);
  segar();
  return p;
}

function ucap(teks) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(teks);
  u.lang = 'id-ID';
  u.rate = 0.9;
  speechSynthesis.speak(u);
}

async function api(jalur, isi, konteks) {
  const mulai = Date.now();
  try {
    const res = await fetch(jalur, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(isi) });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(j.galat || 'Layanan AI tidak tersedia.');
    log('ai', { ...konteks, jalur, tunggu: Date.now() - mulai, usaha: isi.usaha ?? isi.bukti, balas: j.teks ?? j.soal, meta: j.meta });
    return j;
  } catch (e) {
    log('ai_gagal', { ...konteks, jalur, tunggu: Date.now() - mulai, galat: e.message });
    throw e;
  }
}

const bintang = (jumlah, nyala) =>
  el('div', { class: 'bintang', role: 'img', 'aria-label': nyala + ' dari ' + jumlah + ' bintang' },
    Array.from({ length: jumlah }, (_, i) => el('span', { class: i < nyala ? 'nyala' : '' }, ikon('bintang'))));

// ---------- Beranda ----------

function beranda() {
  sesi = null;
  const t = tahapKini(), kecil = t === 1;
  tema(t);
  const daftar = skills();
  const ring = M.ringkas(data.riwayat, daftar);
  const seminggu = Date.now() - 7 * 864e5;
  const sesiMinggu = data.sesi.filter(s => s.t > seminggu);
  const catatanMinggu = data.riwayat.filter(r => r.t > seminggu);
  const menebak = catatanMinggu.filter(r => r.tebak);
  const berikut = M.pilihSoal(bank(), data.riwayat, daftar, 0);
  const simJalan = baca(K('sim'));
  const simSiap = simJalan || M.pilihSimulasi(bank(), data.riwayat, daftar).length === 3;
  // peta: keterampilan tahap berjalan, ditambah keterampilan tahap sebelumnya yang masih dilatih
  const peta = ring.filter(x => x.tahap === t || (x.terbuka && !x.kuasai));
  log('layar', { nama: 'beranda', tahap: t, kuasai: ring.filter(x => x.kuasai).map(x => x.id) });

  layar(
    el('header', { class: 'kepala' },
      tombol(profilAktif().nama + ' · Tahap ' + TAHAP[t], layarProfil, 'kecil senyap', 'orang'),
      tombol('Orang tua / pelatih', () => orangTua(), 'kecil senyap')),

    el('section', { class: 'kartu sambut' },
      maskot(),
      el('h1', {}, kecil ? 'Ayo Main Matematika' : 'Latihan Matematika'),
      berikut && el('p', { class: 'ortu' }, 'Berikutnya: ' + SKILLS.find(s => s.id === berikut.skill).nama),
      tombol(kecil ? 'Main' : 'Mulai latihan', () => mulai(false), 'utama', 'play'),
      simSiap && tombol(simJalan ? 'Lanjutkan simulasi lomba' : 'Simulasi lomba', simulasi, 'kecil', 'piala')),

    // Pengingat cadangan: data hanya ada di peramban ini, jadi cadangan berkala adalah satu-satunya pengaman.
    data.riwayat.length >= 20 && Date.now() - (data.cadangan || 0) > 14 * 864e5 && el('section', { class: 'kartu kolom tengah' },
      el('p', { class: 'ortu' }, 'Orang tua: catatan belajar belum dicadangkan dalam 14 hari terakhir. Catatan hanya tersimpan di perangkat ini.'),
      el('div', { class: 'baris' }, tombol('Buka cadangan', () => orangTua('data'), 'kecil', 'unduh'))),

    kecil
      ? el('section', { class: 'kartu kolom tengah' },
        bintang(7, Math.min(7, sesiMinggu.length)),
        el('p', { class: 'ortu' }, sesiMinggu.length + ' kali main dalam 7 hari terakhir'))
      : el('section', { class: 'angka', 'aria-label': 'Tujuh hari terakhir' },
        el('div', {}, el('b', {}, String(sesiMinggu.length)), el('span', {}, 'sesi minggu ini')),
        el('div', {}, el('b', {}, String(catatanMinggu.length)), el('span', {}, 'soal dikerjakan')),
        el('div', {}, el('b', {}, menebak.length ? Math.round((100 * menebak.filter(M.cocok).length) / menebak.length) + '%' : '–'), el('span', {}, 'perkiraan tepat'))),

    el('h2', {}, 'Peta keterampilan'),
    el('section', { class: 'peta' }, peta.map(x => el('div', { class: 'keterampilan' + (x.kuasai ? ' kuasai' : x.terbuka ? '' : ' kunci') },
      el('strong', {}, x.nama),
      el('div', { class: 'status' }, ikon(x.kuasai ? 'centang' : x.terbuka ? 'play' : 'gembok'), x.kuasai ? 'Dikuasai' : x.terbuka ? 'Sedang dilatih' : 'Terkunci'),
      el('div', { class: 'titik', role: 'img', 'aria-label': x.maju + ' dari 5 percobaan terakhir benar sendiri' },
        Array.from({ length: 5 }, (_, i) => el('i', { class: i < x.maju ? 'isi' : '' })))))),

    // Pilihan tahap: tahap di bawah yang dipilih dianggap sudah lewat. Catatan belajar tidak terhapus saat berpindah.
    el('h2', {}, 'Pilih tahap'),
    el('section', { class: 'segmen' }, Object.entries(TAHAP).map(([n, nama]) => {
      const aktif = data.awal === Number(n);
      return el('button', {
        type: 'button', class: aktif ? 'kecil dipilih' : 'kecil', 'aria-pressed': String(aktif),
        onclick: () => { log('tahap', { dari: data.awal, ke: Number(n) }); data.awal = Number(n); simpan(); beranda(); },
      }, n + '. ' + nama, el('small', {}, USIA[n] + ' tahun'));
    })),
  );
}

function mulai(tes) {
  sesi = { t: Date.now(), n: 0, tes, per: PER_SESI[tahapKini()] };
  log('sesi_mulai', { tes, per: sesi.per, tahap: tahapKini() });
  soalBerikut();
}

function soalBerikut() {
  const q = sesi.n < sesi.per && M.pilihSoal(bank(), data.riwayat, skills(), sesi.n);
  if (q) tampil(q); else selesai();
}

// ---------- Satu soal: tebak, coba sendiri, jelaskan, refleksi ----------

function tampil(q) {
  const skill = SKILLS.find(s => s.id === q.skill);
  const mode = q.mode || 'pilih', kecil = skill.tahap === 1;
  const hints = HINTS[skill.id] || HINTS[skill.jenis];
  const kunci = mode === 'pilih' ? q.pilihan[q.jawab] : q.jawab;
  const r = { id: q.id, skill: q.skill, t: Date.now(), tebak: null, benar: null, hint: 0, ai: 0, jelas: null, tes: sesi.tes };
  let tingkat = 0, salah = 0, usaha = '';
  tema(skill.tahap);
  // Log riset per soal: ms = waktu sejak soal tampil.
  const ev = (jenis, isi) => log(jenis, { id: q.id, skill: q.skill, ms: Date.now() - r.t, ...isi });
  ev('soal_tampil', { mode, tahap: skill.tahap, n: sesi.n, tes: sesi.tes });

  // Penunjuk empat langkah
  const butir = LANGKAH.map((nama, i) => el('li', {}, el('b', {}, String(i + 1)), el('span', {}, nama)));
  const keLangkah = n => butir.forEach((li, i) => {
    li.className = i + 1 < n ? 'lewat' : i + 1 === n ? 'aktif' : '';
    if (i + 1 === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
  });

  // Gelembung pendamping: semua pertanyaan, petunjuk, dan hasil refleksi muncul di sini.
  const bawah = el('div', { class: 'bawah', 'aria-live': 'polite' });
  const isiBawah = (...anak) => { bawah.replaceChildren(...anak.flat().filter(ada)); rumus(bawah); };
  const pesanBawah = (teks, ...anak) => { isiBawah(el('p', {}, teks), ...anak); if (kecil) ucap(teks); };

  // Alat menjawab, terkunci sampai anak menebak (dan, untuk tahap 2 ke atas, memilih strategi).
  let alat, kunciAlat, bukaAlat;
  if (mode === 'pilih') {
    const pilihan = q.pilihan.map((p, i) => el('button', { type: 'button', onclick: () => jawabPilih(i, pilihan) }, p));
    alat = el('div', { class: 'kerja baris pilihan' }, pilihan);
    kunciAlat = () => pilihan.forEach(b => { b.disabled = true; });
    bukaAlat = () => pilihan.forEach(b => { b.disabled = false; });
  } else if (mode === 'isi') {
    const masukan = el('input', { type: 'text', 'aria-label': 'Jawabanmu', placeholder: 'Jawabanmu', autocomplete: 'off' });
    const kirim = tombol('Jawab', () => jawabIsi(masukan), 'utama');
    masukan.addEventListener('keydown', e => { if (e.key === 'Enter') jawabIsi(masukan); });
    alat = el('div', { class: 'kerja baris' }, masukan, kirim);
    kunciAlat = () => { masukan.disabled = kirim.disabled = true; };
    bukaAlat = () => { masukan.disabled = kirim.disabled = false; masukan.focus(); };
  } else {
    const tulisan = kotak('Tulis buktimu di sini, langkah demi langkah. Rumus boleh ditulis sebagai $a^2 + b^2$', 14);
    const draf = baca(K('draf'));
    if (draf && draf.id === q.id) tulisan.value = draf.teks; // tulisan yang belum selesai tidak hilang saat halaman tertutup
    tulisan.addEventListener('input', () => tulis(K('draf'), { id: q.id, teks: tulisan.value }));
    alat = el('div', { class: 'kerja kolom' }, tulisan, pratinjau(tulisan),
      el('div', { class: 'baris' },
        tombol('Selesai menulis', () => selesaiBukti(tulisan), 'utama'),
        !sesi.tes && tombol('Aku buntu', () => buntu(tulisan), 'kecil', 'lampu')));
    kunciAlat = () => alat.querySelectorAll('textarea, button').forEach(x => { x.disabled = true; });
    bukaAlat = () => alat.querySelectorAll('textarea, button').forEach(x => { x.disabled = false; });
  }
  kunciAlat();

  layar(
    el('header', { class: 'kepala' },
      el('span', {}, (sesi.tes ? 'Tes ' : 'Soal ') + (sesi.n + 1) + ' dari ' + sesi.per + (kecil ? '' : ' · ' + skill.nama)),
      tombol('Selesai dulu', selesai, 'kecil senyap')),
    el('div', { class: 'progres', role: 'progressbar', 'aria-label': 'Kemajuan sesi', 'aria-valuemin': '0', 'aria-valuemax': String(sesi.per), 'aria-valuenow': String(sesi.n) },
      Array.from({ length: sesi.per }, (_, i) => el('i', { class: i < sesi.n ? 'isi' : i === sesi.n ? 'kini' : '' }))),
    el('ol', { class: 'langkah', 'aria-label': 'Langkah mengerjakan soal' }, butir),
    el('div', { class: mode === 'bukti' ? 'lembar bukti' : 'lembar' },
      el('section', { class: 'kartu kartu-soal' },
        el('p', { class: q.q.length > 60 ? 'soal panjang' : 'soal' }, q.q + ' ',
          el('button', { class: 'kecil', type: 'button', 'aria-label': 'Bacakan soal', onclick: () => { ev('bacakan'); ucap(q.q); } }, ikon('suara'))),
        q.gambar ? el('div', { class: 'gambar' }, q.gambar) : null),
      alat,
      el('section', { class: 'tutor' }, maskot(), bawah)),
  );

  // Langkah 1: tebak dulu.
  keLangkah(1);
  const setelahTebak = v => { r.tebak = v; ev('tebak', { nilai: v }); if (kecil) mulaiKerja(); else pilihStrategi(); };
  isiBawah(
    el('p', {}, kecil ? 'Menurutmu soal ini gampang atau susah?' : 'Sebelum mulai: seberapa yakin kamu bisa menyelesaikannya sendiri?'),
    el('div', { class: 'baris' },
      tombol(kecil ? 'Gampang' : 'Yakin bisa', () => setelahTebak('gampang'), '', 'senyum'),
      tombol(kecil ? 'Susah' : 'Belum yakin', () => setelahTebak('susah'), '', 'pikir')),
  );
  if (kecil) ucap(q.q + ' Menurutmu, soal ini gampang atau susah?');

  // Tahap 2 ke atas: pilih strategi, atau tulis rencana untuk soal bukti.
  function pilihStrategi() {
    if (mode === 'bukti') {
      const rencana = kotak('Rencanamu: apa yang akan kamu coba lebih dulu?', 3);
      return isiBawah(el('p', {}, 'Tulis rencanamu dulu, singkat saja.'), rencana,
        el('div', { class: 'baris' }, tombol('Mulai mengerjakan', () => {
          if (!rencana.value.trim()) return rencana.focus();
          r.rencana = rencana.value.trim();
          ev('rencana', { teks: r.rencana });
          mulaiKerja();
        })));
    }
    isiBawah(el('p', {}, 'Cara apa yang akan kamu coba lebih dulu?'),
      el('div', { class: 'baris' }, STRATEGI.map(s => tombol(s, () => { r.strategi = s; ev('strategi', { nilai: s }); mulaiKerja(); }, 'kecil'))));
  }

  function mulaiKerja() {
    keLangkah(2);
    bukaAlat();
    pesanBawah(kecil ? 'Sekarang coba jawab sendiri ya.' : 'Sekarang kerjakan sendiri. Bantuan baru terbuka setelah kamu mencoba.');
  }

  // Langkah 2: coba sendiri. Hanya percobaan pertama yang dihitung sebagai "benar sendiri".
  function jawabPilih(i, pilihan) {
    if (r.benar === null) r.benar = i === q.jawab;
    r.coba = (r.coba || 0) + 1;
    ev('jawab', { masukan: q.pilihan[i], benar: i === q.jawab, coba: r.coba });
    if (i === q.jawab) {
      pilihan[i].classList.add('benar');
      pilihan[i].append(ikon('centang'));
      kunciAlat();
      return sesi.tes ? catat() : jelaskan();
    }
    pilihan[i].classList.add('salah');
    pilihan[i].disabled = true;
    usaha = q.pilihan[i];
    if (sesi.tes) { kunciAlat(); return catat(); }
    bantuan('Belum tepat. Tidak apa-apa, coba lagi ya.', true);
  }

  function jawabIsi(masukan) {
    if (masukan.disabled || !masukan.value.trim()) return;
    const tepat = M.cekIsi(masukan.value, q.jawab);
    if (r.benar === null) r.benar = tepat;
    r.coba = (r.coba || 0) + 1;
    ev('jawab', { masukan: masukan.value, benar: tepat, coba: r.coba });
    if (tepat) { kunciAlat(); return sesi.tes ? catat() : jelaskan(); }
    salah++;
    usaha = masukan.value.trim();
    if (sesi.tes) { kunciAlat(); return catat(); }
    masukan.select();
    bantuan('Belum tepat. Periksa lagi langkahmu, lalu coba lagi.', true);
  }

  function buntu(tulisan) {
    ev('buntu', { draf: tulisan.value });
    if (tulisan.value.trim().length < MIN_DRAF) {
      return pesanBawah('Tulis dulu apa yang sudah kamu coba, beberapa kalimat saja. Setelah itu bantuan terbuka.');
    }
    usaha = tulisan.value.trim();
    bantuan('Pilih bantuan, lalu lanjutkan tulisanmu.');
  }

  // Bantuan hanya bisa dipanggil dari jawaban salah atau dari buntu(), jadi selalu setelah ada percobaan.
  function bantuan(pesan, baruSalah) {
    isiBawah(
      baruSalah && lencana('coba', 'Coba lagi'),
      el('p', {}, pesan),
      el('div', { class: 'baris' },
        tingkat < hints.length && tombol('Minta petunjuk', () => { r.hint++; ev('hint', { tingkat: tingkat + 1 }); bantuan(hints[tingkat++]); }, kecil ? '' : 'kecil', 'lampu'),
        !kecil && ADA_AI && tombol('Pertanyaan pancingan (AI)', tanyaAI, 'kecil'),
        mode === 'isi' && salah >= 3 && tombol('Lihat solusi', menyerah, 'kecil')));
    if (kecil) ucap(pesan);
  }

  async function tanyaAI() {
    isiBawah(el('p', {}, 'AI sedang menyiapkan satu pertanyaan…'));
    try {
      const { teks } = await api('/api/pancing', { tahap: TAHAP[skill.tahap], soal: q.q, solusi: q.solusi || 'Jawaban: ' + kunci, usaha }, { id: q.id, skill: q.skill });
      r.hint++; r.ai++;
      bantuan(teks);
    } catch (e) { bantuan(e.message); }
  }

  function menyerah() {
    r.menyerah = true;
    ev('menyerah');
    kunciAlat();
    catat();
  }

  function selesaiBukti(tulisan) {
    if (tulisan.value.trim().length < MIN_DRAF) return pesanBawah('Buktimu masih terlalu pendek. Tulis langkah-langkahmu dulu.');
    r.karya = tulisan.value.trim();
    ev('bukti_selesai', { panjang: r.karya.length });
    kunciAlat();
    keLangkah(3);
    const keluaran = el('p', { class: 'keluaran' });
    const nilai = n => { r.nilai = n; r.benar = n === 'lengkap' && r.hint === 0; catat(); };
    isiBawah(
      el('p', {}, 'Bandingkan buktimu dengan solusi ini, lalu nilai dengan jujur.'),
      el('div', { class: 'solusi' }, q.solusi),
      !sesi.tes && ADA_AI && el('div', { class: 'baris' }, tombol('Minta AI membandingkan (bukan penilaian akhir)', async () => {
        keluaran.textContent = 'AI sedang membaca buktimu…';
        try { keluaran.textContent = (await api('/api/periksa', { soal: q.q, solusi: q.solusi, bukti: r.karya }, { id: q.id, skill: q.skill })).teks; rumus(keluaran); r.ai++; }
        catch (e) { keluaran.textContent = e.message; }
      }, 'kecil senyap')),
      keluaran,
      el('div', { class: 'baris' },
        tombol('Lengkap dan benar', () => nilai('lengkap'), 'kecil'),
        tombol('Ada celah', () => nilai('celah'), 'kecil'),
        tombol('Salah arah', () => nilai('salah-arah'), 'kecil')),
    );
  }

  // Langkah 3: jelaskan cara berpikir.
  function jelaskan() {
    keLangkah(3);
    if (kecil && data.didampingi === false) {
      const ajak = 'Sekarang ceritakan caramu dengan suara, seperti menjelaskan ke teman.';
      isiBawah(lencana('benar', 'Betul'), el('p', {}, ajak),
        el('div', { class: 'baris' }, tombol('Sudah kuceritakan', () => catat(), '', 'centang')));
      return ucap('Betul! ' + ajak);
    }
    if (kecil) {
      const nilai = v => { r.jelas = v; catat(); };
      isiBawah(
        lencana('benar', 'Betul'),
        el('p', {}, 'Sekarang ceritakan caramu ke Ayah atau Bunda.'),
        el('p', { class: 'ortu' }, 'Orang tua: apakah penjelasannya masuk akal?'),
        el('div', { class: 'baris' },
          tombol('Masuk akal', () => nilai(true), 'kecil', 'jempol'),
          tombol('Belum jelas', () => nilai(false), 'kecil', 'pikir'),
          tombol('Lewati', () => nilai(null), 'kecil senyap')));
      return ucap('Betul! Sekarang ceritakan caramu ke Ayah atau Bunda.');
    }
    const cara = kotak('Jelaskan caramu dalam satu atau dua kalimat', 3);
    isiBawah(lencana('benar', 'Betul'), el('p', {}, 'Jelaskan caramu dengan kata-katamu sendiri.'), cara,
      el('div', { class: 'baris' },
        tombol('Simpan', () => { r.jelasTeks = cara.value.trim() || undefined; catat(); }, 'kecil'),
        tombol('Lewati', () => catat(), 'kecil senyap')));
  }

  // Langkah 4: refleksi. Tebakan dibandingkan dengan hasil; kesalahan masuk jurnal.
  function catat() {
    if (r.benar === null) r.benar = false;
    r.ms = Date.now() - r.t; // lama mengerjakan, dari soal tampil sampai tercatat
    ev('catat', { rekam: r });
    data.riwayat.push(r);
    simpan();
    buang(K('draf'));
    sesi.n++;
    if (sesi.tes) return soalBerikut(); // tes: tanpa umpan balik per soal
    keLangkah(4);

    const yakin = r.tebak === 'gampang', cocok = M.cocok(r);
    const pesan = kecil
      ? (yakin && r.benar ? 'Kamu tebak gampang, dan memang gampang buatmu.'
        : yakin ? 'Kamu tebak gampang, ternyata perlu usaha lebih. Tidak apa-apa, sekarang kamu tahu.'
        : r.benar ? 'Kamu tebak susah, ternyata kamu langsung bisa! Kamu lebih hebat dari tebakanmu.'
        : 'Kamu tebak susah, dan memang butuh usaha. Kamu tidak menyerah.')
      : (yakin && r.benar ? 'Kamu yakin bisa, dan memang bisa sendiri. Perkiraanmu tepat.'
        : yakin ? 'Kamu yakin bisa, tetapi ternyata belum bisa sendiri. Perhatikan: pada soal seperti apa perkiraanmu meleset?'
        : r.benar ? 'Kamu belum yakin, tetapi ternyata bisa sendiri. Kemampuanmu lebih tinggi dari perkiraanmu.'
        : 'Kamu belum yakin, dan memang butuh usaha. Perkiraanmu tepat.');

    const jurnal = !kecil && !r.benar;
    const catatan = jurnal && el('input', { type: 'text', 'aria-label': 'Catatan untuk dirimu', placeholder: 'Catatan untuk dirimu (boleh kosong)' });
    const jenis = jurnal && JENIS_SALAH.map(j => el('button', {
      type: 'button', class: 'kecil', 'aria-pressed': 'false',
      onclick: e => {
        r.salahJenis = j;
        jenis.forEach(b => {
          b.classList.toggle('dipilih', b === e.currentTarget);
          b.setAttribute('aria-pressed', String(b === e.currentTarget));
        });
      },
    }, j));
    isiBawah(
      cocok && lencana('benar', kecil ? 'Tebakanmu cocok' : 'Perkiraan tepat'),
      el('p', {}, pesan),
      !kecil && mode !== 'bukti' && q.solusi && el('div', { class: 'solusi' }, 'Solusi: ' + q.solusi),
      jurnal && el('p', { class: 'ortu' }, 'Jurnal: apa yang terjadi pada soal ini?'),
      jurnal && el('div', { class: 'baris' }, jenis),
      catatan,
      el('div', { class: 'baris' }, el('button', {
        type: 'button', class: 'utama',
        onclick: () => {
          if (jurnal) { r.catatan = catatan.value.trim() || undefined; simpan(); }
          ev('refleksi', { cocok, salahJenis: r.salahJenis, catatan: r.catatan });
          soalBerikut();
        },
      }, 'Lanjut', ikon('panah'))),
    );
    if (kecil) ucap((cocok ? 'Tebakanmu cocok! ' : '') + pesan);
  }
}

// ---------- Akhir sesi: rangkuman hasil dan kalibrasi ----------

function selesai() {
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  if (sesi) log('sesi_selesai', { n: sesi.n, per: sesi.per, tes: sesi.tes, dini: sesi.n < sesi.per, menit: Math.round((Date.now() - sesi.t) / 6000) / 10 });
  if (!sesi || !sesi.n) return beranda();
  const kecil = tahapKini() === 1;
  tema(tahapKini());
  const hasil = data.riwayat.filter(r => r.t >= sesi.t && !r.sim);
  const sendiri = hasil.filter(r => r.benar).length;
  const menebak = hasil.filter(r => r.tebak);
  const tutup = ajak => {
    data.sesi.push({ t: sesi.t, n: sesi.n, tes: sesi.tes, ajak });
    log('sesi_tutup', { ajak });
    simpan();
    beranda();
  };
  layar(
    el('section', { class: 'kartu sambut' },
      maskot(),
      el('h1', {}, kecil ? 'Hebat! Kamu sudah berusaha' : sesi.tes ? 'Tes selesai' : 'Sesi selesai'),
      bintang(hasil.length, sendiri),
      el('p', {}, hasil.length + ' soal dikerjakan, ' + sendiri + ' benar sendiri.'),
      el('p', {}, (kecil ? 'Tebakanmu cocok ' : 'Perkiraanmu tepat ') + menebak.filter(M.cocok).length + ' dari ' + menebak.length + ' kali.')),
    kecil && data.didampingi === false
      ? el('div', { class: 'baris' }, tombol('Selesai', () => tutup(null), 'utama'))
      : el('section', { class: 'bawah' },
        el('p', { class: 'ortu' }, kecil ? 'Orang tua: siapa yang mengajak main hari ini?' : 'Siapa yang memulai sesi ini?'),
        el('div', { class: 'baris' },
          tombol(kecil ? 'Anak sendiri' : 'Aku sendiri', () => tutup('anak'), 'kecil'),
          tombol(kecil ? 'Orang tua' : 'Diingatkan orang lain', () => tutup('ortu'), 'kecil'))),
  );
}

// ---------- Simulasi lomba (tahap Olimpiade) ----------

function simulasi() {
  tema(4);
  let sim = baca(K('sim'));
  if (!sim) {
    const pilihan = M.pilihSimulasi(bank(), data.riwayat, skills());
    if (pilihan.length < 3) return beranda();
    sim = { ids: pilihan.map(q => q.id), jawaban: ['', '', ''], prediksi: null, mulai: null, kumpul: false };
  }
  const soal = sim.ids.map(id => bank().find(q => q.id === id)).filter(Boolean);
  if (soal.length < 3) { buang(K('sim')); return beranda(); }
  const simpanSim = () => tulis(K('sim'), sim);

  if (sim.prediksi === null) {
    return layar(
      el('header', { class: 'kepala' }, el('span', { class: 'merek' }, 'Simulasi lomba'), tombol('Kembali', beranda, 'kecil senyap', 'kembali')),
      el('section', { class: 'kartu kolom' },
        el('h1', {}, 'Simulasi lomba'),
        el('p', {}, 'Tiga soal bukti, 4 jam 30 menit, tanpa bantuan apa pun. Tulisanmu tersimpan otomatis di perangkat ini.')),
      el('section', { class: 'bawah' },
        el('p', {}, 'Sebelum melihat soal: menurutmu berapa soal yang bisa kamu selesaikan dengan lengkap?'),
        el('div', { class: 'baris' }, [0, 1, 2, 3].map(n => tombol(String(n), () => {
          sim.prediksi = n; sim.mulai = Date.now(); simpanSim(); log('sim_mulai', { ids: sim.ids, prediksi: n }); simulasi();
        })))),
    );
  }

  if (!sim.kumpul) {
    const sisa = el('strong', { 'aria-label': 'Sisa waktu' });
    const kumpul = habis => {
      sim.kumpul = true; sim.selesai = Date.now(); simpanSim();
      log('sim_kumpul', { habis: habis === true, menit: Math.round((sim.selesai - sim.mulai) / 60000), panjang: sim.jawaban.map(j => j.length) });
      simulasi();
    };
    const detak = () => {
      const ms = sim.mulai + WAKTU_SIM - Date.now();
      if (ms <= 0) return kumpul(true);
      const d = Math.floor(ms / 1000);
      sisa.textContent = 'Sisa waktu ' + Math.floor(d / 3600) + ':' + String(Math.floor(d / 60) % 60).padStart(2, '0') + ':' + String(d % 60).padStart(2, '0');
    };
    layar(
      el('header', { class: 'kepala lekat' }, sisa,
        tombol('Kumpulkan', () => { if (confirm('Kumpulkan sekarang? Jawaban tidak bisa diubah lagi.')) kumpul(); }, 'kecil')),
      soal.map((q, i) => {
        const tulisan = kotak('Jawaban soal ' + (i + 1), 10);
        tulisan.value = sim.jawaban[i];
        tulisan.addEventListener('input', () => { sim.jawaban[i] = tulisan.value; simpanSim(); });
        return el('section', { class: 'kartu kolom' }, el('p', { class: 'soal panjang' }, 'Soal ' + (i + 1) + '. ' + q.q), tulisan, pratinjau(tulisan));
      }),
    );
    detak();
    jam = setInterval(detak, 1000);
    return;
  }

  // Setelah dikumpulkan: nilai sendiri terhadap solusi, lalu analisis pascalomba.
  const skor = soal.map(() => el('select', { 'aria-label': 'Nilai 0 sampai 7' }, [0, 1, 2, 3, 4, 5, 6, 7].map(n => el('option', { value: n }, String(n)))));
  const tanya = ['Soal mana yang paling banyak memakan waktu, dan mengapa?', 'Di mana kamu buntu, dan apa yang kamu lakukan saat buntu?', 'Apa yang akan kamu lakukan berbeda pada lomba berikutnya?'];
  const jawab = tanya.map(t => kotak(t, 3));
  layar(
    el('h1', {}, 'Periksa hasil simulasi'),
    el('p', { class: 'ortu' }, 'Nilai tiap soal 0 sampai 7 seperti di IMO: 7 hanya untuk bukti yang lengkap. Nilai sendiri adalah perkiraan; minta pelatih memeriksa bila ada.'),
    soal.map((q, i) => el('section', { class: 'kartu kolom' },
      el('p', {}, 'Soal ' + (i + 1) + '. ' + q.q),
      el('details', {}, el('summary', {}, 'Jawabanmu'), el('div', { class: 'solusi' }, sim.jawaban[i] || '(kosong)')),
      el('div', { class: 'solusi' }, 'Solusi: ' + q.solusi),
      el('label', {}, 'Nilaimu: ', skor[i]))),
    el('h1', {}, 'Analisis pascalomba'),
    jawab,
    el('div', { class: 'baris' }, tombol('Simpan hasil', () => {
      const nilai = skor.map(s => Number(s.value)), lengkap = nilai.filter(n => n === 7).length;
      soal.forEach((q, i) => data.riwayat.push({
        id: q.id, skill: q.skill, t: sim.selesai + i, tebak: null, benar: nilai[i] === 7, hint: 0, ai: 0,
        tes: true, sim: true, skor: nilai[i], karya: sim.jawaban[i],
      }));
      data.sesi.push({
        t: sim.mulai, n: 3, tes: true, sim: true, prediksi: sim.prediksi, lengkap, nilai,
        menit: Math.round((sim.selesai - sim.mulai) / 60000), analisis: jawab.map(j => j.value.trim()),
      });
      log('sim_hasil', { ids: sim.ids, prediksi: sim.prediksi, lengkap, nilai, jawaban: sim.jawaban, analisis: jawab.map(j => j.value.trim()) });
      simpan();
      buang(K('sim'));
      layar(
        el('section', { class: 'kartu sambut' },
          el('h1', {}, 'Hasil tersimpan'),
          el('p', {},
            'Kamu memperkirakan ' + sim.prediksi + ' soal lengkap, dan menilai ' + lengkap + ' soal lengkap. Jumlah nilai ' + nilai.reduce((a, b) => a + b, 0) + ' dari 21. ' +
            (sim.prediksi === lengkap ? 'Perkiraanmu tepat.' : sim.prediksi > lengkap ? 'Perkiraanmu terlalu tinggi kali ini.' : 'Kamu lebih mampu dari perkiraanmu.')),
          tombol('Kembali', beranda, 'utama')),
      );
    }, 'utama')),
  );
}

// ---------- Layar orang tua / pelatih: Ringkasan, Jurnal, Bank soal, Data ----------

const TAB = { ringkasan: 'Ringkasan', jurnal: 'Jurnal', bank: 'Bank soal', data: 'Data', panduan: 'Panduan' };

function orangTua(tab = 'ringkasan') {
  tema(4);
  log('layar', { nama: 'ortu-' + tab });
  const daftar = skills();
  const ring = M.ringkas(data.riwayat, daftar);
  const seminggu = data.sesi.filter(s => s.t > Date.now() - 7 * 864e5);
  const persen = (a, b) => (b ? Math.round((100 * a) / b) + '%' : '-');
  const sel = (...isi) => isi.map(x => el('td', {}, String(x)));
  const tanggal = t => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  const panel = { ringkasan: panelRingkasan, jurnal: panelJurnal, bank: panelBank, data: panelData, panduan: panelPanduan }[tab];

  layar(
    el('header', { class: 'kepala' },
      el('h1', {}, 'Orang tua / pelatih'),
      tombol('Kembali', beranda, 'kecil senyap', 'kembali')),
    el('div', { class: 'tab', role: 'tablist' }, Object.entries(TAB).map(([id, nama]) =>
      el('button', { type: 'button', role: 'tab', 'aria-selected': String(id === tab), onclick: () => orangTua(id) }, nama))),
    el('div', { class: 'kolom', role: 'tabpanel', 'aria-label': TAB[tab] }, panel()),
  );

  function panelRingkasan() {
    const keluaran = el('p', { class: 'keluaran', 'aria-live': 'polite' });
    async function ringkasanAI() {
      keluaran.textContent = 'Sedang menulis ringkasan…';
      try {
        // hanya angka latihan yang dikirim, tanpa identitas anak
        keluaran.textContent = (await api('/api/ringkasan', { tahap: TAHAP[tahapKini()], ringkasan: ring.filter(x => x.terbuka), sesiTujuhHari: seminggu.map(({ analisis, ...s }) => s) })).teks;
      } catch (e) { keluaran.textContent = e.message; }
    }
    const tes = data.sesi.filter(s => s.tes && !s.sim).slice(-12).reverse();
    return [
      el('p', {},
        '7 hari terakhir: ' + seminggu.length + ' sesi, ' + seminggu.reduce((j, s) => j + s.n, 0) + ' soal. ' +
        'Anak yang memulai sendiri: ' + seminggu.filter(s => s.ajak === 'anak').length + ' dari ' + seminggu.filter(s => s.ajak).length + ' sesi latihan.'),
      el('div', { class: 'geser' }, el('table', {},
        el('tr', {}, ['Tahap', 'Keterampilan', 'Status', 'Latihan: benar sendiri', 'Rata-rata bantuan', 'Perkiraan cocok', 'Tes tanpa bantuan']
          .map(h => el('th', { scope: 'col' }, h))),
        ring.map(x => el('tr', {}, sel(
          TAHAP[x.tahap], x.nama,
          x.kuasai ? 'Dikuasai' : x.terbuka ? 'Sedang dilatih' : 'Terkunci',
          x.benar + ' dari ' + x.latihan,
          x.latihan ? x.rataHint.toFixed(1) : '-',
          persen(x.cocok, x.tebakan),
          x.tes ? x.tesBenar + ' dari ' + x.tes : 'belum ada',
        ))))),
      el('p', { class: 'ortu' }, 'Kemajuan yang sebenarnya terlihat di kolom tes tanpa bantuan. Jalankan tes setiap 4 sampai 6 minggu.'),
      el('div', { class: 'baris' },
        tombol('Mulai tes tanpa bantuan', () => mulai(true), 'kecil'),
        ADA_AI && tombol('Ringkasan mingguan (AI)', ringkasanAI, 'kecil')),
      keluaran,
      // Tes tanpa bantuan dari waktu ke waktu: satu-satunya ukuran kemajuan yang tidak tertolong petunjuk.
      el('h2', {}, 'Riwayat tes tanpa bantuan'),
      tes.length
        ? el('div', { class: 'geser' }, el('table', {},
          el('tr', {}, ['Tanggal', 'Soal', 'Benar sendiri'].map(h => el('th', { scope: 'col' }, h))),
          tes.map(s => {
            const hasil = data.riwayat.filter(r => r.tes && !r.sim && r.t >= s.t).slice(0, s.n);
            return el('tr', {}, sel(tanggal(s.t), s.n, hasil.filter(r => r.benar).length + ' (' + persen(hasil.filter(r => r.benar).length, hasil.length) + ')'));
          })))
        : el('p', { class: 'kosong' }, 'Belum ada tes. Hasil tes akan berjajar di sini supaya kemajuan dari waktu ke waktu terlihat.'),
    ];
  }

  // Jurnal: kesalahan, bukti, dan simulasi terbaru, untuk ditinjau bersama anak atau pelatih.
  function panelJurnal() {
    const simulasiLalu = data.sesi.filter(s => s.sim).slice(-5).reverse().map(s => el('details', { class: 'usul' },
      el('summary', {}, tanggal(s.t) + ' · simulasi lomba · nilai ' + s.nilai.join(', ') + ' · perkiraan ' + s.prediksi + ', lengkap ' + s.lengkap + ' · ' + s.menit + ' menit'),
      s.analisis.filter(Boolean).map(a => el('p', {}, a))));
    const entri = data.riwayat.filter(r => r.salahJenis || r.catatan || r.karya).slice(-15).reverse().map(r => {
      const q = bank().find(x => x.id === r.id);
      return el('details', { class: 'usul' },
        el('summary', {}, tanggal(r.t) + ' · ' + (q ? q.q.slice(0, 70) : r.id) + ' · ' +
          (r.sim ? 'simulasi, nilai ' + r.skor : r.nilai ? 'bukti: ' + r.nilai : r.salahJenis || 'catatan')),
        r.rencana && el('p', {}, 'Rencana: ' + r.rencana),
        r.karya && el('div', { class: 'solusi' }, r.karya),
        r.salahJenis && el('p', {}, 'Jenis kesalahan: ' + r.salahJenis),
        r.catatan && el('p', {}, 'Catatan: ' + r.catatan));
    });
    return simulasiLalu.length || entri.length ? [...simulasiLalu, ...entri]
      : el('p', { class: 'kosong' }, 'Belum ada catatan. Kesalahan yang dicatat anak, tulisan bukti, dan hasil simulasi lomba akan muncul di sini.');
  }

  function panelBank() {
    const wadahUsul = el('div', { class: 'kolom' });
    const bisaUsul = daftar.filter(s => s.jenis !== 'bukti');
    const pilihSkill = el('select', { 'aria-label': 'Keterampilan untuk soal baru' }, bisaUsul.map(s => el('option', { value: s.id }, s.nama)));

    async function usulAI() {
      const skill = SKILLS.find(s => s.id === pilihSkill.value);
      wadahUsul.replaceChildren(el('p', { class: 'keluaran' }, 'Sedang menyusun usulan soal…'));
      try {
        const contoh = SOAL.filter(q => q.skill === skill.id).slice(0, 3).map(({ id, skill: _, ...q }) => q);
        const mode = contoh[0].mode || 'pilih';
        const { soal } = await api('/api/usul', { tahap: TAHAP[skill.tahap], keterampilan: skill.nama, mode, contoh });
        // keluaran AI tidak dipercaya: ambil hanya kolom yang dikenal, lalu validasi
        const usulan = (Array.isArray(soal) ? soal : [])
          .map(u => (mode === 'isi'
            ? { skill: skill.id, mode, q: u?.q, jawab: u?.jawab, solusi: u?.solusi }
            : { skill: skill.id, q: u?.q, gambar: u?.gambar ?? '', pilihan: u?.pilihan, jawab: u?.jawab }))
          .filter(u => M.validSoal(u, SKILLS));
        if (!usulan.length) throw new Error('Tidak ada usulan yang lolos pemeriksaan. Coba lagi.');
        wadahUsul.replaceChildren(...usulan.map((u, i) => {
          const kartu = el('div', { class: 'usul kolom' },
            el('p', {}, u.q + ' ' + (u.gambar || '')),
            el('p', {}, mode === 'isi' ? 'Kunci: ' + u.jawab + (u.solusi ? ' · ' + u.solusi : '') : u.pilihan.map((p, k) => (k === u.jawab ? '✔ ' : '') + p).join('   |   ')),
            el('div', { class: 'baris' },
              tombol('Setujui', () => { data.tambahan.push({ ...u, id: 'tambahan-' + Date.now() + '-' + i }); simpan(); log('usul', { setuju: true, soal: u }); kartu.remove(); }, 'kecil', 'centang'),
              tombol('Tolak', () => { log('usul', { setuju: false, soal: u }); kartu.remove(); }, 'kecil senyap')));
          return kartu;
        }));
        rumus(wadahUsul);
      } catch (e) { wadahUsul.replaceChildren(el('p', { class: 'keluaran' }, e.message)); }
    }

    // Soal bukti tidak diusulkan AI: ditambahkan pelatih atau diambil dari arsip lomba, lengkap dengan solusinya.
    const skillBukti = daftar.filter(s => s.jenis === 'bukti');
    const pilihBukti = el('select', { 'aria-label': 'Bidang soal bukti' }, skillBukti.map(s => el('option', { value: s.id }, s.nama)));
    const soalBaru = kotak('Teks soal bukti', 3), solusiBaru = kotak('Solusi lengkap yang sudah diperiksa', 5);
    const pesanBukti = el('p', { class: 'keluaran', 'aria-live': 'polite' });
    function tambahBukti() {
      const u = { skill: pilihBukti.value, mode: 'bukti', q: soalBaru.value.trim(), solusi: solusiBaru.value.trim() };
      if (!M.validSoal(u, SKILLS)) { pesanBukti.textContent = 'Isi teks soal dan solusinya dulu.'; return; }
      data.tambahan.push({ ...u, id: 'tambahan-' + Date.now() });
      simpan();
      log('soal_tambah', { soal: u });
      soalBaru.value = solusiBaru.value = '';
      [soalBaru, solusiBaru].forEach(t => t.dispatchEvent(new Event('input'))); // kosongkan pratinjau
      pesanBukti.textContent = 'Soal ditambahkan. Jumlah soal tambahan: ' + data.tambahan.length + '.';
    }

    return [
      el('p', {}, 'Bank soal: ' + SOAL.length + ' soal bawaan dan ' + data.tambahan.length + ' soal tambahan.'),
      bisaUsul.length && ADA_AI ? el('section', { class: 'kartu kolom' },
        el('h2', {}, 'Usulan soal dari AI'),
        el('p', { class: 'ortu' }, 'AI mengusulkan lima soal sejenis. Tidak ada yang masuk bank sebelum Anda setujui satu per satu.'),
        el('div', { class: 'baris' }, pilihSkill, tombol('Usulkan soal baru (AI)', usulAI, 'kecil')),
        wadahUsul) : null,
      skillBukti.length ? el('section', { class: 'kartu kolom' },
        el('h2', {}, 'Tambah soal bukti'),
        el('p', { class: 'ortu' }, 'Untuk soal dari pelatih atau arsip lomba. Soal bukti tidak dibuat AI karena solusinya harus sudah diperiksa manusia. ',
          'Rumus ditulis dalam LaTeX di antara tanda dolar, misalnya ', el('code', {}, '$\\frac{a}{b} \\ge 2$'), '; pratinjaunya muncul di bawah kolom.'),
        pilihBukti, soalBaru, pratinjau(soalBaru), solusiBaru, pratinjau(solusiBaru),
        el('div', { class: 'baris' }, tombol('Tambahkan soal', tambahBukti, 'kecil')), pesanBukti) : null,
    ];
  }

  function panelData() {
    function ekspor() {
      data.cadangan = Date.now();
      simpan();
      log('ekspor', { riwayat: data.riwayat.length });
      const url = URL.createObjectURL(new Blob([JSON.stringify({ versi: 2, diekspor: new Date().toISOString(), ...data }, null, 2)], { type: 'application/json' }));
      el('a', { href: url, download: 'pendamping-matematika-' + new Date().toISOString().slice(0, 10) + '.json' }).click();
      URL.revokeObjectURL(url);
    }
    function hapus() {
      if (!confirm('Hapus semua catatan belajar dan soal tambahan profil "' + profilAktif().nama + '"? Ekspor dulu jika masih diperlukan.')) return;
      log('hapus_lokal', { riwayat: data.riwayat.length });
      data = { ...kosong(), kenal: true, awal: data.awal, didampingi: data.didampingi };
      simpan();
      buang(K('draf'));
      buang(K('sim'));
      orangTua('data');
    }
    const pesanImpor = el('p', { class: 'keluaran', 'aria-live': 'polite' });
    const pilihBerkas = el('input', {
      type: 'file', accept: 'application/json,.json', hidden: '', 'aria-label': 'Berkas cadangan',
      onchange: async e => {
        const berkas = e.target.files[0];
        if (!berkas) return;
        let baru = null;
        try { baru = M.bacaCadangan(JSON.parse(await berkas.text()), SKILLS); } catch { /* bukan JSON */ }
        e.target.value = '';
        if (!baru) { pesanImpor.textContent = 'Berkas ini bukan cadangan Pendamping Matematika yang bisa dibaca.'; return; }
        if (!confirm('Ganti catatan profil "' + profilAktif().nama + '" dengan isi berkas? Berkas berisi ' + baru.riwayat.length + ' catatan soal dan ' + baru.sesi.length +
          ' sesi. Catatan yang sekarang (' + data.riwayat.length + ' catatan soal) akan tertimpa.')) return;
        data = { ...kosong(), ...baru, cadangan: Date.now() };
        simpan();
        log('impor', { riwayat: baru.riwayat.length, sesi: baru.sesi.length }); // catatan impor tidak punya log rinci: tandai untuk analisis
        orangTua('data');
      },
    });
    async function berhenti() {
      if (!confirm('Berhenti ikut penelitian? Data yang sudah terkirim dari profil "' + profilAktif().nama + '" akan dihapus dari server. Catatan belajar di perangkat ini tetap ada.')) return;
      antre = antre.filter(e => e.pid !== riset.pid);
      tulis(KUNCI_ANTRE, antre);
      riset = { ...riset, setuju: false, hapusTunda: true, t: Date.now() };
      tulis(K('riset'), riset);
      await hapusRiset();
      orangTua('data');
    }
    return [
      ADA_AI && el('section', { class: 'kartu kolom' },
        el('h2', {}, 'Penelitian'),
        el('p', { class: 'ortu' }, riset.setuju
          ? 'Profil ini ikut penelitian: catatan latihan dikirim tanpa nama ke server penelitian. Kode peserta: ' + riset.pid.slice(0, 8) + '.'
          : 'Profil ini tidak ikut penelitian. Tidak ada catatan latihan yang dikirim.' +
            (riset.hapusTunda ? ' Data yang dulu terkirim belum bisa dihapus karena server tidak terjangkau; akan dicoba lagi saat app dibuka.' : '')),
        el('div', { class: 'baris' }, riset.setuju
          ? tombol('Berhenti dan hapus data terkirim', berhenti, 'kecil bahaya')
          : tombol('Baca penjelasan dan ikut', persetujuan, 'kecil'))),
      el('section', { class: 'kartu kolom' },
        el('h2', {}, 'Cadangan'),
        el('p', { class: 'ortu' }, 'Catatan belajar tersimpan di peramban perangkat ini: ' + data.riwayat.length + ' catatan soal dan ' + data.sesi.length + ' sesi. Ekspor secara berkala supaya tidak hilang.'),
        el('div', { class: 'baris' }, tombol('Ekspor data', ekspor, 'kecil', 'unduh'), tombol('Impor dari berkas', () => pilihBerkas.click(), 'kecil')),
        el('p', { class: 'ortu' }, 'Impor dipakai untuk memulihkan catatan, atau memindahkannya ke perangkat lain. Impor menimpa catatan profil yang sedang aktif.'),
        pilihBerkas, pesanImpor),
      el('section', { class: 'kartu kolom' },
        el('h2', {}, 'Hapus data'),
        el('p', { class: 'ortu' }, 'Menghapus semua catatan belajar dan soal tambahan profil "' + profilAktif().nama + '" dari perangkat ini. Tidak bisa dibatalkan.'),
        el('div', { class: 'baris' }, tombol('Hapus semua data', hapus, 'kecil bahaya'))),
    ];
  }

  function panelPanduan() {
    const bagian = (judul, ...isi) => el('section', { class: 'kartu kolom' }, el('h2', {}, judul), isi.map(t => el('p', {}, t)));
    return [
      bagian('Cara kerja',
        'Setiap soal melewati empat langkah: anak menebak dulu seberapa sulit soalnya, mencoba sendiri, menjelaskan caranya, lalu melihat apakah tebakannya cocok dengan hasil.',
        'Bantuan sengaja terkunci sampai anak mencoba. Petunjuknya bertingkat dan tidak ada yang berisi jawaban.',
        'Keterampilan baru terbuka setelah keterampilan dasarnya dikuasai, yaitu 4 dari 5 percobaan terakhir benar tanpa bantuan.'),
      bagian('Peran orang tua dan pelatih',
        'Untuk anak 5 sampai 7 tahun, duduklah di sampingnya dan dengarkan ia menceritakan caranya. Sesi cukup 10 sampai 15 menit, dan anak boleh berhenti kapan saja.',
        'Lihat tab Ringkasan seminggu sekali. Kemajuan yang sebenarnya ada di tes tanpa bantuan, bukan di skor latihan.',
        'Untuk soal bukti, nilai yang tercatat adalah nilai anak sendiri. Tulisan buktinya tersimpan di tab Jurnal supaya bisa Anda periksa.'),
      bagian('Data dan privasi',
        riset.setuju
          ? 'Tidak ada akun. Catatan tersimpan di peramban perangkat ini, dan karena Anda setuju ikut penelitian, salinannya dikirim tanpa nama ke server penelitian. Anda bisa berhenti dan menghapusnya di tab Data.'
          : 'Tidak ada akun dan tidak ada catatan belajar yang dikirim ke mana pun. Semua catatan tersimpan di peramban perangkat ini.',
        ADA_AI && 'Saat tombol AI ditekan, soal dan jawaban atau tulisan anak dikirim ke layanan AI untuk dijawab. Nama profil tidak ikut dikirim.',
        'Karena itu catatan bisa hilang jika data peramban dihapus, dan tidak otomatis muncul di perangkat lain. Ekspor berkas cadangan secara berkala dari tab Data, lalu impor di perangkat lain bila perlu.',
        'Di iPad dan iPhone, pasang app ke layar utama (tombol Bagikan, lalu "Tambah ke Layar Utama") supaya catatan tidak dihapus otomatis oleh peramban setelah lama tidak dibuka.'),
      bagian('Batas app ini',
        'Soal dan solusi belum seluruhnya ditinjau oleh guru. Jika menemukan soal yang keliru, catat nomornya dan laporkan ke pengelola.',
        'Soal tahap Olimpiade baru tingkat awal. Untuk persiapan lomba sungguhan, tambahkan soal dari pelatih atau arsip lomba lewat tab Bank soal.'),
    ];
  }
}

// ---------- Profil ----------

function layarProfil() {
  tema(4);
  const nama = el('input', { type: 'text', maxlength: '20', 'aria-label': 'Nama profil baru', placeholder: 'Nama profil baru' });
  const pesan = el('p', { class: 'keluaran', 'aria-live': 'polite' });
  const simpanProfil = () => tulis(KUNCI_PROFIL, profil);
  const pakai = id => { profil.aktif = id; simpanProfil(); data = muat(); riset = muatRiset(); mulaiApp(); };
  function tambah() {
    const n = nama.value.trim();
    if (!n) { pesan.textContent = 'Isi nama profil dulu.'; return; }
    if (profil.daftar.length >= 8) { pesan.textContent = 'Paling banyak 8 profil per perangkat.'; return; }
    const id = 'p' + Date.now().toString(36);
    profil.daftar.push({ id, nama: n });
    pakai(id);
  }
  function gantiNama(p) {
    const n = prompt('Nama profil', p.nama);
    if (!n || !n.trim()) return;
    p.nama = n.trim().slice(0, 20);
    simpanProfil();
    layarProfil();
  }
  function hapus(p) {
    if (!confirm('Hapus profil "' + p.nama + '" beserta semua catatannya dari perangkat ini? Tidak bisa dibatalkan.')) return;
    ['v1', 'draf', 'sim', 'riset'].forEach(j => buang('pendamping-' + j + akhiran(p.id)));
    profil.daftar = profil.daftar.filter(x => x.id !== p.id);
    simpanProfil();
    layarProfil();
  }
  layar(
    el('header', { class: 'kepala' }, el('h1', {}, 'Profil'), tombol('Kembali', beranda, 'kecil senyap', 'kembali')),
    el('p', { class: 'ortu' }, 'Setiap profil punya catatan belajar sendiri. Nama profil hanya tersimpan di perangkat ini.'),
    profil.daftar.map(p => {
      const aktif = p.id === profil.aktif;
      return el('section', { class: 'kartu baris antara' },
        el('strong', {}, p.nama + (aktif ? ' (sedang dipakai)' : '')),
        el('div', { class: 'baris' },
          !aktif && tombol('Pakai', () => pakai(p.id), 'kecil'),
          tombol('Ganti nama', () => gantiNama(p), 'kecil senyap'),
          !aktif && tombol('Hapus', () => hapus(p), 'kecil bahaya')));
    }),
    el('section', { class: 'kartu kolom' },
      el('h2', {}, 'Tambah profil'),
      el('div', { class: 'baris' }, nama, tombol('Tambah', tambah, 'kecil')),
      pesan),
  );
}

// ---------- Pengantar untuk pengguna baru ----------

function kenalan() {
  tema(1);
  let tahap = null, damping = null;
  const lanjut = tombol('Mulai', () => { data.awal = tahap; data.didampingi = damping; data.kenal = true; simpan(); log('kenalan', { awal: tahap, didampingi: damping }); beranda(); }, 'utama', 'play');
  lanjut.disabled = true;
  const grup = (opsi, pilih) => {
    const tb = opsi.map(([nilai, label, keterangan]) => el('button', {
      type: 'button', class: 'kecil', 'aria-pressed': 'false',
      onclick: e => {
        pilih(nilai);
        tb.forEach(b => { const ya = b === e.currentTarget; b.classList.toggle('dipilih', ya); b.setAttribute('aria-pressed', String(ya)); });
        lanjut.disabled = tahap === null || damping === null;
      },
    }, label, keterangan && el('small', {}, keterangan)));
    return el('section', { class: 'segmen' }, tb);
  };
  layar(
    el('section', { class: 'kartu sambut' },
      maskot(),
      el('h1', {}, 'Selamat datang'),
      el('p', {}, 'Pendamping Matematika melatih anak berpikir sendiri: menebak dulu, mencoba, menjelaskan, lalu melihat apakah tebakannya cocok.')),
    el('section', { class: 'kartu kolom' },
      el('h2', {}, 'Untuk orang tua'),
      el('ul', { class: 'daftar' },
        el('li', {}, 'Bantuan sengaja terkunci sampai anak mencoba. Biarkan anak berpikir dulu.'),
        el('li', {}, 'Sesi pendek, 10 sampai 15 menit. Anak boleh berhenti kapan saja.'),
        el('li', {}, riset.setuju
          ? 'Tidak ada akun. Catatan tersimpan di perangkat ini, dan salinannya dikirim tanpa nama untuk penelitian sesuai persetujuan Anda.'
          : 'Semua catatan tersimpan di perangkat ini saja. Tidak ada akun dan tidak ada catatan yang dikirim.'))),
    el('h2', {}, 'Pilih tahap'),
    grup(Object.entries(TAHAP).map(([n, nama]) => [Number(n), n + '. ' + nama, USIA[n] + ' tahun']), v => { tahap = v; }),
    el('h2', {}, 'Apakah ada orang dewasa yang mendampingi?'),
    grup([[true, 'Ya, didampingi'], [false, 'Belajar sendiri']], v => { damping = v; }),
    el('div', { class: 'baris' }, lanjut),
    el('p', { class: 'ortu tengah' }, 'Keduanya bisa diubah nanti: tahap di beranda, pendampingan lewat profil baru.'),
  );
}

// ---------- Persetujuan ikut penelitian ----------
// Tampil sekali per profil di versi berserver, sebelum apa pun dicatat. Menolak tidak mengurangi fitur.
function persetujuan() {
  tema(4);
  const usia = el('input', { type: 'text', maxlength: '2', inputmode: 'numeric', autocomplete: 'off', 'aria-label': 'Usia anak dalam tahun (boleh kosong)', placeholder: 'Usia anak, tahun (boleh kosong)' });
  const putus = setuju => {
    riset = { pid: riset.pid || hex(16), setuju, t: Date.now(), versi: VERSI_SETUJU };
    tulis(K('riset'), riset);
    const u = Number(usia.value);
    log('setuju', { versi: VERSI_SETUJU, usia: u >= 3 && u <= 99 ? u : undefined });
    mulaiApp();
  };
  layar(
    el('section', { class: 'kartu kolom' },
      el('h1', {}, 'Ikut penelitian?'),
      el('p', {}, 'Bagian ini untuk orang tua, wali, atau pengguna dewasa. App ini dipakai dalam penelitian tentang cara anak belajar matematika dan menilai pemahamannya sendiri. App bisa dipakai dengan atau tanpa ikut penelitian; isinya sama persis.'),
      el('h2', {}, 'Jika Anda setuju, yang dikirim ke server penelitian'),
      el('ul', { class: 'daftar' },
        el('li', {}, 'Soal yang dikerjakan, jawaban, perkiraan sebelum mengerjakan, petunjuk yang diminta, dan waktu tiap langkah.'),
        el('li', {}, 'Tulisan yang diketik di app: rencana, penjelasan, bukti, catatan jurnal, serta jawaban dari AI.'),
        el('li', {}, 'Jenis perangkat dan peramban, serta usia anak jika Anda mengisinya di bawah.')),
      el('h2', {}, 'Yang tidak dikirim'),
      el('p', {}, 'Nama, nama profil, email, dan lokasi. Peserta hanya dikenali lewat kode acak. Mohon jangan menulis nama atau data pribadi di kolom jawaban.'),
      el('p', {}, 'Ikut serta bersifat sukarela. Anda bisa berhenti kapan saja lewat layar Orang tua / pelatih, tab Data; data yang sudah terkirim akan dihapus.'),
      el('p', {}, 'Untuk anak di bawah 18 tahun, persetujuan ini diberikan oleh orang tua atau wali.'),
      KONTAK_RISET && el('p', { class: 'ortu' }, 'Pertanyaan tentang penelitian: ' + KONTAK_RISET),
      usia,
      el('div', { class: 'baris' },
        tombol('Setuju, ikut penelitian', () => putus(true), 'utama', 'centang'),
        tombol('Tidak, pakai tanpa ikut', () => putus(false), 'kecil'))),
  );
}

// Pengguna baru melihat persetujuan lalu pengantar; catatan lama (sebelum ada pengantar) langsung ke beranda.
function mulaiApp() {
  if (ADA_AI && riset.setuju === undefined) return persetujuan();
  if (ADA_AI && riset.hapusTunda && !riset.setuju) hapusRiset();
  log('buka', {
    app: VERSI_APP, ua: navigator.userAgent, bahasa: navigator.language, zona: new Date().getTimezoneOffset(),
    jendela: [innerWidth, innerHeight], terpasang: matchMedia('(display-mode: standalone)').matches,
    awal: data.awal, didampingi: data.didampingi, riwayat: data.riwayat.length, sesi: data.sesi.length,
  });
  kirimLog();
  if (data.kenal || data.riwayat.length) beranda(); else kenalan();
}

// Minta peramban tidak menghapus penyimpanan saat ruang sempit (didukung Chrome dan Firefox).
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
// Versi statis bisa dipasang ke layar utama dan dibuka tanpa internet.
if (!ADA_AI && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

mulaiApp();
