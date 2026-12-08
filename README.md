# Pembersihan Data Pelanggan

Program kecil buat bersihin data pelanggan dari CSV sebelum diimpor ke sistem baru. Node.js murni, nggak pakai library apa pun, cukup Node 18 ke atas (saya tes di 24).

## Jalanin

```bash
npm start
```

Atau langsung:

```bash
node src/index.js data.csv
```

Path CSV dikasih lewat argumen, jadi nggak nempel di kode. Hasilnya (JSON) langsung dicetak ke layar, kira-kira gini:

```json
{
  "data_bersih": [
    { "id": 1, "nama": "Budi Santoso", "email": "budi.s@mail.com", "telepon": "6281234567890" },
    { "id": 5, "nama": "Dewi Lestari", "email": "dewi@mail.com", "telepon": "628123456789" }
  ],
  "data_ditolak": [
    { "id": 2, "alasan": "email tidak valid" },
    { "id": 3, "alasan": "email duplikat dengan id 1" },
    { "id": 4, "alasan": "nomor telepon tidak valid" }
  ]
}
```

## Test

```bash
npm test
```

Test-nya pakai `node:test` bawaan, bukan framework tambahan. Kalau semua baris hijau berarti aman.

## Kenapa diputusin gini

Beberapa hal yang saya putusin sendiri pas ngerjain, termasuk kasus yang nggak diatur soal:

- Nama dirapihin: spasi di ujung dibuang, spasi berlebih di tengah dikolaps jadi satu, tiap kata kapital di awal. Jadi `"  budi   santoso "` jadi `"Budi Santoso"`.
- Email di-lowercase. Valid kalau cuma ada satu `@` dan bagian setelahnya ada titik. Saya sengaja nggak validasi karakter atau TLD lebih ketat, karena soal cuma minta dua syarat itu.
- Telepon: buang spasi, tanda hubung, dan `+`, lalu awalan `0` diganti `62`. Valid kalau diawali `628` dan panjang 11-14 digit. Jadi `+62 857...` sama `0812-...` dua-duanya dirapihin ke format `62...`.
- Duplikat dicek berdasarkan email (satu-satunya yang disebut soal). Email kedua disimpan yang pertama, jadi yang muncul belakangan ditolak dengan alasan `email duplikat dengan id <id pertama>`.
- Data yang ditolak nggak dibuang diam-diam, tapi dicatat plus alasannya, sesuai permintaan soal.
- Baris CSV yang kolomnya nggak pas (kurang/lebih dari 4) saya anggap `format baris tidak valid`. Ini keputusan sendiri karena soal belum ngatur.
- `id` di output dijadikan angka (integer), ngikutin contoh output.

## Skenario uji

- Data contoh dari soal -> data bersih cuma id 1 dan 5, sisanya ditolak dengan alasan sesuai.
- Email `a@b` (tanpa titik) dan `a@@b.c` (dua `@`) -> dianggap tidak valid.
- Telepon `0899` (kependekan) dan `628...` panjang 15 digit -> tidak valid.
- Nama `"  budi   santoso "` -> jadi `"Budi Santoso"`.
- Dua email sama tapi beda huruf besar-kecil -> yang kedua ditolak dengan id pertama.

## Isi folder

`src/cleaner.js` fungsi intinya, `src/index.js` buat jalanin dari CSV, `tests/cleaner.test.js` buat ngetes, `data.csv` contoh dari soal, sama README ini.
