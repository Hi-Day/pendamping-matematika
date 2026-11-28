# Pendamping Matematika

App latihan matematika empat tahap, dari usia 5 tahun sampai tingkat olimpiade. Rancangan lengkap: `../docs/03-rancangan-app.md`.

## Menjalankan

```
npm install
npm start
```

Buka `http://localhost:8787` di komputer, atau `http://<alamat-IP-komputer>:8787` di tablet yang memakai wifi yang sama.

Fitur AI butuh kunci API OpenRouter di komputer server. Model bawaannya `deepseek/deepseek-v4.1-flash-1017`; ganti lewat `MODEL_AI`.

```
$env:OPENROUTER_API_KEY = "..."   # PowerShell, lalu npm start
```

Tanpa kunci, latihan tetap berjalan penuh; hanya tombol AI yang menampilkan pesan belum siap.

## Mode riset (telemetri)

Versi berserver (`npm start`) mencatat data penelitian. Versi statis (GitHub Pages) **tidak** mencatat apa pun, karena tidak punya server: untuk riset, bagikan alamat server, bukan alamat GitHub Pages.

- **Persetujuan.** Setiap profil melihat layar "Ikut penelitian?" sebelum apa pun dicatat. Yang menolak tetap bisa memakai semua fitur. Isi `KONTAK_RISET` di `app.js` dengan nama dan kontak peneliti, dan sesuaikan kalimat persetujuan dengan izin etik Anda. Jika kalimatnya berubah, naikkan `VERSI_SETUJU`.
- **Penyimpanan.** Basis data libSQL, satu baris per peristiwa. Di komputer sendiri berupa berkas `data-riset/riset.db` (ganti foldernya dengan `DIR_RISET`); di hosting berupa basis data Turso lewat `TURSO_DATABASE_URL` dan `TURSO_AUTH_TOKEN`. Peserta dikenali lewat kode acak per profil; nama, nama profil, dan alamat IP tidak disimpan. Folder `data-riset/` tidak ikut ke git.
- **Penarikan diri.** Tombol di tab Data menghapus semua baris peserta dari server.
- **Unduhan.** Atur `KUNCI_RISET` (rahasia panjang), lalu buka `/api/riset/unduh?kunci=...` untuk mengunduh semua log sebagai satu JSONL. Tanpa `KUNCI_RISET`, alamat itu mati.

Setiap baris memuat `pid` (peserta), `sid` (satu pemuatan halaman), `seq` (urutan dalam `sid`), `t` (jam perangkat, ms), `ts` (jam server), dan `jenis`. Baris bisa terkirim dua kali bila jaringan putus: buang duplikat berdasarkan `pid`, `sid`, `seq`.

| `jenis` | Kapan | Isi utama |
| --- | --- | --- |
| `setuju`, `buka`, `kenalan` | Persetujuan, app dibuka, pengantar selesai | versi persetujuan, usia (opsional), versi app, peramban, ukuran layar, tahap, didampingi |
| `layar`, `tahap`, `terlihat`, `galat` | Pindah layar, ganti tahap, tab disembunyikan atau kembali, galat skrip | nama layar, keterampilan dikuasai |
| `sesi_mulai`, `sesi_selesai`, `sesi_tutup` | Awal dan akhir sesi | tes atau latihan, jumlah soal, berhenti dini, menit, siapa yang mengajak |
| `soal_tampil`, `bacakan` | Soal muncul, tombol suara | id soal, keterampilan, mode |
| `tebak`, `strategi`, `rencana` | Langkah 1 | perkiraan, strategi, teks rencana |
| `jawab`, `buntu`, `hint`, `menyerah`, `bukti_selesai` | Langkah 2, setiap percobaan | masukan, benar atau salah, percobaan ke berapa, tingkat petunjuk, draf |
| `ai`, `ai_gagal` | Setiap panggilan AI | usaha anak, jawaban AI, model, token, lama tunggu |
| `catat`, `refleksi` | Langkah 3 dan 4 | catatan lengkap soal (`rekam`), perkiraan cocok, jenis kesalahan, catatan jurnal |
| `sim_mulai`, `sim_kumpul`, `sim_hasil` | Simulasi lomba | prediksi, waktu, jawaban, nilai sendiri, analisis |
| `usul`, `soal_tambah`, `ekspor`, `impor`, `hapus_lokal` | Layar orang tua / pelatih | soal yang disetujui atau ditolak, jumlah catatan |

Peristiwa per soal membawa `ms`: waktu sejak soal tampil. Cocokkan dengan `terlihat` untuk membuang jeda saat tab ditinggal. Profil yang mengimpor cadangan ditandai `impor`: riwayat impornya tidak punya log rinci.

### Membuka untuk umum

App terpasang di Vercel: https://pendamping-matematika.vercel.app. `vercel.json` menyusun berkas statis ke `public/` (`node build.js vercel`) dan mengarahkan semua `/api/*` ke `api/index.js`, yang memakai `server.js`. Untuk memperbarui: `npx vercel deploy --prod`.

Variabel lingkungan di Vercel (`npx vercel env add NAMA production`, lalu deploy ulang):

| Nama | Guna |
| --- | --- |
| `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` | Basis data riset. Tanpa ini log dan fitur AI ditolak (503); app menahan log di perangkat dan mengirimnya setelah server siap |
| `OPENROUTER_API_KEY` | Fitur AI (model: `MODEL_AI`, bawaan `deepseek/deepseek-v4.1-flash-1017`) |
| `KUNCI_RISET` | Mengaktifkan unduhan data riset |

- Vercel tidak punya cakram tetap, jadi di sana data riset hanya bisa disimpan di Turso. Di hosting lain dengan cakram tetap, berkas lokal cukup.
- Pemakaian AI dibatasi per jam: `BATAS_AI_IP` (bawaan 120 per alamat IP, hanya peredam) dan `BATAS_AI_JAM` (bawaan 600 total, dihitung di basis data). Batas total inilah yang membatasi tagihan API. Di balik proxy selain Vercel, atur `PERCAYA_PROXY=1` supaya alamat IP pengguna terbaca.
- Tiap peserta dibatasi 20 MB log, dan server menolak peserta baru setelah 20.000 peserta.

## Versi statis (GitHub Pages)

```
npm run build
```

Perintah ini menyusun folder `dist/` yang bisa ditaruh di hosting statis mana pun. Versi statis berisi latihan lengkap keempat tahap, jurnal, simulasi lomba, dan rumus. Fitur AI tidak ikut, karena butuh `server.js` dan kunci API; tombolnya disembunyikan otomatis. Semua catatan belajar tetap tersimpan di peramban perangkat masing-masing, tidak dikirim ke mana pun; karena itu versi statis juga tidak menghasilkan data riset.

Untuk memperbarui situs: jalankan `npm run build`, lalu dorong isi `dist/` ke cabang `gh-pages`.

Versi statis juga bisa dipasang ke layar utama dan dibuka tanpa internet (`manifest.webmanifest`, `sw.js`).

## Profil, cadangan, dan pengguna baru

- **Profil:** beberapa profil per perangkat, masing-masing dengan catatan sendiri. Dibuka dari nama profil di pojok kiri atas beranda.
- **Cadangan:** tab Data punya ekspor dan impor berkas JSON. Impor menimpa catatan profil aktif setelah konfirmasi, dan berkas yang rusak ditolak. Beranda mengingatkan bila 14 hari belum ada cadangan.
- **Pengguna baru** melihat pengantar singkat: penjelasan untuk orang tua, pilihan tahap, dan apakah anak didampingi. Anak yang belajar sendiri tetap diminta menceritakan caranya, tanpa penilaian orang tua.
- **Tab Panduan** di layar orang tua / pelatih menjelaskan cara kerja, peran orang dewasa, dan privasi.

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
| `soal.js` | Peta 23 keterampilan, petunjuk lima tingkat, dan 510 soal (228, 208, 50, 24 per tahap): 282 ditulis tangan dan 228 dibangkitkan mesin dari bibit tetap dengan kunci terhitung |
| `model.js` | Model siswa dan aturan: pemilihan soal, prasyarat, pemeriksaan jawaban ketik, pemilihan soal simulasi |
| `app.js`, `index.html` | Tampilan latihan, simulasi lomba, dan layar orang tua / pelatih |
| `server.js` | Penyaji berkas dan perantara ke model AI lewat OpenRouter (ringkasan, usulan soal, pertanyaan pancingan, pembanding bukti) |
| `test.js` | Pemeriksaan bank soal dan aturan: `npm test` |

## Hal yang perlu diketahui

- **Bank soal tahap 4 baru tingkat awal olimpiade.** Ke-24 soalnya adalah bukti klasik (ketaksamaan dasar, sarang merpati, √2 irasional, dan sejenisnya), jauh di bawah tingkat IMO. Soal tingkat lomba ditambahkan lewat "Tambah soal bukti" dari pelatih atau arsip lomba, lengkap dengan solusinya.
- **Soal dan solusi ditulis AI dan belum ditinjau guru.** Ke-282 soal tulisan tangan sudah diperiksa ulang satu kali oleh peninjau AI terpisah: tidak ditemukan kunci atau bukti yang salah, dan soal yang ambigu serta celah kecil di lima bukti sudah diperbaiki. Itu bukan pengganti tinjauan manusia.
- **Jawaban ketik menerima satuan dan awalan** ("70°", "Rp 8.000", "x = 6") selama hanya ada satu bilangan.
- **Nilai bukti adalah nilai sendiri.** App tidak bisa memastikan sebuah bukti benar. Tulisan anak tersimpan di jurnal supaya pelatih bisa memeriksanya.
- **Rumus ditulis dalam LaTeX di antara tanda dolar** (`$\frac{a}{b}$`, atau `$$...$$` untuk baris tersendiri) dan dirender KaTeX, yang disajikan dari komputer sendiri sehingga tablet tidak butuh internet. Ini berlaku di soal, solusi, tulisan anak, dan jawaban AI; kolom tulis bukti punya pratinjau. Soal tahap 4 sudah memakai LaTeX; soal tahap 2 dan 3 masih memakai teks biasa (², √). `npm test` memeriksa bahwa setiap rumus di bank soal bisa dirender.
- **Petunjuk berlaku per jenis keterampilan, bukan per soal.**
- **Data tersimpan di peramban (localStorage, batas sekitar 5 MB).** Menghapus data peramban menghapus catatan; ekspor secara berkala. Untuk pemakaian bertahun-tahun, penyimpanan perlu dipindah sebelum batas itu tercapai.
- **Ke AI dikirim:** angka latihan per keterampilan (ringkasan), teks soal dan solusi, serta jawaban atau tulisan anak saat tombol AI ditekan. Nama dan identitas anak tidak dikirim, kecuali jika anak menuliskannya sendiri di jawabannya.
- **Server mendengarkan di semua antarmuka jaringan.** Siapa pun yang bisa menjangkaunya bisa memakai fitur AI sampai batas per jam; lihat "Membuka untuk umum".

## Lisensi

- **Kode:** MIT, lihat `LICENSE`.
- **Bank soal** (isi `soal.js`: soal, kunci, solusi, bukti, petunjuk): CC BY 4.0, lihat `LICENSE-SOAL.md`. Boleh dipakai dan diubah dengan mencantumkan sumber.
- **KaTeX**, yang ikut disajikan untuk merender rumus, memakai lisensi MIT dari pembuatnya.

Sumbangan soal dan perbaikan diterima lewat *issue* atau *pull request*; soal baru perlu disertai solusi yang sudah diperiksa.
