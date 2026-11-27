// Jalankan: node test.js
import assert from 'node:assert/strict';
import './model.js';
import './soal.js';

const { Model: M, Bank: { SKILLS, SOAL, HINTS } } = globalThis;
const skill = id => SKILLS.find(s => s.id === id);

// Bank soal: 282 soal di empat tahap, id unik, kunci jawaban sah, hint lima tingkat.
assert.deepEqual([1, 2, 3, 4].map(t => SOAL.filter(q => skill(q.skill).tahap === t).length), [120, 88, 50, 24]);
assert.equal(new Set(SOAL.map(q => q.id)).size, SOAL.length);
assert.deepEqual([SOAL[0].id, SOAL[147].id, SOAL[148].id], ['hitung-5-1', 'ol-teori-bilangan-4', 'hitung-5-9']); // id tahap 1 tidak boleh bergeser: catatan lama bergantung padanya
for (const q of SOAL.filter(q => q.mode === 'isi')) assert.match(q.jawab, /^\d+$/, 'kunci bukan bilangan bulat: ' + q.id);
for (const q of SOAL.filter(q => skill(q.skill).tahap > 1 && q.mode)) assert.ok(q.solusi, 'tanpa solusi: ' + q.id);

// Rumus: setiap potongan LaTeX di bank soal harus bisa dirender KaTeX, dan tanda dolar harus berpasangan.
const katex = (await import('katex')).default;
let potongan = 0;
for (const q of SOAL) {
  for (const teks of [q.q, q.solusi].filter(Boolean)) {
    assert.equal((teks.match(/\$/g) || []).length % 2, 0, 'tanda dolar tidak berpasangan: ' + q.id);
    for (const [, blok, sebaris] of teks.matchAll(/\$\$([^$]+)\$\$|\$([^$]+)\$/g)) {
      assert.doesNotThrow(() => katex.renderToString(blok ?? sebaris, { throwOnError: true, strict: 'error' }), 'LaTeX rusak di ' + q.id);
      potongan++;
    }
  }
}
assert.ok(potongan > 100, 'soal tahap 4 seharusnya memuat rumus');

// Jawaban ketik.
assert.ok(M.cekIsi(' 42 ', '42'));
assert.ok(M.cekIsi('30.000', '30000'));
assert.ok(M.cekIsi('007', '7'));
assert.ok(!M.cekIsi('7.5', '7'));
assert.ok(!M.cekIsi('41', '42'));
assert.ok(!M.cekIsi('', '42'));

// Mulai dari tahap lebih tinggi: tahap di bawahnya tidak lagi menjadi prasyarat.
const dari3 = M.mulaiDari(SKILLS, 3);
assert.ok(dari3.every(s => s.tahap >= 3));
assert.deepEqual(dari3.find(s => s.id === 'tb-dasar').syarat, []);
assert.deepEqual(dari3.find(s => s.id === 'bukti-pertama').syarat, ['tb-dasar', 'aljabar-dasar']);
assert.equal(M.pilihSoal(SOAL, [], dari3, 0).skill, 'tb-dasar');
assert.equal(M.tahapAktif([], dari3), 3);
assert.equal(M.tahapAktif([], SKILLS), 1);

// Simulasi lomba: tiga soal bukti dari tiga bidang berbeda; belum tersedia sebelum tahap 4 terbuka.
const sim = M.pilihSimulasi(SOAL, [], M.mulaiDari(SKILLS, 4));
assert.equal(sim.length, 3);
assert.equal(new Set(sim.map(q => q.skill)).size, 3);
assert.ok(sim.every(q => q.mode === 'bukti'));
assert.equal(M.pilihSimulasi(SOAL, [], SKILLS).length, 0);

// Soal bukti dan isi dari luar divalidasi sesuai modenya.
assert.ok(M.validSoal({ skill: 'ol-aljabar', mode: 'bukti', q: 'Buktikan.', solusi: 'Bukti.' }, SKILLS));
assert.ok(!M.validSoal({ skill: 'ol-aljabar', mode: 'bukti', q: 'Buktikan.', solusi: '  ' }, SKILLS));
assert.ok(!M.validSoal({ skill: 'tb-dasar', mode: 'isi', q: 'Berapa?', jawab: 7 }, SKILLS));
assert.ok(!M.validSoal({ skill: 'tb-dasar', mode: 'lain', q: 'Berapa?' }, SKILLS));
for (const q of SOAL) assert.ok(M.validSoal(q, SKILLS), 'soal tidak valid: ' + q.id);
for (const s of SKILLS) {
  assert.equal((HINTS[s.id] || HINTS[s.jenis]).length, 5, 'hint ' + s.id);
  assert.ok(s.syarat.every(skill), 'prasyarat tidak dikenal: ' + s.id);
  assert.ok(SOAL.some(q => q.skill === s.id), 'tidak ada soal: ' + s.id);
}

// Awal: hanya keterampilan tanpa prasyarat, bergiliran antarjenis.
const riwayat = [];
const catat = (q, benar) =>
  riwayat.push({ id: q.id, skill: q.skill, t: riwayat.length + 1, tebak: 'gampang', benar, hint: benar ? 0 : 1 });
for (const [n, harap] of ['hitung-5', 'pola-ab', 'beda'].entries()) {
  const q = M.pilihSoal(SOAL, riwayat, SKILLS, n);
  assert.equal(q.skill, harap);
  catat(q, true);
}

// Soal yang sudah dikerjakan tidak diulang selama masih ada yang baru.
assert.notEqual(M.pilihSoal(SOAL, riwayat, SKILLS, 0).id, riwayat[0].id);

// Prasyarat: hitung-10 terkunci sampai hitung-5 dikuasai (4 benar langsung dari 5 terakhir).
assert.ok(!M.terbuka(riwayat, skill('hitung-10')));
for (let i = 0; i < 3; i++) catat({ id: 'x' + i, skill: 'hitung-5' }, true);
assert.ok(M.kuasai(riwayat, 'hitung-5'));
assert.ok(M.terbuka(riwayat, skill('hitung-10')));

// Setiap soal keempat adalah ulangan keterampilan yang sudah dikuasai.
assert.equal(M.pilihSoal(SOAL, riwayat, SKILLS, 3).skill, 'hitung-5');
assert.notEqual(M.pilihSoal(SOAL, riwayat, SKILLS, 0).skill, 'hitung-5');

// Dua kali salah berturut-turut mencabut status dikuasai.
catat({ id: 'y1', skill: 'hitung-5' }, false);
catat({ id: 'y2', skill: 'hitung-5' }, false);
assert.ok(!M.kuasai(riwayat, 'hitung-5'));

// Kalibrasi: tebakan cocok dengan hasil.
assert.ok(M.cocok({ tebak: 'gampang', benar: true }));
assert.ok(M.cocok({ tebak: 'susah', benar: false }));
assert.ok(!M.cocok({ tebak: 'gampang', benar: false }));

// Ringkasan memisahkan latihan dari tes tanpa hint.
riwayat.push({ id: 'z', skill: 'beda', t: 99, tebak: 'susah', benar: true, hint: 0, tes: true });
const r = M.ringkas(riwayat, SKILLS).find(x => x.id === 'beda');
assert.deepEqual([r.latihan, r.tes, r.tesBenar], [1, 1, 1]);
assert.equal(r.maju, 2); // dua catatan 'beda', keduanya benar sendiri
assert.equal(M.ringkas(riwayat, SKILLS).find(x => x.id === 'hitung-5').maju, 3); // 5 terakhir: benar, benar, benar, salah, salah

// Soal usulan AI yang rusak ditolak.
const baik = { skill: 'beda', q: 'Mana?', gambar: '', pilihan: ['a', 'b'], jawab: 1 };
assert.ok(M.validSoal(baik, SKILLS));
assert.ok(!M.validSoal({ ...baik, jawab: 2 }, SKILLS));
assert.ok(!M.validSoal({ ...baik, skill: 'tidak-ada' }, SKILLS));
assert.ok(!M.validSoal({ ...baik, pilihan: ['a'] }, SKILLS));
assert.ok(!M.validSoal({ ...baik, q: 5 }, SKILLS));
assert.ok(!M.validSoal(null, SKILLS));

console.log('Semua pemeriksaan lolos.');
