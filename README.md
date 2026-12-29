# Project Arona · Ascjul Nur Hidayah

Portofolio statis di root dan dashboard React di `admin/` berbagi data proyek dan sertifikat dari Supabase. Docker membangun keduanya lalu menyajikannya melalui Nginx. Folder `portfolio/` merupakan salinan lama dan tidak ikut dalam build.

## Jalankan dengan Docker

Dari root repo, jalankan Docker Desktop atau Docker Engine dan Compose. Build pertama memerlukan akses registry Docker dan npm.

```sh
docker compose up --build -d --wait
docker compose ps
```

- [Portofolio](http://localhost:3000/)
- [Dashboard](http://localhost:3000/admin/)
- Gunakan `docker compose logs web` untuk melihat log dan `docker compose down` untuk menghentikan aplikasi.
- Port terikat ke loopback. Untuk mengubahnya, isi `PORT` dalam `.env` di root.

Secara bawaan aplikasi membaca konfigurasi Supabase Cloud di `assets/js/config.js`. Aksi admin memengaruhi backend yang dipilih. Untuk pengujian terpisah gunakan Supabase lokal atau proyek uji. Compose root tidak menjalankan migrasi atau mengubah akun.

### Jika web gagal berjalan

Jalankan `sh scripts/recover-web.sh` dari terminal yang bisa mengakses Docker Desktop dan memiliki curl. Skrip membangun ulang layanan web, menunggu pemeriksaan kesehatan, lalu menguji halaman publik, modul JavaScript, dan rute dashboard. Jika gagal, periksa pesan build, status, dan log yang tampil. Skrip tidak menghapus volume atau mengubah layanan Supabase.

## Konfigurasi Supabase

Untuk mengganti backend, salin `.env.example` menjadi `.env` di root dan isi kedua variabel berikut. Nilai masuk ke bundle browser saat build. Jalankan ulang perintah build Docker setelah menggantinya.

```dotenv
VITE_SUPABASE_URL=http://localhost:8000
VITE_SUPABASE_ANON_KEY=sb_publishable_...
```

Gunakan URL yang dapat diakses dari browser serta publishable key atau anon key. Jangan gunakan service role atau secret key.

### Stack lokal opsional

Untuk instalasi baru tanpa `supabase-docker/.env`, jalankan langkah berikut. Skrip pembuatan kunci menampilkan rahasia di terminal. Simpan secara privat dan jangan jalankan ulang pada instalasi aktif.

```sh
cd supabase-docker
cp -n .env.example .env
sh utils/generate-keys.sh --update-env
sh utils/add-new-auth-keys.sh --update-env
```

Tinjau pengaturan dan ganti kredensial contoh sesuai [panduan stack](supabase-docker/README.md). Jalankan `sh run.sh start`. Gunakan nilai `SUPABASE_PUBLIC_URL` dan `SUPABASE_PUBLISHABLE_KEY` untuk kedua variabel frontend di root. Kembali ke root sebelum menjalankan Compose aplikasi.

### Database dan akun

Jalankan `npm run db:check` dari root. Ikuti [panduan database](supabase/README.md) untuk menjalankan [repair.sql](supabase/repair.sql) di SQL Editor dan mendaftarkan akun terkonfirmasi bila diperlukan.

Pastikan pendaftaran publik dinonaktifkan untuk instalasi satu admin. Bucket `portfolio-assets` bersifat publik. Unggah hanya media yang boleh dilihat pengunjung. Batas per file 5 MiB. Data di `supabase/seed.sql` hanya contoh.

Setelah login, tambah proyek dan sertifikat dengan media lalu muat ulang halaman publik. Proyek unggulan muncul dahulu. Jika API gagal, situs menampilkan pratinjau lokal tiga komponen repo dan tombol coba lagi. Jika API mengembalikan daftar kosong, situs menampilkan keadaan kosong.

## Pengembangan tanpa Docker

Gunakan Node.js 22.13+ dan Python 3. Jalankan `npm run setup:pdf` sekali untuk memasang PDF.js sebelum build lokal. Docker dan GitHub Actions menjalankan langkah ini otomatis. Jalankan `npm run dev` untuk membangun dan menyajikan `dist/` di port 3000. Mulai ulang setelah mengedit file. Jalankan dashboard di terminal kedua.

```sh
npm --prefix admin ci
npm --prefix admin run dev
```

Buka [Vite admin](http://localhost:5173/admin/). Gunakan `.env` di root agar kedua aplikasi memakai proyek yang sama. Hapus konfigurasi lama di `admin/.env` jika sudah tidak dipakai.

- `npm test` menguji pemetaan data, kegagalan API, dan validasi form.
- `npm run build` menghasilkan situs publik di `dist/`.
- `npm run build:all` juga membangun `admin/dist/` setelah instalasi dependensi admin.
- GitHub Pages hanya memublikasikan `dist/`. Gunakan opsi GitHub Actions untuk Pages.
- Edit profil, riwayat, dan kontak di `assets/js/data.js`, serta gaya publik di `assets/css/site.css`. Dashboard menggunakan Tailwind CSS.
