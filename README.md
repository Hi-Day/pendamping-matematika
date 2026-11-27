# Pendamping Matematika

App latihan matematika empat tahap, dari usia 5 tahun sampai tingkat olimpiade. Rancangan lengkap: `../docs/03-rancangan-app.md`.

## Menjalankan

```
npm install
npm start
```

Buka `http://localhost:8787` di komputer, atau `http://<alamat-IP-komputer>:8787` di tablet yang memakai wifi yang sama.

Fitur AI butuh kunci API Claude di komputer server:

```
$env:ANTHROPIC_API_KEY = "..."   # PowerShell, lalu npm start
```

Tanpa kunci, latihan tetap berjalan penuh; hanya tombol AI yang menampilkan pesan belum siap.

## Versi statis (GitHub Pages)

```
npm run build
```

Perintah ini menyusun folder `dist/` yang bisa ditaruh di hosting statis mana pun. Versi statis berisi latihan lengkap keempat tahap, jurnal, simulasi lomba, dan rumus. Fitur AI tidak ikut, karena butuh `server.js` dan kunci API; tombolnya disembunyikan otomatis. Semua catatan belajar tetap tersimpan di peramban perangkat masing-masing, tidak dikirim ke mana pun.

Untuk memperbarui situs: jalankan `npm run build`, lalu dorong isi `dist/` ke cabang `gh-pages`.

## Empat tahap

| Tahap | Usia | Bentuk soal | Yang dilatih selain matematika | Peran AI |
| --- | --- | --- | --- | --- |
| 1. Bermain | 5 sampai 7 | Pilihan bergambar, soal dibacakan | Menebak gampang atau susah, bercerita ke orang tua | Tidak ada di depan anak |
| 2. Fondasi | 8 sampai 10 | Jawaban diketik | Memilih strategi, jurnal kesalahan | Satu pertanyaan pancingan setelah anak mencoba |
| 3. Pra-olimpiade | 11 sampai 13 | Jawaban diketik, lalu bukti pertama | Menulis rencana, menilai bukti sendiri | Pertanyaan pancingan, pembanding bukti |
| 4. Olimpiade | 14 sampai 18 | Bukti, simulasi lomba 4,5 jam | Memperkirakan hasil, analisis pascalomba | Rekan latihan, bukan penilai akhir |

Keterampilan terbuka lewat prasyarat: dikuasai berarti 4 dari 5 percobaan terakhir benar sendiri. Tahap dipilih lewat tombol "Pilih tahap" di beranda: tahap di bawah yang dipilih dianggap sudah lewat, dan catatan belajar tidak terhapus saat berpindah.

Aturan yang ditegakkan sistem, bukan AI:

- Soal terkunci sampai anak menyatakan perkiraannya (dan strategi atau rencananya di tahap 2 ke atas).
- Bantuan baru terbuka setelah ada percobaan: jawaban salah, atau untuk bukti, tulisan minimal 30 karakter.
- AI hanya menerima soal, solusi tertulis, dan usaha anak, lalu membalas satu pertanyaan. AI tidak memilih soal dan tidak memberi nilai.
- Tes tanpa bantuan dan simulasi lomba tidak punya tombol bantuan sama sekali.

## Tampilan

Requirement tampilan ada di `../docs/04-requirement-ui-ux.md`. Ringkasnya: tiga tema dipilih otomatis dari tahap soal (Bermain, Fondasi, Fokus), setiap layar soal menampilkan bilah kemajuan dan penunjuk empat langkah, ucapan pendamping muncul di satu gelembung, dan layar orang tua / pelatih dibagi menjadi empat tab. Huruf memakai huruf sistem dan ikon ditanam sebagai SVG, jadi tidak ada permintaan ke internet.

## Isi

| Berkas | Isi |
| --- | --- |
| `soal.js` | Peta 23 keterampilan, petunjuk lima tingkat, dan 282 soal (120, 88, 50, 24 per tahap) |
| `model.js` | Model siswa dan aturan: pemilihan soal, prasyarat, pemeriksaan jawaban ketik, pemilihan soal simulasi |
| `app.js`, `index.html` | Tampilan latihan, simulasi lomba, dan layar orang tua / pelatih |
| `server.js` | Penyaji berkas dan perantara ke Claude (ringkasan, usulan soal, pertanyaan pancingan, pembanding bukti) |
| `test.js` | Pemeriksaan bank soal dan aturan: `npm test` |

## Hal yang perlu diketahui

- **Bank soal tahap 4 baru tingkat awal olimpiade.** Ke-24 soalnya adalah bukti klasik (ketaksamaan dasar, sarang merpati, √2 irasional, dan sejenisnya), jauh di bawah tingkat IMO. Soal tingkat lomba ditambahkan lewat "Tambah soal bukti" dari pelatih atau arsip lomba, lengkap dengan solusinya.
- **Semua soal dan solusi ditulis AI dan belum ditinjau manusia.** Kunci jawaban tahap 1 dan soal hitung tahap 2 dihitung otomatis; sisanya diketik dan perlu diperiksa.
- **Nilai bukti adalah nilai sendiri.** App tidak bisa memastikan sebuah bukti benar. Tulisan anak tersimpan di jurnal supaya pelatih bisa memeriksanya.
- **Rumus ditulis dalam LaTeX di antara tanda dolar** (`$\frac{a}{b}$`, atau `$$...$$` untuk baris tersendiri) dan dirender KaTeX, yang disajikan dari komputer sendiri sehingga tablet tidak butuh internet. Ini berlaku di soal, solusi, tulisan anak, dan jawaban AI; kolom tulis bukti punya pratinjau. Soal tahap 4 sudah memakai LaTeX; soal tahap 2 dan 3 masih memakai teks biasa (², √). `npm test` memeriksa bahwa setiap rumus di bank soal bisa dirender.
- **Petunjuk berlaku per jenis keterampilan, bukan per soal.**
- **Data tersimpan di peramban (localStorage, batas sekitar 5 MB).** Menghapus data peramban menghapus catatan; ekspor secara berkala. Untuk pemakaian bertahun-tahun, penyimpanan perlu dipindah sebelum batas itu tercapai.
- **Ke AI dikirim:** angka latihan per keterampilan (ringkasan), teks soal dan solusi, serta jawaban atau tulisan anak saat tombol AI ditekan. Nama dan identitas anak tidak dikirim, kecuali jika anak menuliskannya sendiri di jawabannya.
- **Server mendengarkan di seluruh jaringan lokal** supaya tablet bisa terhubung. Jalankan hanya di wifi rumah.
