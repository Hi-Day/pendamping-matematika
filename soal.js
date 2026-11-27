// Peta keterampilan, hint, dan bank soal tahap Bermain (5 sampai 7 tahun).
// Kunci jawaban dihitung oleh pembantu di bawah, bukan diketik, supaya tidak bisa salah ketik.
// Soal tetap perlu ditinjau orang tua sebelum dipakai.
// Soal baru ditambahkan di AKHIR kelompok keterampilannya, supaya id soal lama tidak bergeser.
(function (root) {
  // tahap: 1 Bermain (5-7), 2 Fondasi (8-10), 3 Pra-olimpiade (11-13), 4 Olimpiade (14-18)
  const TAHAP = { 1: 'Bermain', 2: 'Fondasi', 3: 'Pra-olimpiade', 4: 'Olimpiade' };
  const SKILLS = [
    { id: 'hitung-5', tahap: 1, nama: 'Membilang sampai 5', jenis: 'bilang', syarat: [] },
    { id: 'hitung-10', tahap: 1, nama: 'Membilang sampai 10', jenis: 'bilang', syarat: ['hitung-5'] },
    { id: 'banding', tahap: 1, nama: 'Lebih banyak, lebih sedikit', jenis: 'bilang', syarat: ['hitung-5'] },
    { id: 'pola-ab', tahap: 1, nama: 'Pola dua gambar', jenis: 'pola', syarat: [] },
    { id: 'pola-abc', tahap: 1, nama: 'Pola tiga gambar', jenis: 'pola', syarat: ['pola-ab'] },
    { id: 'pola-tumbuh', tahap: 1, nama: 'Pola bertambah dan berkurang', jenis: 'pola', syarat: ['pola-abc', 'hitung-10'] },
    { id: 'beda', tahap: 1, nama: 'Mana yang berbeda', jenis: 'logika', syarat: [] },
    { id: 'cerita', tahap: 1, nama: 'Teka-teki cerita', jenis: 'logika', syarat: ['beda', 'hitung-5'] },

    { id: 'tambah-kurang', tahap: 2, nama: 'Penjumlahan dan pengurangan', jenis: 'aritmetika', syarat: ['hitung-10', 'banding'] },
    { id: 'kali-bagi', tahap: 2, nama: 'Perkalian dan pembagian', jenis: 'aritmetika', syarat: ['tambah-kurang'] },
    { id: 'pecahan', tahap: 2, nama: 'Pecahan', jenis: 'aritmetika', syarat: ['kali-bagi'] },
    { id: 'pola-bilangan', tahap: 2, nama: 'Pola bilangan', jenis: 'pola-tumbuh', syarat: ['pola-tumbuh', 'tambah-kurang'] },
    { id: 'soal-cerita', tahap: 2, nama: 'Soal cerita dua langkah', jenis: 'pemecahan', syarat: ['tambah-kurang', 'kali-bagi'] },
    { id: 'teka-logika', tahap: 2, nama: 'Teka-teki klub matematika', jenis: 'pemecahan', syarat: ['cerita', 'kali-bagi'] },

    { id: 'tb-dasar', tahap: 3, nama: 'Teori bilangan dasar', jenis: 'pemecahan', syarat: ['kali-bagi', 'pecahan'] },
    { id: 'aljabar-dasar', tahap: 3, nama: 'Aljabar dasar', jenis: 'pemecahan', syarat: ['soal-cerita', 'pola-bilangan'] },
    { id: 'kombinatorika-dasar', tahap: 3, nama: 'Kombinatorika dasar', jenis: 'pemecahan', syarat: ['teka-logika'] },
    { id: 'geometri-dasar', tahap: 3, nama: 'Geometri dasar', jenis: 'pemecahan', syarat: ['kali-bagi'] },
    { id: 'bukti-pertama', tahap: 3, nama: 'Bukti pertama', jenis: 'bukti', syarat: ['tb-dasar', 'aljabar-dasar'] },

    { id: 'ol-aljabar', tahap: 4, nama: 'Olimpiade: aljabar', jenis: 'bukti', syarat: ['bukti-pertama', 'aljabar-dasar'] },
    { id: 'ol-kombinatorika', tahap: 4, nama: 'Olimpiade: kombinatorika', jenis: 'bukti', syarat: ['bukti-pertama', 'kombinatorika-dasar'] },
    { id: 'ol-geometri', tahap: 4, nama: 'Olimpiade: geometri', jenis: 'bukti', syarat: ['bukti-pertama', 'geometri-dasar'] },
    { id: 'ol-teori-bilangan', tahap: 4, nama: 'Olimpiade: teori bilangan', jenis: 'bukti', syarat: ['bukti-pertama', 'tb-dasar'] },
  ];

  // Dipilih anak sebelum mengerjakan (tahap 2 ke atas), dan dicatat.
  const STRATEGI = ['Menggambar', 'Mencoba angka kecil', 'Mencari pola', 'Bekerja mundur', 'Menulis persamaan', 'Belum tahu'];
  // Jurnal kesalahan (tahap 2 ke atas).
  const JENIS_SALAH = ['Salah hitung', 'Salah membaca soal', 'Belum paham konsepnya', 'Terburu-buru', 'Buntu, tidak tahu harus mulai dari mana', 'Ada celah di bukti'];

  // Lima tingkat hint. Tidak ada tingkat yang berisi jawaban.
  // shortcut: hint per keterampilan, bukan per soal; tulis hint khusus saat ada soal yang butuh.
  const HINTS = {
    bilang: [
      'Dengarkan soalnya sekali lagi pelan-pelan.',
      'Tunjuk gambarnya satu per satu dengan jarimu.',
      'Sebutkan angkanya keras-keras sambil menunjuk.',
      'Pakai jari tanganmu: satu jari untuk satu gambar.',
      'Hitung bersama Ayah atau Bunda, pelan-pelan dari awal.',
    ],
    banding: [
      'Dengarkan lagi: yang ditanya lebih banyak atau lebih sedikit?',
      'Hitung kelompok pertama dulu, lalu kelompok kedua.',
      'Pasangkan satu-satu dengan jarimu. Kelompok mana yang masih tersisa?',
      'Sebutkan kedua angkanya. Angka mana yang lebih besar?',
      'Hitung bersama Ayah atau Bunda, lalu bandingkan.',
    ],
    pola: [
      'Sebutkan gambarnya satu per satu dari kiri, keras-keras.',
      'Adakah bagian yang berulang? Coba cari.',
      'Tutup bagian depan dengan tanganmu. Bagian mana yang muncul lagi?',
      'Lihat gambar terakhir. Dulu, setelah gambar itu, muncul gambar apa?',
      'Sebutkan polanya bersama Ayah atau Bunda sambil bertepuk tangan.',
    ],
    'pola-tumbuh': [
      'Sebutkan satu per satu dari kiri.',
      'Dari yang pertama ke yang kedua, bertambah atau berkurang?',
      'Berapa bedanya setiap kali melangkah?',
      'Pakai jarimu: lakukan langkah yang sama sekali lagi dari yang terakhir.',
      'Hitung langkahnya bersama Ayah atau Bunda.',
    ],
    logika: [
      'Lihat semua gambarnya satu per satu.',
      'Sebutkan nama setiap gambar.',
      'Gambar mana saja yang mirip atau satu kelompok?',
      'Apa yang sama dari gambar-gambar yang mirip itu?',
      'Ceritakan setiap gambar ke Ayah atau Bunda, lalu cari yang tidak cocok.',
    ],
    cerita: [
      'Dengarkan ceritanya sekali lagi pelan-pelan.',
      'Siapa saja atau benda apa saja yang ada di cerita?',
      'Peragakan ceritanya dengan jari atau mainan.',
      'Ikuti ceritanya selangkah demi selangkah. Apa yang terjadi lebih dulu?',
      'Ceritakan ulang ke Ayah atau Bunda dengan kata-katamu sendiri.',
    ],
    aritmetika: [
      'Baca soalnya sekali lagi. Operasi apa yang diminta?',
      'Kira-kira dulu: hasilnya dekat dengan bilangan berapa?',
      'Pecah bilangannya menjadi bagian yang lebih mudah, misalnya puluhan dan satuan.',
      'Kerjakan di kertas langkah demi langkah, lalu periksa tiap langkah.',
      'Periksa jawabanmu dengan operasi kebalikannya.',
    ],
    pemecahan: [
      'Tulis ulang dengan kata-katamu: apa yang diketahui, dan apa yang ditanya?',
      'Buat gambar, tabel, atau daftar dari keterangan di soal.',
      'Coba dulu dengan angka yang lebih kecil atau kasus yang lebih sederhana.',
      'Adakah pola dari kasus-kasus kecil itu? Adakah soal serupa yang pernah kamu kerjakan?',
      'Periksa: apakah semua keterangan di soal sudah kamu pakai?',
    ],
    bukti: [
      'Tulis dengan jelas: apa yang diketahui, dan apa tepatnya yang harus dibuktikan?',
      'Coba beberapa contoh atau kasus kecil. Apa yang selalu terjadi?',
      'Tulis definisi dari setiap istilah di soal memakai huruf atau lambang.',
      'Teknik mana yang mungkin cocok: paritas, kontradiksi, sarang merpati, pewarnaan, atau ketaksamaan dasar?',
      'Bekerja mundur: pernyataan apa yang, kalau terbukti, langsung menyelesaikan soal?',
    ],
  };

  const nomor = {};
  const soal = (skill, q, gambar, pilihan, benar) => {
    nomor[skill] = (nomor[skill] || 0) + 1;
    return { id: skill + '-' + nomor[skill], skill, q, gambar, pilihan, jawab: pilihan.indexOf(benar) };
  };
  const hitung = (skill, benda, n, pilihan) =>
    soal(skill, 'Ada berapa?', benda.repeat(n), pilihan.map(String), String(n));
  const banding = (a, na, b, nb, mana) => {
    const A = a.repeat(na), B = b.repeat(nb), banyak = na > nb ? A : B;
    return soal('banding', 'Mana yang lebih ' + mana + '?', '', [A, B], mana === 'banyak' ? banyak : banyak === A ? B : A);
  };
  const pola = (skill, deret, benar, pilihan) =>
    soal(skill, 'Apa selanjutnya?', deret.join('  ') + '  ❓', pilihan, benar);
  const beda = (benda, ganjil) => soal('beda', 'Mana yang berbeda dari yang lain?', '', benda, ganjil);
  const cerita = (q, pilihan, benar) => soal('cerita', q, '', pilihan, benar);

  // Tahap 2 ke atas: jawaban diketik ('isi') atau bukti yang dinilai sendiri terhadap solusi tertulis ('bukti').
  const id = skill => { nomor[skill] = (nomor[skill] || 0) + 1; return skill + '-' + nomor[skill]; };
  const isi = (skill, q, jawab, solusi) => ({ id: id(skill), skill, mode: 'isi', q, jawab, solusi });
  const bukti = (skill, q, solusi) => ({ id: id(skill), skill, mode: 'bukti', q, solusi });
  const OPERASI = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, ':': (a, b) => a / b };
  const hit = (skill, a, op, b) => {
    const h = OPERASI[op](a, b);
    return isi(skill, `${a} ${op} ${b} = ...`, String(h), `${a} ${op} ${b} = ${h}.`);
  };
  const dari = (a, b, n) =>
    isi('pecahan', `Berapakah ${a}/${b} dari ${n}?`, String((n / b) * a),
      a === 1 ? `${n} : ${b} = ${n / b}.` : `${n} : ${b} = ${n / b}, lalu dikali ${a} menjadi ${(n / b) * a}.`);

  const SOAL = [
    hitung('hitung-5', '🍎', 3, [2, 3, 4]),
    hitung('hitung-5', '🐟', 2, [1, 2, 3]),
    hitung('hitung-5', '⚽', 5, [3, 4, 5]),
    hitung('hitung-5', '🌸', 4, [4, 5, 3]),
    hitung('hitung-5', '🐶', 1, [1, 2, 3]),
    hitung('hitung-5', '🎈', 3, [3, 5, 4]),
    hitung('hitung-5', '🍌', 5, [5, 4, 2]),
    hitung('hitung-5', '🐦', 4, [2, 3, 4]),

    hitung('hitung-10', '🍓', 6, [5, 6, 7]),
    hitung('hitung-10', '🚗', 8, [8, 7, 9]),
    hitung('hitung-10', '🌳', 7, [6, 8, 7]),
    hitung('hitung-10', '🐱', 9, [9, 8, 10]),
    hitung('hitung-10', '🍊', 10, [8, 9, 10]),
    hitung('hitung-10', '🐭', 6, [7, 6, 5]),
    hitung('hitung-10', '🌙', 8, [7, 9, 8]),
    hitung('hitung-10', '🍇', 7, [7, 6, 8]),

    banding('🍎', 3, '🍌', 5, 'banyak'),
    banding('🐶', 4, '🐱', 2, 'banyak'),
    banding('🚗', 2, '🚌', 3, 'sedikit'),
    banding('🌸', 6, '🌳', 4, 'banyak'),
    banding('🐟', 5, '🐦', 7, 'sedikit'),
    banding('⚽', 7, '🎈', 6, 'banyak'),
    banding('🍓', 8, '🍊', 9, 'sedikit'),
    banding('🐭', 9, '🐘', 6, 'sedikit'),

    pola('pola-ab', ['🔴', '🔵', '🔴', '🔵', '🔴'], '🔵', ['🔴', '🔵', '🟢']),
    pola('pola-ab', ['🍎', '🍌', '🍎', '🍌'], '🍎', ['🍌', '🍇', '🍎']),
    pola('pola-ab', ['🌞', '🌙', '🌞', '🌙', '🌞', '🌙'], '🌞', ['🌞', '🌙', '🌳']),
    pola('pola-ab', ['🐶', '🐱', '🐶', '🐱', '🐶'], '🐱', ['🐭', '🐱', '🐶']),
    pola('pola-ab', ['🟢', '🟡', '🟢', '🟡'], '🟢', ['🟡', '🔴', '🟢']),
    pola('pola-ab', ['⚽', '🎈', '⚽', '🎈', '⚽'], '🎈', ['🎈', '⚽', '🍎']),
    pola('pola-ab', ['🚗', '🚌', '🚗', '🚌'], '🚗', ['🚌', '🚗', '🐟']),

    pola('pola-abc', ['🔴', '🔵', '🟢', '🔴', '🔵', '🟢', '🔴'], '🔵', ['🟢', '🔴', '🔵']),
    pola('pola-abc', ['🍎', '🍎', '🍌', '🍎', '🍎', '🍌', '🍎'], '🍎', ['🍌', '🍎', '🍇']),
    pola('pola-abc', ['🐶', '🐱', '🐭', '🐶', '🐱', '🐭', '🐶', '🐱'], '🐭', ['🐶', '🐭', '🐱']),
    pola('pola-abc', ['🌞', '🌞', '🌙', '🌞', '🌞', '🌙', '🌞', '🌞'], '🌙', ['🌙', '🌞', '🌳']),
    pola('pola-abc', ['🟡', '🟢', '🟢', '🟡', '🟢', '🟢', '🟡'], '🟢', ['🟡', '🔴', '🟢']),
    pola('pola-abc', ['⚽', '🎈', '🍎', '⚽', '🎈', '🍎'], '⚽', ['🍎', '⚽', '🎈']),
    pola('pola-abc', ['🚗', '🚗', '🚌', '🚗', '🚗', '🚌'], '🚗', ['🚌', '🚗', '🐟']),

    pola('pola-tumbuh', ['1', '2', '3', '4'], '5', ['4', '5', '6']),
    pola('pola-tumbuh', ['2', '4', '6'], '8', ['7', '8', '9']),
    pola('pola-tumbuh', ['🔴', '🔴🔴', '🔴🔴🔴'], '🔴🔴🔴🔴', ['🔴🔴', '🔴🔴🔴🔴', '🔴🔴🔴🔴🔴']),
    pola('pola-tumbuh', ['5', '4', '3', '2'], '1', ['1', '0', '3']),
    pola('pola-tumbuh', ['1', '3', '5'], '7', ['6', '7', '8']),
    pola('pola-tumbuh', ['10', '8', '6'], '4', ['5', '2', '4']),

    beda(['🐶', '🐱', '🚗', '🐭'], '🚗'),
    beda(['🍎', '🍌', '🍇', '🚌'], '🚌'),
    beda(['🔴', '🔴', '🔵', '🔴'], '🔵'),
    beda(['🚗', '🚌', '🐦', '🚂'], '🐦'),
    beda(['🍓', '🍊', '🍇', '🐘'], '🐘'),
    beda(['🟢', '🟢', '🟢', '🟡'], '🟡'),
    beda(['🐟', '🐟', '🐦', '🐟'], '🐦'),
    beda(['1', '2', '🍎', '3'], '🍎'),

    cerita('Kucing lebih besar dari tikus. Gajah lebih besar dari kucing. Siapa yang paling besar?', ['🐭', '🐱', '🐘'], '🐘'),
    cerita('Kucing lebih besar dari tikus. Gajah lebih besar dari kucing. Siapa yang paling kecil?', ['🐱', '🐭', '🐘'], '🐭'),
    cerita('Budi punya 2 apel. Ibu memberi 1 apel lagi. Sekarang apel Budi ada berapa?', ['2', '3', '4'], '3'),
    cerita('Ada 4 burung di pohon. 1 burung terbang pergi. Tinggal berapa burung?', ['3', '4', '5'], '3'),
    cerita('Dalam antrean, anjing di depan kucing. Kucing di depan tikus. Siapa yang paling belakang?', ['🐶', '🐱', '🐭'], '🐭'),
    cerita('Mobil lebih cepat dari bus. Bus lebih cepat dari sepeda. Siapa yang paling cepat?', ['🚌', '🚗', '🚲'], '🚗'),
    cerita('Sita lebih tinggi dari Rani. Rani lebih tinggi dari Tono. Siapa yang paling pendek?', ['Sita', 'Rani', 'Tono'], 'Tono'),
    cerita('Aku punya 3 balon. 1 balon meletus. Lalu Ayah memberi 2 balon. Sekarang ada berapa balon?', ['3', '4', '5'], '4'),

    // ---------- Tahap 2: Fondasi. Jawaban diketik. ----------
    hit('tambah-kurang', 27, '+', 15), hit('tambah-kurang', 48, '+', 36), hit('tambah-kurang', 63, '−', 28),
    hit('tambah-kurang', 100, '−', 47), hit('tambah-kurang', 125, '+', 238), hit('tambah-kurang', 400, '−', 156),
    hit('tambah-kurang', 67, '+', 85), hit('tambah-kurang', 302, '−', 149),

    hit('kali-bagi', 6, '×', 7), hit('kali-bagi', 8, '×', 9), hit('kali-bagi', 12, '×', 5), hit('kali-bagi', 56, ':', 8),
    hit('kali-bagi', 72, ':', 9), hit('kali-bagi', 15, '×', 4), hit('kali-bagi', 96, ':', 6), hit('kali-bagi', 25, '×', 8),

    dari(1, 2, 12), dari(1, 4, 20), dari(3, 4, 16), dari(2, 3, 15),
    isi('pecahan', 'Pizza dipotong menjadi 8 potong sama besar. Rina memakan 1/4 dari pizza itu. Berapa potong yang dimakan Rina?', '2', '1/4 dari 8 potong adalah 8 : 4 = 2 potong.'),
    soal('pecahan', 'Mana yang lebih besar?', '', ['1/3', '1/4'], '1/3'),

    isi('pola-bilangan', 'Lanjutkan: 3, 6, 9, 12, ...', '15', 'Setiap langkah bertambah 3. 12 + 3 = 15.'),
    isi('pola-bilangan', 'Lanjutkan: 1, 2, 4, 8, ...', '16', 'Setiap langkah dikali 2. 8 × 2 = 16.'),
    isi('pola-bilangan', 'Lanjutkan: 1, 4, 9, 16, ...', '25', 'Ini bilangan kuadrat: 1×1, 2×2, 3×3, 4×4, lalu 5×5 = 25.'),
    isi('pola-bilangan', 'Lanjutkan: 2, 5, 8, 11, ...', '14', 'Setiap langkah bertambah 3. 11 + 3 = 14.'),
    isi('pola-bilangan', 'Lanjutkan: 100, 90, 81, 73, ...', '66', 'Berkurang 10, lalu 9, lalu 8, jadi berikutnya berkurang 7. 73 − 7 = 66.'),
    isi('pola-bilangan', 'Lanjutkan: 1, 1, 2, 3, 5, 8, ...', '13', 'Setiap bilangan adalah jumlah dua bilangan sebelumnya. 5 + 8 = 13.'),

    isi('soal-cerita', 'Rani punya 24 kelereng. Ia memberi 9 kepada adiknya, lalu membeli 15 lagi. Berapa kelereng Rani sekarang?', '30', '24 − 9 = 15, lalu 15 + 15 = 30.'),
    isi('soal-cerita', 'Satu kotak berisi 6 pensil. Ibu membeli 7 kotak, lalu memberikan 10 pensil kepada tetangga. Berapa pensil yang tersisa?', '32', '7 × 6 = 42, lalu 42 − 10 = 32.'),
    isi('soal-cerita', 'Ada 45 kursi yang disusun menjadi 5 baris sama banyak. Berapa kursi di tiap baris?', '9', '45 : 5 = 9.'),
    isi('soal-cerita', 'Tabungan Tono mula-mula kosong. Ia menabung 2.000 rupiah setiap hari. Berapa hari yang diperlukan agar tabungannya menjadi 30.000 rupiah?', '15', '30.000 : 2.000 = 15 hari.'),
    isi('soal-cerita', 'Bus berangkat pukul 07.00 pagi dan tiba pukul 11.00 pagi. Perjalanan pulangnya memakan waktu 3 jam. Berapa jam bus itu berada di jalan, pergi dan pulang?', '7', 'Pergi: 11 − 7 = 4 jam. Pulang: 3 jam. Seluruhnya 4 + 3 = 7 jam.'),
    isi('soal-cerita', 'Ada 3 keranjang, masing-masing berisi 12 jeruk. Semua jeruk dibagi rata kepada 4 anak. Berapa jeruk yang diterima tiap anak?', '9', '3 × 12 = 36, lalu 36 : 4 = 9.'),
    isi('soal-cerita', 'Umur Sita 9 tahun. Umur ayahnya 4 kali umur Sita. Berapa tahun selisih umur mereka?', '27', 'Umur ayah 4 × 9 = 36. Selisihnya 36 − 9 = 27.'),
    isi('soal-cerita', 'Tali sepanjang 50 cm dipotong menjadi potongan 8 cm. Berapa potongan utuh yang didapat?', '6', '6 × 8 = 48 masih cukup, 7 × 8 = 56 sudah lebih dari 50. Jadi 6 potongan, sisa 2 cm.'),

    isi('teka-logika', 'Di kandang ada ayam dan kambing. Seluruhnya ada 5 kepala dan 14 kaki. Berapa ekor kambingnya?', '2', 'Kalau kelimanya ayam, kakinya 10. Masih kurang 4 kaki. Setiap kambing menambah 2 kaki, jadi ada 2 kambing (dan 3 ayam).'),
    isi('teka-logika', 'Aku sebuah bilangan. Jika aku dikali 2 lalu ditambah 3, hasilnya 17. Berapakah aku?', '7', 'Bekerja mundur: 17 − 3 = 14, lalu 14 : 2 = 7.'),
    isi('teka-logika', 'Ada 5 orang. Setiap orang berjabat tangan tepat sekali dengan setiap orang lain. Berapa banyak jabat tangan yang terjadi?', '10', 'Orang pertama menjabat 4 orang, berikutnya 3 orang baru, lalu 2, lalu 1. 4 + 3 + 2 + 1 = 10.'),
    isi('teka-logika', 'Seekor siput memanjat tiang setinggi 10 meter. Setiap siang ia naik 3 meter, setiap malam ia turun 2 meter. Pada hari ke berapa ia sampai di puncak?', '8', 'Setiap pagi ia 1 meter lebih tinggi dari pagi sebelumnya. Pada pagi hari ke-8 ia di ketinggian 7 meter, lalu naik 3 meter dan sampai di 10 meter.'),
    isi('teka-logika', 'Angka 1, 2, dan 3 masing-masing dipakai tepat sekali untuk membentuk bilangan tiga angka. Ada berapa bilangan berbeda yang bisa dibentuk?', '6', '123, 132, 213, 231, 312, 321. Ada 3 × 2 × 1 = 6.'),
    isi('teka-logika', 'Jumlah dua bilangan adalah 20 dan selisihnya 6. Berapa bilangan yang lebih besar?', '13', 'Bilangan yang lebih besar = (20 + 6) : 2 = 13. Yang lebih kecil 7.'),

    // ---------- Tahap 3: Pra-olimpiade. Jawaban singkat, lalu bukti pertama. ----------
    isi('tb-dasar', 'Berapa FPB dari 48 dan 180?', '12', '48 = 2⁴ × 3 dan 180 = 2² × 3² × 5. FPB = 2² × 3 = 12.'),
    isi('tb-dasar', 'Berapa KPK dari 12 dan 18?', '36', '12 = 2² × 3 dan 18 = 2 × 3². KPK = 2² × 3² = 36.'),
    isi('tb-dasar', 'Berapa sisa pembagian 2¹⁰ oleh 7?', '2', '2³ = 8 bersisa 1 jika dibagi 7. Maka 2⁹ bersisa 1, dan 2¹⁰ = 2⁹ × 2 bersisa 2. (2¹⁰ = 1024 = 7 × 146 + 2.)'),
    isi('tb-dasar', 'Berapa banyak pembagi positif dari 72?', '12', '72 = 2³ × 3². Banyak pembagi = (3 + 1)(2 + 1) = 12.'),
    isi('tb-dasar', 'Berapa angka satuan dari 7²⁰²⁶?', '9', 'Angka satuan pangkat 7 berulang: 7, 9, 3, 1, dengan periode 4. 2026 bersisa 2 jika dibagi 4, jadi angka satuannya sama dengan 7², yaitu 9.'),
    isi('tb-dasar', 'Berapa bilangan bulat terkecil yang lebih dari 1 dan bersisa 1 jika dibagi 2, 3, 4, 5, maupun 6?', '61', 'Bilangan itu dikurangi 1 harus kelipatan 2, 3, 4, 5, dan 6. KPK-nya 60, jadi bilangannya 61.'),

    isi('aljabar-dasar', 'Jika 3x + 7 = 25, berapakah x?', '6', '3x = 18, jadi x = 6.'),
    isi('aljabar-dasar', 'Jika x + y = 10 dan x − y = 4, berapakah x?', '7', 'Jumlahkan kedua persamaan: 2x = 14, jadi x = 7.'),
    isi('aljabar-dasar', 'Berapakah 1 + 2 + 3 + ... + 100?', '5050', 'Pasangkan 1 dengan 100, 2 dengan 99, dan seterusnya: 50 pasang yang masing-masing berjumlah 101. 50 × 101 = 5050.'),
    isi('aljabar-dasar', 'Jika a + b = 5 dan ab = 6, berapakah a² + b²?', '13', 'a² + b² = (a + b)² − 2ab = 25 − 12 = 13.'),
    isi('aljabar-dasar', 'Berapa suku ke-20 dari barisan 3, 7, 11, 15, ...?', '79', 'Beda barisan 4. Suku ke-20 = 3 + 19 × 4 = 79.'),
    isi('aljabar-dasar', 'Jika x positif dan x² = 144, berapakah x?', '12', '12 × 12 = 144.'),

    isi('kombinatorika-dasar', 'Berapa banyak cara menyusun 4 buku yang berbeda berjajar di rak?', '24', '4 × 3 × 2 × 1 = 24.'),
    isi('kombinatorika-dasar', 'Dari 5 anak akan dipilih 2 anak sebagai tim. Berapa banyak tim berbeda yang mungkin?', '10', '5 × 4 = 20 pilihan berurutan, tetapi setiap tim terhitung dua kali. 20 : 2 = 10.'),
    isi('kombinatorika-dasar', 'Berapa banyak bilangan dua angka (10 sampai 99) yang kedua angkanya berbeda?', '81', 'Angka puluhan: 9 pilihan (1 sampai 9). Angka satuan: 9 pilihan (0 sampai 9 kecuali angka puluhan). 9 × 9 = 81.'),
    isi('kombinatorika-dasar', 'Ada 6 orang, dan setiap dua orang berjabat tangan tepat sekali. Berapa banyak jabat tangan?', '15', '6 × 5 : 2 = 15.'),
    isi('kombinatorika-dasar', 'Sebuah laci berisi banyak kaus kaki merah, biru, dan hijau. Paling sedikit berapa kaus kaki yang harus diambil tanpa melihat agar pasti mendapat dua yang sewarna?', '4', 'Tiga kaus kaki bisa saja berbeda warna semua. Kaus kaki keempat pasti sewarna dengan salah satu dari tiga itu (prinsip sarang merpati).'),
    isi('kombinatorika-dasar', 'Sebuah papan berpetak berukuran 2 × 2 (2 kotak ke kanan dan 2 kotak ke atas). Kamu berjalan di sepanjang garis-garis papan dari pojok kiri bawah ke pojok kanan atas, hanya boleh ke kanan atau ke atas. Berapa banyak jalur berbeda?', '6', 'Setiap jalur terdiri dari 2 langkah kanan dan 2 langkah atas. Banyak cara memilih 2 dari 4 langkah sebagai langkah kanan adalah 6.'),

    isi('geometri-dasar', 'Dua sudut sebuah segitiga besarnya 50° dan 60°. Berapa derajat sudut ketiganya?', '70', '180 − 50 − 60 = 70.'),
    isi('geometri-dasar', 'Berapa derajat jumlah sudut dalam sebuah segi enam?', '720', 'Segi enam dapat dibagi menjadi 4 segitiga. 4 × 180 = 720.'),
    isi('geometri-dasar', 'Segitiga siku-siku memiliki sisi siku-siku 6 dan 8. Berapa luasnya?', '24', '6 × 8 : 2 = 24.'),
    isi('geometri-dasar', 'Segitiga siku-siku memiliki sisi siku-siku 6 dan 8. Berapa panjang sisi miringnya?', '10', '6² + 8² = 36 + 64 = 100 = 10².'),
    isi('geometri-dasar', 'Berapa derajat besar satu sudut luar segi delapan beraturan?', '45', 'Jumlah sudut luar segi banyak selalu 360°. 360 : 8 = 45.'),
    isi('geometri-dasar', 'Sebuah persegi memiliki diagonal sepanjang 10. Berapa luasnya?', '50', 'Luas persegi = diagonal² : 2 = 100 : 2 = 50.'),

    bukti('bukti-pertama', 'Buktikan bahwa jumlah dua bilangan ganjil selalu genap.',
      'Tulis kedua bilangan sebagai 2a + 1 dan 2b + 1, dengan a dan b bilangan bulat. Jumlahnya 2a + 2b + 2 = 2(a + b + 1), yaitu 2 kali suatu bilangan bulat. Jadi jumlahnya genap.'),
    bukti('bukti-pertama', 'Buktikan bahwa hasil kali dua bilangan bulat berurutan selalu genap.',
      'Jika n genap, maka n sendiri genap. Jika n ganjil, maka n + 1 genap. Jadi dari dua bilangan berurutan n dan n + 1 selalu ada satu yang genap. Hasil kali yang salah satu faktornya genap pasti genap. Jadi n(n + 1) genap.'),
    bukti('bukti-pertama', 'Buktikan bahwa jumlah tiga bilangan bulat berurutan selalu habis dibagi 3.',
      'Tulis ketiganya sebagai n − 1, n, dan n + 1. Jumlahnya (n − 1) + n + (n + 1) = 3n, yaitu kelipatan 3.'),
    bukti('bukti-pertama', 'Buktikan bahwa kuadrat bilangan ganjil selalu bersisa 1 jika dibagi 8.',
      'Bilangan ganjil dapat ditulis 2k + 1. Maka (2k + 1)² = 4k² + 4k + 1 = 4k(k + 1) + 1. Karena k dan k + 1 berurutan, k(k + 1) genap; tulis k(k + 1) = 2m. Maka (2k + 1)² = 8m + 1, yang bersisa 1 jika dibagi 8.'),
    bukti('bukti-pertama', 'Buktikan bahwa di antara 13 orang, pasti ada dua orang yang lahir pada bulan yang sama.',
      'Hanya ada 12 bulan. Andaikan tidak ada dua orang yang lahir pada bulan yang sama; maka setiap bulan memuat paling banyak 1 orang, sehingga paling banyak ada 12 orang. Ini bertentangan dengan adanya 13 orang. Jadi pasti ada dua orang yang lahir pada bulan yang sama (prinsip sarang merpati).'),
    bukti('bukti-pertama', 'Misalkan n bilangan bulat. Buktikan: jika n² genap, maka n genap.',
      'Buktikan kontraposisinya: jika n ganjil, maka n² ganjil. Tulis n = 2k + 1. Maka n² = 4k² + 4k + 1 = 2(2k² + 2k) + 1, yang ganjil. Karena n ganjil mengakibatkan n² ganjil, maka n² genap hanya mungkin jika n genap.'),

    // ---------- Tahap 4: Olimpiade. Soal bukti tingkat awal olimpiade. ----------
    // Rumus ditulis sebagai LaTeX di antara $...$; String.raw supaya garis miring terbalik tidak perlu digandakan.
    bukti('ol-aljabar', String.raw`Buktikan bahwa untuk semua bilangan real positif $a$ dan $b$ berlaku $\frac{a}{b} + \frac{b}{a} \ge 2$. Kapan kesamaan terjadi?`,
      String.raw`Karena $(a - b)^2 \ge 0$, maka $a^2 + b^2 \ge 2ab$. Bagi kedua ruas dengan $ab$, yang positif: $\frac{a}{b} + \frac{b}{a} \ge 2$. Kesamaan terjadi tepat ketika $(a - b)^2 = 0$, yaitu $a = b$.`),
    bukti('ol-aljabar', String.raw`Buktikan bahwa untuk semua bilangan real $a$, $b$, $c$ berlaku $a^2 + b^2 + c^2 \ge ab + bc + ca$.`,
      String.raw`Perhatikan bahwa $$2(a^2 + b^2 + c^2 - ab - bc - ca) = (a - b)^2 + (b - c)^2 + (c - a)^2.$$ Ruas kanan adalah jumlah kuadrat, jadi tidak negatif. Maka $a^2 + b^2 + c^2 - ab - bc - ca \ge 0$. Kesamaan terjadi tepat ketika $a = b = c$.`),
    bukti('ol-aljabar', String.raw`Tentukan semua fungsi $f$ dari bilangan real ke bilangan real yang memenuhi $f(x + y) = f(x) + y$ untuk semua bilangan real $x$ dan $y$.`,
      String.raw`Ambil $x = 0$: $f(y) = f(0) + y$ untuk semua $y$. Tulis $c = f(0)$; maka $f(x) = x + c$. Periksa: $f(x + y) = x + y + c$ dan $f(x) + y = x + c + y$, jadi persamaan terpenuhi untuk setiap konstanta real $c$. Jawab: semua fungsi $f(x) = x + c$ dengan $c$ konstanta real, dan tidak ada yang lain.`),
    bukti('ol-aljabar', String.raw`Buktikan bahwa untuk semua bilangan real positif $a$, $b$, $c$ berlaku $(a + b)(b + c)(c + a) \ge 8abc$.`,
      String.raw`Dari $(\sqrt{a} - \sqrt{b})^2 \ge 0$ diperoleh $a + b \ge 2\sqrt{ab}$. Demikian juga $b + c \ge 2\sqrt{bc}$ dan $c + a \ge 2\sqrt{ca}$. Semua ruas positif, jadi ketiga ketaksamaan boleh dikalikan: $$(a + b)(b + c)(c + a) \ge 8\sqrt{ab \cdot bc \cdot ca} = 8\sqrt{a^2 b^2 c^2} = 8abc.$$`),

    bukti('ol-kombinatorika', 'Di antara 6 orang, setiap dua orang saling kenal atau saling tidak kenal. Buktikan bahwa ada 3 orang yang semuanya saling kenal, atau ada 3 orang yang semuanya saling tidak kenal.',
      String.raw`Pilih satu orang, sebut $A$. Dari 5 orang lainnya, menurut prinsip sarang merpati, $A$ mengenal setidaknya 3 orang atau tidak mengenal setidaknya 3 orang. Kasus 1: $A$ mengenal $B$, $C$, $D$. Jika ada dua di antara $B$, $C$, $D$ yang saling kenal, keduanya bersama $A$ membentuk 3 orang yang saling kenal. Jika tidak, $B$, $C$, $D$ adalah 3 orang yang saling tidak kenal. Kasus 2: $A$ tidak mengenal $B$, $C$, $D$. Argumennya sama dengan menukar "kenal" dan "tidak kenal".`),
    bukti('ol-kombinatorika', String.raw`Dua petak di pojok yang berseberangan diagonal dibuang dari papan catur $8 \times 8$. Buktikan bahwa 62 petak yang tersisa tidak dapat ditutup tepat oleh 31 domino $1 \times 2$.`,
      String.raw`Warnai papan seperti papan catur. Dua pojok yang berseberangan diagonal berwarna sama, jadi setelah dibuang tersisa 30 petak berwarna itu dan 32 petak berwarna lain. Setiap domino menutup tepat satu petak dari tiap warna, sehingga 31 domino menutup 31 petak dari tiap warna. Karena $30 \ne 31$, penutupan itu mustahil.`),
    bukti('ol-kombinatorika', 'Dalam sebuah pertemuan, beberapa pasang orang berjabat tangan. Buktikan bahwa banyak orang yang berjabat tangan sebanyak ganjil kali adalah genap.',
      'Jumlahkan banyak jabat tangan setiap orang. Setiap jabat tangan terhitung tepat dua kali (sekali untuk tiap orang yang terlibat), jadi jumlah itu genap. Orang-orang yang berjabat tangan sebanyak genap kali menyumbang jumlah genap, sehingga jumlah dari orang-orang yang berjabat tangan sebanyak ganjil kali juga genap. Jumlah beberapa bilangan ganjil hanya genap jika banyak bilangannya genap. Jadi banyak orang itu genap.'),
    bukti('ol-kombinatorika', String.raw`Dalam kelompok $n$ orang ($n \ge 2$), pertemanan selalu berlaku dua arah. Buktikan bahwa ada dua orang yang banyak temannya di dalam kelompok itu sama.`,
      String.raw`Banyak teman seseorang adalah salah satu dari $0, 1, \dots, n - 1$, yaitu $n$ kemungkinan. Tetapi nilai $0$ dan $n - 1$ tidak mungkin muncul bersamaan: orang dengan $n - 1$ teman berteman dengan semua orang, termasuk orang yang dikatakan tidak punya teman. Jadi paling banyak $n - 1$ nilai berbeda yang benar-benar muncul. Karena ada $n$ orang, menurut prinsip sarang merpati dua di antaranya memiliki banyak teman yang sama.`),

    bukti('ol-geometri', 'Buktikan bahwa ketiga garis sumbu sisi-sisi sebuah segitiga berpotongan di satu titik.',
      String.raw`Misalkan segitiganya $ABC$. Garis sumbu $AB$ dan garis sumbu $BC$ tidak sejajar (karena $AB$ dan $BC$ tidak sejajar), jadi keduanya berpotongan di suatu titik $O$. Karena $O$ pada garis sumbu $AB$, $OA = OB$. Karena $O$ pada garis sumbu $BC$, $OB = OC$. Maka $OA = OC$, sehingga $O$ berjarak sama dari $A$ dan $C$, yang berarti $O$ terletak pada garis sumbu $AC$. Jadi ketiga garis sumbu melalui $O$.`),
    bukti('ol-geometri', String.raw`$AB$ adalah diameter sebuah lingkaran dan $C$ titik lain pada lingkaran itu. Buktikan bahwa $\angle ACB = 90^\circ$.`,
      String.raw`Misalkan $O$ pusat lingkaran, sehingga $OA = OB = OC$. Segitiga $OAC$ sama kaki, jadi $\angle OAC = \angle OCA = \alpha$. Segitiga $OBC$ sama kaki, jadi $\angle OBC = \angle OCB = \beta$. Karena $O$ terletak pada ruas $AB$, sinar $CO$ berada di dalam sudut $ACB$. Maka dalam segitiga $ABC$, $\angle A = \alpha$, $\angle B = \beta$, dan $\angle C = \alpha + \beta$. Jumlah sudut segitiga: $\alpha + \beta + (\alpha + \beta) = 180^\circ$, maka $\alpha + \beta = 90^\circ$. Jadi $\angle ACB = 90^\circ$.`),
    bukti('ol-geometri', String.raw`Segi empat konveks $ABCD$ semua titik sudutnya terletak pada satu lingkaran, dengan urutan $A$, $B$, $C$, $D$. Buktikan bahwa $\angle A + \angle C = 180^\circ$. (Teorema sudut keliling boleh dipakai.)`,
      String.raw`Sudut keliling besarnya setengah sudut pusat yang menghadap busur yang sama; ini berlaku juga untuk busur yang lebih besar dari setengah lingkaran. $\angle A$ menghadap busur $BD$ yang memuat $C$, dan $\angle C$ menghadap busur $BD$ yang memuat $A$. Kedua busur itu bersama-sama membentuk satu lingkaran penuh, jadi jumlah kedua sudut pusatnya $360^\circ$. Maka $\angle A + \angle C = \frac{1}{2} \times 360^\circ = 180^\circ$.`),
    bukti('ol-geometri', String.raw`Pada segitiga $ABC$, $M$ adalah titik tengah $BC$. Buktikan bahwa $AM < \frac{AB + AC}{2}$.`,
      String.raw`Cerminkan $A$ terhadap $M$ menjadi titik $D$, sehingga $M$ titik tengah $AD$ dan $AD = 2 \cdot AM$. Karena $M$ juga titik tengah $BC$, diagonal-diagonal segi empat $ABDC$ saling membagi dua, jadi $ABDC$ jajargenjang dan $BD = AC$. Titik $A$, $B$, $D$ tidak segaris: jika segaris, maka $M$ (yang terletak pada $AD$) berada pada garis $AB$, sehingga $C$ (yang terletak pada garis $BM$) juga berada pada garis $AB$, padahal $ABC$ segitiga. Jadi pada segitiga $ABD$ berlaku ketaksamaan segitiga: $AD < AB + BD = AB + AC$. Maka $2 \cdot AM < AB + AC$, yaitu $AM < \frac{AB + AC}{2}$.`),

    bukti('ol-teori-bilangan', String.raw`Buktikan bahwa $\sqrt{2}$ irasional.`,
      String.raw`Andaikan $\sqrt{2}$ rasional: $\sqrt{2} = \frac{p}{q}$ dengan $p$ dan $q$ bilangan bulat positif yang tidak punya faktor persekutuan selain 1. Maka $p^2 = 2q^2$, jadi $p^2$ genap, sehingga $p$ genap. Tulis $p = 2r$. Maka $4r^2 = 2q^2$, jadi $q^2 = 2r^2$, sehingga $q$ genap. Jadi $p$ dan $q$ sama-sama genap, bertentangan dengan pengandaian bahwa keduanya tidak punya faktor persekutuan. Jadi $\sqrt{2}$ irasional.`),
    bukti('ol-teori-bilangan', String.raw`Buktikan bahwa $n^3 - n$ habis dibagi 6 untuk setiap bilangan bulat $n$.`,
      String.raw`$n^3 - n = (n - 1) \cdot n \cdot (n + 1)$, hasil kali tiga bilangan bulat berurutan. Di antara tiga bilangan berurutan pasti ada satu kelipatan 3 dan setidaknya satu bilangan genap. Jadi hasil kalinya habis dibagi 3 dan habis dibagi 2. Karena 2 dan 3 relatif prima, hasil kali itu habis dibagi 6.`),
    bukti('ol-teori-bilangan', 'Buktikan bahwa bilangan prima ada tak hingga banyaknya.',
      String.raw`Andaikan bilangan prima hanya berhingga banyaknya: $p_1, p_2, \dots, p_k$. Bentuk $N = p_1 p_2 \cdots p_k + 1$. Karena $N > 1$, $N$ memiliki pembagi prima $p$. Menurut pengandaian, $p$ adalah salah satu dari $p_1, \dots, p_k$, jadi $p$ membagi $p_1 p_2 \cdots p_k$. Maka $p$ membagi selisihnya dengan $N$, yaitu 1. Ini mustahil karena $p \ge 2$. Jadi bilangan prima tak hingga banyaknya.`),
    bukti('ol-teori-bilangan', String.raw`Tentukan semua bilangan bulat positif $n$ sehingga $2^n - 1$ habis dibagi 7.`,
      String.raw`Sisa pembagian pangkat 2 oleh 7: $2^1$ bersisa 2, $2^2$ bersisa 4, $2^3 = 8$ bersisa 1. Karena $2^3$ bersisa 1, sisa itu berulang dengan periode 3. Tulis $n = 3k + r$ dengan $r = 0$, $1$, atau $2$. Maka $2^n = (2^3)^k \cdot 2^r$ bersisa sama dengan $2^r$, yaitu 1, 2, atau 4. Jadi $2^n$ bersisa 1 tepat ketika $r = 0$. Jawab: $2^n - 1$ habis dibagi 7 tepat ketika $n$ kelipatan 3.`),

    // ================= Gelombang 2: soal tambahan =================
    // Ditaruh setelah semua soal lama supaya id soal lama tidak bergeser.

    // ---------- Tahap 1 ----------
    hitung('hitung-5', '🍇', 2, [2, 3, 4]), hitung('hitung-5', '🚗', 4, [3, 4, 5]), hitung('hitung-5', '🌙', 1, [2, 1, 3]),
    hitung('hitung-5', '🍊', 5, [4, 3, 5]), hitung('hitung-5', '🐱', 3, [1, 3, 2]), hitung('hitung-5', '🌳', 2, [3, 2, 1]),
    hitung('hitung-5', '🍓', 4, [5, 4, 3]), hitung('hitung-5', '🐘', 5, [5, 3, 4]),

    hitung('hitung-10', '🍎', 9, [8, 9, 10]), hitung('hitung-10', '⚽', 6, [6, 7, 8]), hitung('hitung-10', '🎈', 10, [9, 10, 8]),
    hitung('hitung-10', '🐟', 7, [8, 6, 7]), hitung('hitung-10', '🌸', 8, [7, 8, 9]), hitung('hitung-10', '🐶', 6, [5, 7, 6]),
    hitung('hitung-10', '🍌', 9, [10, 9, 7]), hitung('hitung-10', '🐦', 7, [7, 9, 8]),

    banding('🍇', 2, '🍊', 4, 'banyak'), banding('🐱', 5, '🐭', 3, 'sedikit'), banding('🌙', 6, '🌞', 8, 'banyak'),
    banding('🚌', 4, '🚗', 7, 'sedikit'), banding('🍎', 9, '🍌', 7, 'banyak'), banding('🐦', 3, '🐟', 6, 'sedikit'),
    banding('🎈', 8, '⚽', 5, 'sedikit'), banding('🌳', 10, '🌸', 9, 'banyak'),

    pola('pola-ab', ['🟡', '🔴', '🟡', '🔴', '🟡'], '🔴', ['🟡', '🔴', '🔵']),
    pola('pola-ab', ['🍇', '🍊', '🍇', '🍊'], '🍇', ['🍊', '🍇', '🍎']),
    pola('pola-ab', ['🐟', '🐦', '🐟', '🐦', '🐟', '🐦'], '🐟', ['🐦', '🐶', '🐟']),
    pola('pola-ab', ['🌳', '🌸', '🌳', '🌸', '🌳'], '🌸', ['🌸', '🌳', '🌙']),
    pola('pola-ab', ['🔵', '🟢', '🔵', '🟢'], '🔵', ['🟢', '🔵', '🔴']),
    pola('pola-ab', ['🍓', '🍌', '🍓', '🍌', '🍓'], '🍌', ['🍎', '🍓', '🍌']),
    pola('pola-ab', ['🐘', '🐭', '🐘', '🐭'], '🐘', ['🐘', '🐭', '🐱']),
    pola('pola-ab', ['🌙', '⚽', '🌙', '⚽', '🌙'], '⚽', ['🌙', '🎈', '⚽']),

    pola('pola-abc', ['🍎', '🍌', '🍇', '🍎', '🍌', '🍇', '🍎'], '🍌', ['🍇', '🍌', '🍎']),
    pola('pola-abc', ['🔴', '🔵', '🔵', '🔴', '🔵', '🔵', '🔴'], '🔵', ['🔴', '🟢', '🔵']),
    pola('pola-abc', ['🐶', '🐶', '🐱', '🐶', '🐶', '🐱'], '🐶', ['🐱', '🐶', '🐭']),
    pola('pola-abc', ['🌞', '🌙', '🌳', '🌞', '🌙', '🌳', '🌞', '🌙'], '🌳', ['🌞', '🌳', '🌙']),
    pola('pola-abc', ['⚽', '🎈', '🎈', '⚽', '🎈', '🎈', '⚽', '🎈'], '🎈', ['🎈', '⚽', '🍎']),
    pola('pola-abc', ['🟢', '🟡', '🔴', '🟢', '🟡', '🔴'], '🟢', ['🔴', '🟡', '🟢']),
    pola('pola-abc', ['🚌', '🚌', '🚗', '🚌', '🚌', '🚗', '🚌', '🚌'], '🚗', ['🚌', '🚗', '🐟']),
    pola('pola-abc', ['🍓', '🍊', '🍇', '🍓', '🍊', '🍇', '🍓'], '🍊', ['🍊', '🍇', '🍓']),

    pola('pola-tumbuh', ['2', '3', '4', '5'], '6', ['6', '7', '5']),
    pola('pola-tumbuh', ['10', '9', '8', '7'], '6', ['5', '6', '8']),
    pola('pola-tumbuh', ['5', '10', '15'], '20', ['16', '25', '20']),
    pola('pola-tumbuh', ['🔵🔵', '🔵🔵🔵', '🔵🔵🔵🔵'], '🔵🔵🔵🔵🔵', ['🔵🔵🔵', '🔵🔵🔵🔵🔵', '🔵🔵🔵🔵🔵🔵']),
    pola('pola-tumbuh', ['9', '7', '5'], '3', ['3', '4', '1']),
    pola('pola-tumbuh', ['3', '6', '9'], '12', ['10', '12', '11']),

    beda(['🍎', '🍌', '🚗', '🍇'], '🚗'), beda(['🐶', '🐱', '🐭', '🌳'], '🌳'), beda(['🔵', '🔵', '🔵', '🔴'], '🔴'),
    beda(['🚗', '🚌', '🚂', '🍓'], '🍓'), beda(['🌸', '🌸', '🌳', '🌸'], '🌳'), beda(['1', '2', '3', '🐟'], '🐟'),
    beda(['🐦', '🐟', '🐘', '⚽'], '⚽'), beda(['🟡', '🟢', '🟡', '🟡'], '🟢'),

    cerita('Semut lebih kecil dari kucing. Kucing lebih kecil dari kuda. Siapa yang paling kecil?', ['🐱', '🐜', '🐴'], '🐜'),
    cerita('Ada 3 kue di piring. Ibu menambah 2 kue. Sekarang ada berapa kue?', ['4', '5', '6'], '5'),
    cerita('Ada 5 balon. 2 balon terbang. Tinggal berapa balon?', ['2', '3', '4'], '3'),
    cerita('Dalam lomba lari, Dika di depan Nina. Nina di depan Oki. Siapa yang paling depan?', ['Nina', 'Oki', 'Dika'], 'Dika'),
    cerita('Aku punya 4 pensil. Aku memberi 1 pensil ke teman, lalu 1 pensil lagi ke adik. Sisa berapa pensil?', ['1', '2', '3'], '2'),
    cerita('Pohon lebih tinggi dari rumah. Rumah lebih tinggi dari pagar. Mana yang paling tinggi?', ['rumah', 'pohon', 'pagar'], 'pohon'),

    // ---------- Tahap 2 ----------
    hit('tambah-kurang', 36, '+', 47), hit('tambah-kurang', 58, '+', 29), hit('tambah-kurang', 81, '−', 36), hit('tambah-kurang', 70, '−', 24),
    hit('tambah-kurang', 245, '+', 178), hit('tambah-kurang', 600, '−', 275), hit('tambah-kurang', 99, '+', 99), hit('tambah-kurang', 503, '−', 267),
    hit('tambah-kurang', 318, '+', 467), hit('tambah-kurang', 1000, '−', 375), hit('tambah-kurang', 74, '+', 58), hit('tambah-kurang', 250, '−', 88),

    hit('kali-bagi', 7, '×', 8), hit('kali-bagi', 9, '×', 6), hit('kali-bagi', 11, '×', 7), hit('kali-bagi', 63, ':', 7),
    hit('kali-bagi', 81, ':', 9), hit('kali-bagi', 14, '×', 6), hit('kali-bagi', 84, ':', 4), hit('kali-bagi', 125, '×', 4),
    hit('kali-bagi', 144, ':', 12), hit('kali-bagi', 16, '×', 5), hit('kali-bagi', 108, ':', 9), hit('kali-bagi', 13, '×', 7),

    dari(1, 3, 18), dari(2, 5, 20), dari(3, 8, 24), dari(5, 6, 30), dari(1, 10, 70), dari(3, 5, 45),

    isi('pola-bilangan', 'Lanjutkan: 5, 10, 15, 20, ...', '25', 'Setiap langkah bertambah 5. 20 + 5 = 25.'),
    isi('pola-bilangan', 'Lanjutkan: 81, 27, 9, 3, ...', '1', 'Setiap langkah dibagi 3. 3 : 3 = 1.'),
    isi('pola-bilangan', 'Lanjutkan: 1, 3, 6, 10, 15, ...', '21', 'Bertambah 2, lalu 3, lalu 4, lalu 5, jadi berikutnya bertambah 6. 15 + 6 = 21.'),
    isi('pola-bilangan', 'Lanjutkan: 2, 6, 18, 54, ...', '162', 'Setiap langkah dikali 3. 54 × 3 = 162.'),
    isi('pola-bilangan', 'Lanjutkan: 50, 45, 40, 35, ...', '30', 'Setiap langkah berkurang 5. 35 − 5 = 30.'),
    isi('pola-bilangan', 'Lanjutkan: 1, 8, 27, 64, ...', '125', 'Ini bilangan pangkat tiga: 1×1×1, 2×2×2, 3×3×3, 4×4×4, lalu 5×5×5 = 125.'),

    isi('soal-cerita', 'Sebuah buku tebalnya 120 halaman. Dina membaca 15 halaman setiap hari. Berapa hari sampai buku itu selesai dibaca?', '8', '120 : 15 = 8 hari.'),
    isi('soal-cerita', 'Harga satu pensil 3.000 rupiah. Budi membeli 4 pensil dan membayar dengan uang 20.000 rupiah. Berapa rupiah kembaliannya?', '8000', '4 × 3.000 = 12.000, lalu 20.000 − 12.000 = 8.000.'),
    isi('soal-cerita', 'Ada 28 siswa yang dibagi menjadi kelompok beranggota 4 orang. Setiap kelompok mendapat 3 bola. Berapa bola yang dibutuhkan seluruhnya?', '21', '28 : 4 = 7 kelompok, lalu 7 × 3 = 21 bola.'),
    isi('soal-cerita', 'Sebuah kebun memiliki 6 baris pohon, tiap baris berisi 8 pohon. Sebanyak 5 pohon ditebang. Berapa pohon yang tersisa?', '43', '6 × 8 = 48, lalu 48 − 5 = 43.'),
    isi('soal-cerita', 'Ayah berumur 40 tahun dan Rudi berumur 10 tahun. Berapa tahun lagi umur ayah menjadi tepat 3 kali umur Rudi?', '5', 'Lima tahun lagi ayah berumur 45 dan Rudi 15, dan 45 = 3 × 15. Sebelum itu belum pernah tepat 3 kali: selisih umur selalu 30, jadi umur Rudi harus 15.'),
    isi('soal-cerita', 'Seutas pita sepanjang 90 cm dipotong menjadi 6 bagian sama panjang. Berapa cm panjang 4 bagian?', '60', '90 : 6 = 15 cm tiap bagian, lalu 4 × 15 = 60 cm.'),

    isi('teka-logika', 'Di sebuah lahan parkir ada sepeda (2 roda) dan mobil (4 roda). Seluruhnya ada 7 kendaraan dan 20 roda. Berapa banyak mobilnya?', '3', 'Kalau ketujuhnya sepeda, rodanya 14. Masih kurang 6 roda. Setiap mobil menambah 2 roda, jadi ada 3 mobil (dan 4 sepeda).'),
    isi('teka-logika', 'Aku sebuah bilangan. Jika aku dikurangi 5 lalu dikali 3, hasilnya 21. Berapakah aku?', '12', 'Bekerja mundur: 21 : 3 = 7, lalu 7 + 5 = 12.'),
    isi('teka-logika', 'Seekor katak berada di dasar sumur sedalam 6 meter. Setiap siang ia naik 3 meter, setiap malam ia turun 1 meter. Pada hari ke berapa ia keluar dari sumur?', '3', 'Akhir hari pertama ia di ketinggian 2 meter, akhir hari kedua di 4 meter. Pada siang hari ketiga ia naik dari 4 ke 7 meter, melewati 6 meter.'),
    isi('teka-logika', 'Dalam sebuah turnamen, 4 tim saling bertanding tepat satu kali. Berapa banyak pertandingan seluruhnya?', '6', 'Tim pertama bertanding 3 kali, tim kedua 2 pertandingan baru, tim ketiga 1 pertandingan baru. 3 + 2 + 1 = 6.'),

    // ---------- Tahap 3 ----------
    isi('tb-dasar', 'Berapa FPB dari 84 dan 126?', '42', '84 = 2² × 3 × 7 dan 126 = 2 × 3² × 7. FPB = 2 × 3 × 7 = 42.'),
    isi('tb-dasar', 'Berapa sisa pembagian 3¹⁰⁰ oleh 4?', '1', '3² = 9 bersisa 1 jika dibagi 4. Maka 3¹⁰⁰ = (3²)⁵⁰ bersisa 1.'),
    isi('tb-dasar', 'Berapa banyak bilangan dari 1 sampai 100 yang habis dibagi 3 atau 5?', '47', 'Kelipatan 3 ada 33, kelipatan 5 ada 20, dan kelipatan 15 (terhitung dua kali) ada 6. 33 + 20 − 6 = 47.'),
    isi('tb-dasar', 'Berapa bilangan prima terkecil yang lebih dari 50?', '53', '51 = 3 × 17 dan 52 genap. 53 tidak habis dibagi 2, 3, 5, maupun 7, jadi 53 prima.'),

    isi('aljabar-dasar', 'Jika 5x − 3 = 2x + 12, berapakah x?', '5', '3x = 15, jadi x = 5.'),
    isi('aljabar-dasar', 'Jika x + 1/x = 3, berapakah x² + 1/x²?', '7', 'Kuadratkan: x² + 2 + 1/x² = 9, jadi x² + 1/x² = 7.'),
    isi('aljabar-dasar', 'Berapakah 1 + 3 + 5 + ... + 99?', '2500', 'Ada 50 bilangan ganjil. Pasangkan 1 dengan 99, 3 dengan 97, dan seterusnya: 25 pasang yang masing-masing berjumlah 100. 25 × 100 = 2500.'),
    isi('aljabar-dasar', 'Jumlah tiga bilangan bulat berurutan adalah 72. Berapa bilangan yang terbesar?', '25', 'Bilangan tengahnya 72 : 3 = 24, jadi ketiganya 23, 24, 25.'),

    isi('kombinatorika-dasar', 'Berapa banyak cara memilih seorang ketua dan seorang wakil ketua dari 6 orang?', '30', 'Ketua: 6 pilihan. Wakil: 5 pilihan dari yang tersisa. 6 × 5 = 30.'),
    isi('kombinatorika-dasar', 'Berapa banyak diagonal sebuah segi enam?', '9', 'Dari tiap titik sudut ada 3 diagonal. 6 × 3 = 18, tetapi tiap diagonal terhitung dari kedua ujungnya. 18 : 2 = 9.'),
    isi('kombinatorika-dasar', 'Sebuah koin dilempar 3 kali. Berapa banyak urutan hasil yang memuat tepat 2 sisi gambar?', '3', 'Sisi angka muncul tepat sekali, pada lemparan pertama, kedua, atau ketiga. Ada 3 urutan.'),
    isi('kombinatorika-dasar', 'Berapa banyak susunan huruf berbeda yang bisa dibuat dari huruf-huruf kata MAMA?', '6', 'Pilih 2 dari 4 tempat untuk huruf M; sisanya diisi A. Banyak cara memilih 2 dari 4 adalah 6.'),

    isi('geometri-dasar', 'Keliling sebuah persegi adalah 36. Berapa luasnya?', '81', 'Panjang sisi 36 : 4 = 9. Luas 9 × 9 = 81.'),
    isi('geometri-dasar', 'Sebuah segitiga sama kaki memiliki sudut puncak 40°. Berapa derajat satu sudut alasnya?', '70', 'Kedua sudut alas sama besar dan berjumlah 180 − 40 = 140, jadi masing-masing 70.'),
    isi('geometri-dasar', 'Berapa derajat besar satu sudut dalam segi lima beraturan?', '108', 'Jumlah sudut dalam segi lima adalah 3 × 180 = 540. Dibagi 5 menjadi 108.'),
    isi('geometri-dasar', 'Sebuah persegi panjang berukuran 9 × 12. Berapa panjang diagonalnya?', '15', '9² + 12² = 81 + 144 = 225 = 15².'),

    bukti('bukti-pertama', 'Buktikan bahwa jumlah sebuah bilangan genap dan sebuah bilangan ganjil selalu ganjil.',
      'Tulis bilangan genap sebagai 2a dan bilangan ganjil sebagai 2b + 1, dengan a dan b bilangan bulat. Jumlahnya 2a + 2b + 1 = 2(a + b) + 1, yaitu satu lebihnya dari bilangan genap. Jadi jumlahnya ganjil.'),
    bukti('bukti-pertama', 'Buktikan bahwa selisih kuadrat dua bilangan bulat berurutan selalu ganjil.',
      'Tulis kedua bilangan sebagai n dan n + 1. Maka (n + 1)² − n² = n² + 2n + 1 − n² = 2n + 1, yang ganjil.'),
    bukti('bukti-pertama', 'Buktikan bahwa hasil kali tiga bilangan bulat berurutan selalu habis dibagi 3.',
      'Tulis ketiganya sebagai n, n + 1, n + 2. Sisa pembagian n oleh 3 adalah 0, 1, atau 2. Jika sisanya 0, maka n kelipatan 3. Jika sisanya 1, maka n + 2 kelipatan 3. Jika sisanya 2, maka n + 1 kelipatan 3. Dalam setiap kasus salah satu faktor adalah kelipatan 3, jadi hasil kalinya habis dibagi 3.'),
    bukti('bukti-pertama', 'Buktikan bahwa di antara 5 bilangan bulat sembarang, selalu ada dua bilangan yang selisihnya habis dibagi 4.',
      'Sisa pembagian sebuah bilangan bulat oleh 4 hanya mungkin 0, 1, 2, atau 3, yaitu 4 kemungkinan. Karena ada 5 bilangan, menurut prinsip sarang merpati dua di antaranya memiliki sisa yang sama. Selisih dua bilangan dengan sisa yang sama adalah kelipatan 4.'),

    // ---------- Tahap 4 ----------
    bukti('ol-aljabar', String.raw`Buktikan bahwa untuk semua bilangan real positif $x$ berlaku $x + \frac{1}{x} \ge 2$. Kapan kesamaan terjadi?`,
      String.raw`Karena $x > 0$, $$x + \frac{1}{x} - 2 = \frac{x^2 - 2x + 1}{x} = \frac{(x - 1)^2}{x} \ge 0.$$ Jadi $x + \frac{1}{x} \ge 2$, dengan kesamaan tepat ketika $x = 1$.`),
    bukti('ol-aljabar', String.raw`Buktikan bahwa untuk semua bilangan real $a$ dan $b$ berlaku $a^2 + b^2 \ge \frac{(a + b)^2}{2}$.`,
      String.raw`Perhatikan bahwa $2(a^2 + b^2) - (a + b)^2 = a^2 - 2ab + b^2 = (a - b)^2 \ge 0$. Maka $2(a^2 + b^2) \ge (a + b)^2$, dan membagi kedua ruas dengan 2 memberikan $a^2 + b^2 \ge \frac{(a + b)^2}{2}$. Kesamaan terjadi tepat ketika $a = b$.`),

    bukti('ol-kombinatorika', String.raw`Dari bilangan $1, 2, \dots, 2n$ dipilih $n + 1$ bilangan berbeda. Buktikan bahwa di antara bilangan terpilih selalu ada dua yang relatif prima.`,
      String.raw`Kelompokkan $1, 2, \dots, 2n$ menjadi $n$ pasangan bilangan berurutan: $\{1, 2\}, \{3, 4\}, \dots, \{2n - 1, 2n\}$. Karena dipilih $n + 1$ bilangan dari $n$ pasangan, menurut prinsip sarang merpati ada dua bilangan terpilih dari pasangan yang sama, yaitu dua bilangan berurutan $k$ dan $k + 1$. Setiap pembagi persekutuan $k$ dan $k + 1$ membagi selisihnya, yaitu 1. Jadi keduanya relatif prima.`),
    bukti('ol-kombinatorika', String.raw`Buktikan bahwa himpunan dengan $n$ anggota memiliki tepat $2^n$ himpunan bagian.`,
      String.raw`Sebut anggotanya $a_1, a_2, \dots, a_n$. Sebuah himpunan bagian ditentukan sepenuhnya oleh keputusan untuk setiap $a_i$: masuk atau tidak. Ada 2 pilihan untuk setiap anggota, pilihan-pilihan itu saling bebas, dan rangkaian pilihan yang berbeda menghasilkan himpunan bagian yang berbeda. Menurut aturan perkalian, banyak himpunan bagian adalah $2 \cdot 2 \cdots 2 = 2^n$ (termasuk himpunan kosong dan himpunan itu sendiri).`),

    bukti('ol-geometri', String.raw`Buktikan bahwa jumlah sudut dalam segi-$n$ konveks ($n \ge 3$) adalah $(n - 2) \cdot 180^\circ$.`,
      String.raw`Pilih satu titik sudut $A$ dan tarik semua diagonal dari $A$. Karena segi banyaknya konveks, diagonal-diagonal itu berada di dalam segi banyak. Dari $A$ ada $n - 3$ diagonal (ke setiap titik sudut selain $A$ dan dua tetangganya), dan $n - 3$ diagonal itu membagi segi banyak menjadi $n - 2$ segitiga. Sudut-sudut semua segitiga itu bersama-sama tepat membentuk sudut-sudut dalam segi banyak. Setiap segitiga berjumlah sudut $180^\circ$, jadi jumlah sudut dalam segi-$n$ adalah $(n - 2) \cdot 180^\circ$.`),
    bukti('ol-geometri', String.raw`Pada segitiga $ABC$ diketahui $AB = AC$. Buktikan bahwa $\angle B = \angle C$.`,
      String.raw`Misalkan $M$ titik tengah $BC$. Pada segitiga $ABM$ dan $ACM$ berlaku $AB = AC$ (diketahui), $BM = CM$ (karena $M$ titik tengah), dan $AM = AM$ (sisi bersama). Jadi kedua segitiga kongruen (sisi-sisi-sisi), sehingga sudut-sudut yang bersesuaian sama besar: $\angle ABM = \angle ACM$, yaitu $\angle B = \angle C$.`),

    bukti('ol-teori-bilangan', String.raw`Buktikan bahwa tidak ada bilangan bulat $x$ dan $y$ yang memenuhi $x^2 - 4y = 3$.`,
      String.raw`Persamaan itu berarti $x^2 = 4y + 3$, yaitu $x^2$ bersisa 3 jika dibagi 4. Jika $x$ genap, $x = 2k$, maka $x^2 = 4k^2$ bersisa 0. Jika $x$ ganjil, $x = 2k + 1$, maka $x^2 = 4k^2 + 4k + 1$ bersisa 1. Jadi kuadrat bilangan bulat hanya mungkin bersisa 0 atau 1 jika dibagi 4, tidak pernah 3. Maka tidak ada $x$ dan $y$ yang memenuhi.`),
    bukti('ol-teori-bilangan', String.raw`Misalkan $p$ bilangan prima dengan $p > 3$. Buktikan bahwa $p^2 - 1$ habis dibagi 24.`,
      String.raw`Tulis $p^2 - 1 = (p - 1)(p + 1)$. Karena $p$ prima dan $p > 3$, $p$ ganjil, jadi $p - 1$ dan $p + 1$ adalah dua bilangan genap berurutan. Salah satunya kelipatan 4, sehingga hasil kalinya habis dibagi $2 \cdot 4 = 8$. Selanjutnya, di antara tiga bilangan berurutan $p - 1$, $p$, $p + 1$ ada satu kelipatan 3; itu bukan $p$, karena $p$ prima dan $p > 3$. Jadi $(p - 1)(p + 1)$ habis dibagi 3. Karena 8 dan 3 relatif prima, $p^2 - 1$ habis dibagi 24.`),
  ];

  // ================= Soal buatan mesin =================
  // Dibangkitkan dari bibit tetap, jadi daftar dan id-nya selalu sama di setiap perangkat. Kunci dihitung, bukan diketik.
  // Jangan mengubah urutan, jumlah, atau bibit di bagian ini: id soal buatan akan bergeser dan catatan lama tidak cocok lagi.
  // Menambah soal buatan baru: tambahkan panggilan tambah(...) di AKHIR fungsi.
  function buatan() {
    let bibit = 20261127;
    const acak = n => { // mulberry32: hasil sama di semua mesin JavaScript
      bibit = (bibit + 0x6d2b79f5) | 0;
      let t = Math.imul(bibit ^ (bibit >>> 15), 1 | bibit);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * n);
    };
    const antara = (a, b) => a + acak(b - a + 1);
    const ambil = daftar => daftar[acak(daftar.length)];
    const kocok = daftar => { for (let i = daftar.length - 1; i > 0; i--) { const j = acak(i + 1); [daftar[i], daftar[j]] = [daftar[j], daftar[i]]; } return daftar; };
    const beda2 = daftar => { const a = ambil(daftar); let b; do b = ambil(daftar); while (b === a); return [a, b]; };
    const BENDA = ['🍎', '🍌', '🍇', '🍊', '🍓', '🐶', '🐱', '🐭', '🐘', '🐟', '🐦', '🚗', '🚌', '🌙', '🌞', '🌳', '🌸', '⚽', '🎈'];
    const POLA = BENDA.concat(['🔴', '🔵', '🟢', '🟡']);
    // tiga pilihan angka: kunci dan dua tetangga terdekat yang berbeda, di dalam [lo, hi]
    const tigaAngka = (n, lo, hi) => { const s = new Set([n]); while (s.size < 3) { const k = n + antara(-2, 2); if (k >= lo && k <= hi) s.add(k); } return kocok([...s]); };

    const hasil = [];
    const sidik = q => [q.skill, q.q, q.gambar || '', q.gambar ? '' : (q.pilihan || []).join(',')].join('|');
    const ada = new Set(SOAL.map(sidik));
    // tambah n soal unik; soal yang sama dengan soal yang sudah ada dibuang tanpa memakai nomor id
    const tambah = (n, buat) => {
      for (let k = 0, coba = 0; k < n && coba < n * 80; coba++) {
        const cadang = { ...nomor };
        const q = buat();
        if (ada.has(sidik(q))) { Object.assign(nomor, cadang); continue; }
        ada.add(sidik(q));
        hasil.push(q);
        k++;
      }
    };

    tambah(16, () => { const n = antara(1, 5); return hitung('hitung-5', ambil(BENDA), n, tigaAngka(n, 1, 5)); });
    tambah(24, () => { const n = antara(6, 10); return hitung('hitung-10', ambil(BENDA), n, tigaAngka(n, 4, 10)); });
    tambah(24, () => { const [a, b] = beda2(BENDA); const [na, nb] = beda2([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]); return banding(a, na, b, nb, ambil(['banyak', 'sedikit'])); });
    tambah(16, () => {
      const [a, b] = beda2(POLA), n = antara(4, 6);
      let c; do c = ambil(POLA); while (c === a || c === b);
      const deret = Array.from({ length: n }, (_, i) => (i % 2 ? b : a));
      return pola('pola-ab', deret, n % 2 ? b : a, kocok([a, b, c]));
    });
    tambah(16, () => {
      const [a, b] = beda2(POLA);
      let c; do c = ambil(POLA); while (c === a || c === b);
      const bentuk = ambil([[a, b, c], [a, a, b], [a, b, b]]), n = antara(6, 8); // selalu dua periode penuh terlihat
      let lain; do lain = ambil(POLA); while (bentuk.includes(lain));
      const pilihan = [...new Set(bentuk)];
      if (pilihan.length < 3) pilihan.push(lain);
      return pola('pola-abc', Array.from({ length: n }, (_, i) => bentuk[i % 3]), bentuk[n % 3], kocok(pilihan));
    });
    tambah(12, () => {
      const langkah = ambil([1, 2, 3, 5]) * ambil([1, -1]);
      const awal = langkah > 0 ? antara(1, 6) : antara(4 * -langkah, 4 * -langkah + 6);
      const deret = [0, 1, 2, 3].map(i => awal + i * langkah), berikut = awal + 4 * langkah;
      return pola('pola-tumbuh', deret.map(String), String(berikut), tigaAngka(berikut, 0, 99).map(String));
    });
    tambah(40, () => {
      if (acak(2)) return hit('tambah-kurang', antara(11, 499), '+', antara(11, 499));
      const a = antara(30, 999);
      return hit('tambah-kurang', a, '−', antara(11, a - 1));
    });
    tambah(40, () => {
      if (acak(2)) return hit('kali-bagi', antara(2, 12), '×', antara(2, 12));
      const b = antara(2, 12);
      return hit('kali-bagi', b * antara(2, 12), ':', b);
    });
    tambah(20, () => { const b = ambil([2, 3, 4, 5, 6, 8, 10]); return dari(antara(1, b - 1), b, b * antara(1, 9)); });
    tambah(20, () => {
      if (acak(3) === 0) { // dikali tetap
        const kali = ambil([2, 3]), awal = antara(1, 5), d = [0, 1, 2, 3].map(i => awal * kali ** i);
        return isi('pola-bilangan', 'Lanjutkan: ' + d.join(', ') + ', ...', String(d[3] * kali), 'Setiap langkah dikali ' + kali + '. ' + d[3] + ' × ' + kali + ' = ' + d[3] * kali + '.');
      }
      const beda = antara(2, 12), naik = acak(2) === 1;
      const awal = naik ? antara(1, 20) : antara(4 * beda + 1, 4 * beda + 20);
      const d = [0, 1, 2, 3].map(i => awal + (naik ? i : -i) * beda), berikut = naik ? d[3] + beda : d[3] - beda;
      return isi('pola-bilangan', 'Lanjutkan: ' + d.join(', ') + ', ...', String(berikut),
        'Setiap langkah ' + (naik ? 'bertambah ' : 'berkurang ') + beda + '. ' + d[3] + (naik ? ' + ' : ' − ') + beda + ' = ' + berikut + '.');
    });
    return hasil;
  }
  SOAL.push(...buatan());

  root.Bank = { TAHAP, SKILLS, HINTS, STRATEGI, JENIS_SALAH, SOAL };
})(globalThis);
