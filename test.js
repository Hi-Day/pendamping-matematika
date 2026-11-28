// Jalankan: node test.js
import assert from 'node:assert/strict';
import './model.js';
import './soal.js';

const { Model: M, Bank: { SKILLS, SOAL, HINTS } } = globalThis;
const skill = id => SKILLS.find(s => s.id === id);

// Bank soal: 510 soal di empat tahap (282 ditulis tangan, 228 buatan mesin), id unik, kunci jawaban sah, hint lima tingkat.
assert.deepEqual([1, 2, 3, 4].map(t => SOAL.filter(q => skill(q.skill).tahap === t).length), [228, 208, 50, 24]);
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

// Soal buatan mesin harus sama persis di setiap mesin dan setiap kali dimuat: id-nya dipakai di catatan belajar.
// Jika sidik ini berubah, bagian "Soal buatan mesin" di soal.js telah berubah dan catatan lama bisa tidak cocok.
const { createHash } = await import('node:crypto');
const sidik = createHash('sha256').update(JSON.stringify(SOAL.slice(282).map(q => [q.id, q.q, q.gambar, q.pilihan, q.jawab]))).digest('hex').slice(0, 16);
assert.equal(sidik, '48e391d664e61d5b', 'soal buatan mesin berubah');
assert.equal(SOAL[281].id, 'ol-teori-bilangan-6'); // soal tulisan tangan terakhir
// Setiap pola menampilkan cukup banyak suku: pola tiga gambar minimal enam.
for (const q of SOAL.filter(q => q.skill === 'pola-abc')) assert.ok(q.gambar.split('  ').length - 1 >= 6, 'pola terlalu pendek: ' + q.id);

// Jawaban ketik: satuan dan awalan diterima, selama hanya ada satu bilangan.
for (const [masukan, kunci] of [['70°', '70'], ['Rp 8.000', '8000'], ['8000 rupiah', '8000'], ['x = 6', '6'], ['hari ke-8', '8'], ['60 cm', '60']]) {
  assert.ok(M.cekIsi(masukan, kunci), 'seharusnya diterima: ' + masukan);
}
for (const [masukan, kunci] of [['3/4', '3'], ['-5', '5'], ['2 atau 3', '2'], ['tujuh', '7'], ['1/3', '1/4']]) {
  assert.ok(!M.cekIsi(masukan, kunci), 'seharusnya ditolak: ' + masukan);
}
assert.ok(M.cekIsi('1/3', '1/3'));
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

// Impor cadangan: berkas rusak ditolak, soal tambahan yang tidak sah dibuang, kolom dinormalkan.
const cadangan = { riwayat: [{ id: 'hitung-5-1', skill: 'hitung-5', t: 1, benar: true, hint: '2' }], sesi: [{ t: 1, n: 1 }],
  tambahan: [{ ...baik, id: 'tambahan-1' }, { ...baik, id: 'tambahan-2', jawab: 9 }, null], awal: 7, didampingi: false };
const pulih = M.bacaCadangan(cadangan, SKILLS);
assert.deepEqual([pulih.riwayat[0].hint, pulih.tambahan.length, pulih.awal, pulih.didampingi, pulih.kenal], [2, 1, 1, false, true]);
assert.equal(M.bacaCadangan(null, SKILLS), null);
assert.equal(M.bacaCadangan({ riwayat: [], sesi: 'x' }, SKILLS), null);
assert.equal(M.bacaCadangan({ riwayat: [{ id: 1, skill: 'x', t: 1, benar: true }], sesi: [] }, SKILLS), null);
assert.equal(M.bacaCadangan({ riwayat: [{ id: 'a', skill: 'x', t: 'kemarin', benar: true }], sesi: [] }, SKILLS), null);

// Server riset: log tersimpan per peserta, masukan rusak ditolak, unduhan butuh kunci, penarikan diri menghapus berkas.
const { spawn } = await import('node:child_process');
const fs = await import('node:fs');
const tmp = fs.mkdtempSync((await import('node:os')).tmpdir() + '/riset-');
const srv = spawn(process.execPath, ['server.js'], {
  cwd: new URL('.', import.meta.url), env: { ...process.env, PORT: '18787', DIR_RISET: tmp, KUNCI_RISET: 'kunci-uji-0123456789' },
});
try {
  await new Promise((ok, gagal) => { srv.stdout.once('data', ok); srv.once('exit', () => gagal(new Error('server tidak menyala'))); });
  const asal = 'http://127.0.0.1:18787', pid = 'ab'.repeat(16);
  const pos = (jalur, isi) => fetch(asal + jalur, { method: 'POST', body: JSON.stringify(isi) }).then(r => r.status);
  assert.equal(await pos('/api/log', { pid, ev: [{ jenis: 'tebak', seq: 0, pid: 'palsu' }, { jenis: 'jawab', seq: 1 }] }), 200);
  const unduh = () => fetch(asal + '/api/riset/unduh?kunci=kunci-uji-0123456789').then(r => r.text());
  const baris = (await unduh()).trim().split('\n').map(b => JSON.parse(b));
  assert.deepEqual(baris.map(b => [b.jenis, b.pid, Number.isFinite(b.ts)]), [['tebak', pid, true], ['jawab', pid, true]]);
  for (const buruk of [{ pid: '../../x', ev: [{}] }, { pid, ev: [] }, { pid, ev: ['teks'] }, { pid, ev: 'x' }, { ev: [{}] }, null]) {
    assert.equal(await pos('/api/log', buruk), 400, 'seharusnya ditolak: ' + JSON.stringify(buruk));
  }
  assert.equal((await fetch(asal + '/api/riset/unduh?kunci=salah')).status, 404);
  assert.equal(await pos('/api/log', { pid: 'cd'.repeat(16), ev: [{ jenis: 'buka' }] }), 200);
  assert.equal(await pos('/api/tarik', { pid: '../' + pid }), 400);
  assert.equal(await pos('/api/tarik', { pid }), 200);
  assert.deepEqual((await unduh()).trim().split('\n').map(b => JSON.parse(b).jenis), ['buka']); // hanya peserta yang menarik diri yang terhapus
} finally {
  srv.kill();
  await new Promise(ok => srv.once('exit', ok));
  fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
}

console.log('Semua pemeriksaan lolos.');
