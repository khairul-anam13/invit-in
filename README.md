# Ulem: sewa undangan pernikahan digital

Next.js 16 + pnpm. Satu aplikasi untuk banyak undangan:

| Alamat | Untuk | Isi |
|---|---|---|
| `/` | calon klien | katalog tema dan tombol pesan lewat WhatsApp |
| `/demo/{tema}` | calon klien | contoh tiap tema dengan data fiktif |
| `/admin` | Anda (pemilik) | daftar sewa, buat undangan, harga, lunas, masa tayang, tema, akses klien |
| `/kelola/{undangan}` | klien dan Anda | isi undangan, daftar tamu, kirim WhatsApp, ucapan, unduh CSV |
| `/{undangan}` | tamu | undangan umum, nama tamu lewat `?to=Nama` |
| `/{undangan}/{tamu}` | tamu | undangan pribadi dengan nama tamu di sampul |

Undangan Sri & Agus sekarang ada di `/sri-agus`, tidak lagi di `/`.

## Menjalankan

```bash
pnpm install
cp .env.example .env.local   # lalu isi ADMIN_PASSWORD dan SESSION_SECRET
pnpm dev                     # http://localhost:3000
```

Produksi: `pnpm build && pnpm start`.

## Alur sewa

1. Masuk ke `/admin/masuk` dengan `ADMIN_PASSWORD`.
2. *Buat undangan*: isi nama klien, nama mempelai, tanggal, alamat undangan, tema, harga.
   Status awal *Draf*: tamu belum bisa membuka, Anda dan klien bisa melihat pratinjau.
3. Kata sandi klien tampil sekali sesudah undangan dibuat. Di halaman *Atur* ada tombol
   untuk membuat sandi baru dan mengirimnya ke klien lewat WhatsApp dari HP Anda.
4. Klien masuk di `/kelola/masuk` dengan alamat undangan dan sandi itu, lalu melengkapi
   acara, lokasi, dan teks di menu *Isi undangan*, mengisi daftar tamu, dan mengirim.
5. Ubah status ke *Aktif* setelah lunas. Lewat tanggal *Tayang sampai*, undangan tertutup
   sendiri untuk tamu. *Nonaktif* menutupnya kapan saja tanpa menghapus data.

Di halaman *Atur*, tombol *Coba* membuka undangan klien dengan tema lain tanpa mengubahnya.
*Pakai* mengganti tema untuk semua tamu.

## Tema

| Tema | Gaya | Pembuka | Musik |
|---|---|---|---|
| Janur Lurik | Jawa klasik | dua daun regol berayun, aksara Jawa, weton | gamelan slendro |
| Kelir | Jawa modern | gunungan berputar, blencong menyala, bayangan wayang | gamelan slendro |
| Diorama | 3D interaktif | amplop dibuka, bukit kertas berdiri seperti buku pop-up, bergeser saat HP dimiringkan | kotak musik |
| Karcis | modern catchy | karcis disobek, kartu gosok tanggal, warna blok | kotak musik |
| Surat | sederhana | sampul terangkat, tipografi bersih | kotak musik |
| Mizuhiki | Jepang modern | simpul tali amplop dilepas, nama tegak, kotak ramalan omikuji | koto |
| Kameo | klasik estetik | liontin terbuka, relief porselen, medali mempelai bisa dibalik | kotak musik |
| Boncengan | animasi vektor | skuter menyapu sampul, lalu melaju dari pagi sampai malam mengikuti guliran | kotak musik |
| Piksel | pixel love | layar judul 8-bit, permainan lompat mengumpulkan hati | 8-bit |
| Klise | fotografi | jendela bidik dan rana kamera, lembar kontak yang bisa diperbesar | kotak musik |

Musik disintesis di peramban, tanpa file audio. Klien bisa mematikannya di *Isi undangan*.
Semua tema menghormati pengaturan "kurangi gerakan" di HP.

Kode tema ada di `src/components/tema/{nama}/`. Bagian yang sama (RSVP, ucapan, peta,
hitung mundur, musik) ada di `src/components/tema/shared/`. Daftar tema di `src/lib/tema.ts`.

## Foto

Klien mengunggah sampai 12 foto di *Isi undangan*. Peramban mengecilkan foto sebelum dikirim,
lalu server menyimpannya di tabel `photos` dan menyajikannya lewat `/foto/{id}`. Foto pertama
menjadi foto utama. Klise dan Kameo menampilkan foto; keduanya tetap utuh tanpa foto.

Foto di halaman contoh adalah ilustrasi buatan `scripts/foto-contoh.mjs`. Untuk menggantinya,
timpa berkas di `public/contoh/` dengan nama dan rasio yang sama.

## Kirim WhatsApp

- **Tanpa pengaturan**: tombol *Kirim WA* membuka WhatsApp dengan pesan sudah terisi.
  Pilih beberapa tamu lalu *Kirim satu per satu* untuk mengirim berurutan.
- **Otomatis**: daftar di fonnte.com, sambungkan nomor pengirim, isi `FONNTE_TOKEN`.
  Tombol *Kirim otomatis* muncul dan mengirim dengan jeda 4 sampai 9 detik per pesan.

Template pesan diatur per undangan di menu *Pesan WhatsApp*.
Penanda: `{nama}`, `{pasangan}`, `{tanggal}`, `{link}`, `{kelompok}`.

## Database

Kosongkan `DATABASE_URL` untuk memakai file lokal `data/undangan.db` (VPS atau server sendiri).
Untuk Vercel, buat database Turso gratis lalu isi `DATABASE_URL` dan `DATABASE_AUTH_TOKEN`,
karena Vercel tidak menyimpan file.

Database versi satu undangan dipindah otomatis saat pertama dibuka: isinya menjadi undangan
`sri-agus`. Kalau Anda mengubah skema di `src/lib/db.ts`, naikkan angka `SKEMA` di file itu.

## Struktur

```
src/app/page.tsx                 katalog tema
src/app/demo/[tema]/             contoh tema
src/app/admin/                   panel pemilik
src/app/kelola/[slug]/           panel kelola per undangan
src/app/[slug]/                  undangan untuk tamu
src/components/tema/             sepuluh tema dan bagian bersama
src/components/admin/            komponen panel pemilik
src/components/kelola/           komponen panel kelola
src/content/seed.ts              data Sri & Agus dan data contoh
src/lib/                         database, undangan, tamu, ucapan, sesi, WhatsApp, aksara
src/proxy.ts                     pagar login /admin dan /kelola
```

## Coba di HP lewat Wi-Fi

Komputer dan HP harus tersambung ke Wi-Fi yang sama.

```bash
pnpm dev:hp
```

Terminal menampilkan alamat seperti `http://192.168.1.6:3000` beserta kode QR. Pindai QR
dengan kamera HP, atau ketik alamatnya di Chrome HP. Perubahan kode langsung terlihat di HP.

Kalau HP tidak bisa membuka alamat itu, Windows Firewall memblokir port 3000. Buka PowerShell
sebagai Administrator lalu jalankan sekali:

```powershell
New-NetFirewallRule -DisplayName "Next dev 3000 (Wi-Fi)" -Direction Inbound -Protocol TCP -LocalPort 3000 -Action Allow -Profile Private
```

Pastikan juga jaringan Wi-Fi di Windows bertipe *Private*, bukan *Public*.

## Lokasi

Di *Isi undangan*, tempel kode sematan dari Google Maps (Bagikan > Sematkan peta), link
Google Maps, atau koordinat. Tombol *Petunjuk arah* membuka rute ke titik itu.
