// Logika murni model siswa dan pemilihan soal.
// Dipakai browser (script biasa) dan Node (test.js), keduanya lewat globalThis.Model.
(function (root) {
  const JENDELA = 5, AMBANG = 4; // dikuasai: 4 dari 5 percobaan terakhir benar pada percobaan pertama

  // Tebakan cocok: "gampang" dan langsung benar, atau "susah" dan memang perlu usaha.
  const cocok = r => (r.tebak === 'gampang') === r.benar;

  const milik = (riwayat, skill) => riwayat.filter(r => r.skill === skill);
  const kuasai = (riwayat, skill) =>
    milik(riwayat, skill).slice(-JENDELA).filter(r => r.benar).length >= AMBANG;
  const terbuka = (riwayat, s) => s.syarat.every(id => kuasai(riwayat, id));
  const terakhir = (riwayat, skill) => {
    const m = milik(riwayat, skill);
    return m.length ? m[m.length - 1].t : 0;
  };

  // n = jumlah soal yang sudah dikerjakan dalam sesi ini.
  function pilihSoal(bank, riwayat, skills, n) {
    const buka = skills.filter(s => bank.some(q => q.skill === s.id) && terbuka(riwayat, s));
    const lama = buka.filter(s => kuasai(riwayat, s.id));
    const baru = buka.filter(s => !kuasai(riwayat, s.id));
    // shortcut: ulang berjarak = setiap soal keempat dari keterampilan lama; ganti dengan jadwal berbasis waktu saat data sudah berbulan-bulan
    const calon = (n % 4 === 3 && lama.length) || !baru.length ? lama : baru;
    if (!calon.length) return null;
    // bergiliran: keterampilan yang paling lama tidak disentuh
    const skill = calon.reduce((a, b) => (terakhir(riwayat, b.id) < terakhir(riwayat, a.id) ? b : a));
    const kali = q => riwayat.filter(r => r.id === q.id).length;
    return bank.filter(q => q.skill === skill.id).reduce((a, b) => (kali(b) < kali(a) ? b : a));
  }

  function ringkas(riwayat, skills) {
    return skills.map(s => {
      const semua = milik(riwayat, s.id);
      const latihan = semua.filter(r => !r.tes), tes = semua.filter(r => r.tes);
      const menebak = semua.filter(r => r.tebak); // simulasi lomba tidak punya tebakan per soal
      return {
        id: s.id, nama: s.nama, tahap: s.tahap,
        terbuka: terbuka(riwayat, s), kuasai: kuasai(riwayat, s.id),
        maju: semua.slice(-JENDELA).filter(r => r.benar).length, // dari 5 percobaan terakhir, berapa yang benar sendiri
        latihan: latihan.length, benar: latihan.filter(r => r.benar).length,
        rataHint: latihan.length ? latihan.reduce((j, r) => j + r.hint, 0) / latihan.length : 0,
        cocok: menebak.filter(cocok).length, tebakan: menebak.length,
        tes: tes.length, tesBenar: tes.filter(r => r.benar).length,
      };
    });
  }

  // Anak yang mulai memakai app di usia lebih besar: tahap di bawah `awal` dianggap sudah lewat.
  function mulaiDari(skills, awal) {
    const tahap = Object.fromEntries(skills.map(s => [s.id, s.tahap]));
    return skills.filter(s => s.tahap >= awal).map(s => ({ ...s, syarat: s.syarat.filter(id => tahap[id] >= awal) }));
  }

  const tahapAktif = (riwayat, skills) =>
    Math.max(1, ...skills.filter(s => terbuka(riwayat, s)).map(s => s.tahap));

  // Simulasi lomba: satu soal bukti dari tiga bidang olimpiade yang paling lama tidak disentuh.
  function pilihSimulasi(bank, riwayat, skills) {
    const kali = q => riwayat.filter(r => r.id === q.id).length;
    return skills.filter(s => s.tahap === 4 && terbuka(riwayat, s))
      .sort((a, b) => terakhir(riwayat, a.id) - terakhir(riwayat, b.id))
      .map(s => bank.filter(q => q.skill === s.id && q.mode === 'bukti'))
      .filter(daftar => daftar.length).slice(0, 3)
      .map(daftar => daftar.reduce((a, b) => (kali(b) < kali(a) ? b : a)));
  }

  // Jawaban ketik: abaikan spasi dan huruf besar. Untuk kunci bilangan bulat, 30.000 sama dengan 30000,
  // dan satuan atau awalan diterima ("70°", "Rp 8.000", "x = 6", "hari ke-8") selama hanya ada satu bilangan.
  const rapi = s => String(s).trim().toLowerCase().replace(/\s+/g, '');
  function cekIsi(masukan, kunci) {
    const k = rapi(kunci);
    if (!/^\d+$/.test(k)) return rapi(masukan) === k;
    const a = rapi(masukan).replace(/[.,](?=\d{3}(\D|$))/g, '');
    const angka = a.match(/\d+/g) || [];
    if (angka.length !== 1 || a.startsWith('-')) return false; // "7.5", "3/4", "2 atau 3", "-5" ditolak
    return angka[0].replace(/^0+(?=\d)/, '') === k;
  }

  // Batas kepercayaan: dipakai untuk soal usulan AI dan soal ketikan pelatih sebelum masuk bank.
  const teks = (x, maks) => typeof x === 'string' && x.trim().length > 0 && x.length <= maks;
  function validSoal(q, skills) {
    if (!q || !teks(q.q, 2000) || !skills.some(s => s.id === q.skill)) return false;
    const mode = q.mode || 'pilih';
    if (mode === 'bukti') return teks(q.solusi, 6000);
    if (mode === 'isi') return teks(q.jawab, 40) && (q.solusi === undefined || teks(q.solusi, 2000));
    return mode === 'pilih' &&
      typeof q.gambar === 'string' && q.gambar.length <= 200 &&
      Array.isArray(q.pilihan) && q.pilihan.length >= 2 && q.pilihan.length <= 4 &&
      q.pilihan.every(p => typeof p === 'string' && p.length > 0 && p.length <= 40) &&
      Number.isInteger(q.jawab) && q.jawab >= 0 && q.jawab < q.pilihan.length;
  }

  // Batas kepercayaan: berkas cadangan yang diimpor. Mengembalikan data yang sudah dibersihkan, atau null.
  function bacaCadangan(o, skills) {
    if (!o || typeof o !== 'object' || !Array.isArray(o.riwayat) || !Array.isArray(o.sesi)) return null;
    const catatan = r => !!r && typeof r.id === 'string' && typeof r.skill === 'string' && Number.isFinite(r.t) && typeof r.benar === 'boolean';
    const sesi = s => !!s && Number.isFinite(s.t) && Number.isFinite(s.n);
    if (!o.riwayat.every(catatan) || !o.sesi.every(sesi)) return null;
    return {
      riwayat: o.riwayat.map(r => ({ ...r, hint: Number(r.hint) || 0 })),
      sesi: o.sesi,
      tambahan: (Array.isArray(o.tambahan) ? o.tambahan : []).filter(q => !!q && typeof q.id === 'string' && validSoal(q, skills)),
      awal: [1, 2, 3, 4].includes(o.awal) ? o.awal : 1,
      didampingi: o.didampingi !== false,
      kenal: true,
    };
  }

  root.Model = { cocok, kuasai, terbuka, pilihSoal, ringkas, mulaiDari, tahapAktif, pilihSimulasi, cekIsi, validSoal, bacaCadangan };
})(globalThis);
