// Menyusun versi statis ke folder dist/, untuk hosting tanpa server seperti GitHub Pages.
// Versi statis berisi latihan lengkap; fitur AI tidak ikut karena butuh server.js dan kunci API.
// Jalankan: npm run build
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
// `node build.js vercel` menyusun public/ untuk Vercel: berkas yang sama, tetapi fitur AI dan log riset tetap hidup
// karena di sana ada server (api/index.js), dan tanpa service worker.
const VERCEL = process.argv[2] === 'vercel';
const OUT = path.join(DIR, VERCEL ? 'public' : 'dist');
const KATEX = path.join(DIR, 'node_modules', 'katex', 'dist');

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'katex', 'contrib'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'katex', 'fonts'), { recursive: true });

for (const f of ['app.js', 'model.js', 'soal.js', 'manifest.webmanifest', 'ikon.svg', 'ikon-180.png', 'ikon-192.png', 'ikon-512.png']) {
  fs.copyFileSync(path.join(DIR, f), path.join(OUT, f));
}

// Tandai halaman sebagai statis supaya app.js menyembunyikan tombol AI.
const TANDA = '<html lang="id" data-tema="bermain">';
const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
if (!html.includes(TANDA)) throw new Error('Penanda <html> di index.html berubah; sesuaikan build.js.');
fs.writeFileSync(path.join(OUT, 'index.html'), VERCEL ? html : html.replace(TANDA, '<html lang="id" data-tema="bermain" data-statis>'));

for (const f of ['katex.min.css', 'katex.min.js', path.join('contrib', 'auto-render.min.js')]) {
  fs.copyFileSync(path.join(KATEX, f), path.join(OUT, 'katex', f));
}
// Hanya huruf woff2: semua peramban modern memakainya lebih dulu, jadi format lain tidak pernah diminta.
for (const f of fs.readdirSync(path.join(KATEX, 'fonts')).filter(f => f.endsWith('.woff2'))) {
  fs.copyFileSync(path.join(KATEX, 'fonts', f), path.join(OUT, 'katex', 'fonts', f));
}
if (VERCEL) { console.log('public/ siap untuk Vercel.'); process.exit(0); }
fs.writeFileSync(path.join(OUT, '.nojekyll'), ''); // GitHub Pages: sajikan berkas apa adanya

// Service worker: daftar semua berkas untuk dipakai tanpa internet, dan versi baru di setiap build.
const isi = fs.readdirSync(OUT, { recursive: true }).filter(f => fs.statSync(path.join(OUT, f)).isFile())
  .map(f => f.split(path.sep).join('/')).filter(f => f !== '.nojekyll' && f !== 'index.html');
const sw = fs.readFileSync(path.join(DIR, 'sw.js'), 'utf8');
if (!sw.includes("['__BERKAS__']") || !sw.includes('__VERSI__')) throw new Error('Penanda di sw.js berubah; sesuaikan build.js.');
fs.writeFileSync(path.join(OUT, 'sw.js'), sw.replace("['__BERKAS__']", JSON.stringify(['./', ...isi])).replace('__VERSI__', new Date().toISOString().replace(/\D/g, '').slice(0, 14)));

const berkas = fs.readdirSync(OUT, { recursive: true }).filter(f => fs.statSync(path.join(OUT, f)).isFile());
console.log(`dist/ siap: ${berkas.length} berkas.`);
