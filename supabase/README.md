# Database Project Arona

Gunakan proyek Supabase yang sama untuk halaman publik dan dashboard. Konfigurasi bawaan ada di `assets/js/config.js`. Variabel `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` di `.env` root menggantikan keduanya. Gunakan Node.js 22 dari root repo untuk perintah npm berikut.

## Periksa koneksi

Jalankan `npm run db:check`. Perintah ini memeriksa endpoint Auth dan akses baca publik ke kolom yang dipakai aplikasi. Hasilnya tidak memuat isi baris atau kunci. Pemeriksaan ini belum menguji password, hak tulis, atau unggahan.

| Hasil | Langkah |
| --- | --- |
| EAI_AGAIN atau ENOTFOUND | Periksa DNS dan URL proyek dari mesin yang menjalankan tes. |
| HTTP 401 | Cocokkan publishable key atau anon key dengan URL proyek. |
| PGRST205 atau 42P01 | Periksa tabel dan skema Data API. |
| 42703 atau PGRST204 | Periksa kolom yang diperlukan. |
| PGRST202 | Periksa fungsi is_portfolio_admin dan cache skema. |
| 42501 atau HTTP 403 | Periksa grant, kebijakan RLS, dan akun admin. |
| 0 baris publik | Bandingkan dengan hitungan SQL. Jika SQL juga nol, tabel belum berisi konten. |

## Perbaiki skema

1. Pastikan proyek tujuan benar dan tinjau kebijakan khusus yang ada. Buka **SQL Editor** sebagai pemilik proyek dan jalankan seluruh [repair.sql](repair.sql). File ini menjalankan migrasi 001–005 dalam satu transaksi. Untuk membuat ulang file setelah mengedit migrasi, jalankan `npm run db:prepare`.
2. Periksa hasil `projects`, `certificates`, `confirmed_admins`, dan `public_bucket`. Skrip membuat tabel yang belum ada, menambah kolom pendukung yang hilang, memperbarui trigger, fungsi, hak akses, dan kebijakan bawaan repo. Semua proyek, sertifikat, dan media di bucket portfolio-assets menjadi dapat dibaca publik. Jangan gunakan bucket ini untuk berkas privat.
3. Jika admin belum terdaftar, buat atau konfirmasi akun melalui **Authentication → Users**. Periksa alamat yang telah diisi di [authorize-admin.sql](authorize-admin.sql), jalankan di SQL Editor, lalu pastikan hasil `admin_registered` bernilai `true`. Skrip tidak mengganti password atau mencabut admin lain.
4. Jalankan `npm run db:check` lagi dan `sh scripts/recover-web.sh` untuk menerapkan perubahan aplikasi. Masuk kembali ke `/admin/`, unggah satu gambar uji, simpan, dan muat ulang situs publik. Batas unggahan 5 MiB per berkas.

Skrip perbaikan tidak memulihkan baris yang terhapus, mengimpor seed, mengubah tipe kolom lama, atau menghapus kebijakan kustom di luar nama yang dikelola repo. Jika struktur lama memakai nama berbeda untuk id atau title, periksa pemetaannya sebelum migrasi. Hindari menjalankan seed pada database produksi.
