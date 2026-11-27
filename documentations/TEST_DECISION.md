# Hasil pengujian fungsional dan keputusan teknis

Dokumen ini merangkum deliverable pengujian pada bagian 6 dan 7 [PRD Timesheet](PRD.md). Status di bawah merujuk pada pengujian yang sudah tercatat. Pemeriksaan HTTP terakhir melalui `python3 main.py test --security` meluluskan 10 pengujian di lingkungan Docker terpisah, termasuk AT-01 sampai AT-05, dan mencocokkan 14 jalur OpenAPI. AT-10 memiliki bukti tersendiri dari pengujian instalasi bersih. [Status implementasi](IMPLEMENTATION_STATUS.md), [log penerimaan](artifacts/test-results/acceptance.txt)

## Hasil pengujian fungsional

| ID | Kebutuhan | Skenario dan hasil teramati | Status |
| --- | --- | --- | --- |
| AT-01 | FR-AUTH-01/02 | Akun aktif dapat masuk. Kata sandi salah dan akun nonaktif ditolak. Setelah logout atau penonaktifan, sesi sebelumnya kehilangan akses. | Lulus |
| AT-02 | FR-USER-01/02 | Admin dapat membuat, mengubah, dan menonaktifkan akun. Email duplikat ditolak. Role `USER` ditolak saat mengakses operasi admin. Entri lama tetap terhubung dengan pemiliknya setelah akun dinonaktifkan. | Lulus |
| AT-03 | FR-TIME-01/02/03/04 | Entri dapat dibuat, dibaca, diubah, dan dihapus oleh pemilik. Durasi 90 menit diterima saat tambah dan ubah. Durasi kosong, nol, negatif, dan pecahan ditolak. | Lulus |
| AT-04 | FR-TIME-02/03/04, FR-REPORT-02 | Akun seed pengguna hanya dapat membaca entri sendiri melalui daftar, detail, dan rekap. Admin dapat membaca lintas pengguna. Percobaan mengubah atau menghapus entri milik akun lain ditolak. | Lulus |
| AT-05 | FR-REPORT-01 | Rekap PostgreSQL mengikuti total 120 → 90 → 60 menit. Filter proyek dan tanggal, tanggal batas inklusif, rentang terbalik, serta hasil kosong diperiksa. Rentang terbalik ditolak. Hasil kosong memiliki nol entri dan nol menit. | Lulus |
| AT-10 | Setup dan dokumentasi | Pengujian dari salinan Git baru pada commit `6809d04` memverifikasi pembuatan dan preservasi kredensial lokal, migrasi, seed, startup, kesiapan layanan, rekonsiliasi, backup, restore ke basis data terpisah, dan shutdown. Suite pengujian dicatat terpisah di status implementasi. | Lulus pada pengujian instalasi yang tercatat |

### Rincian rekap AT-05

Ketiga langkah memakai pengguna, proyek, dan tanggal yang sama. Nilai API dan PostgreSQL dicocokkan pada setiap langkah. [Skenario HTTP](../tests/acceptance/core.py)

| Langkah | Entri tersisa | Total teramati |
| --- | --- | --- |
| Tambah entri 90 dan 30 menit | 90 + 30 | 120 menit (2 jam 00 menit) |
| Ubah entri pertama menjadi 60 menit | 60 + 30 | 90 menit (1 jam 30 menit) |
| Hapus entri kedua | 60 | 60 menit (1 jam 00 menit) |

Untuk mengulang pengujian HTTP, jalankan `python3 main.py test --security` dari akar repositori. Skrip [pengujian instalasi bersih](../scripts/testing/clean_setup.py) memverifikasi alur AT-10. [Panduan menjalankan aplikasi dan pengujian](../README.md)

## Keputusan teknis

| Keputusan | Alasan dan konsekuensi |
| --- | --- |
| Monolit modular dengan Spring Boot | Autentikasi, timesheet, dan rekap memiliki batas modul di satu aplikasi. Spring Security, sesi JDBC, Flyway, dan Actuator berjalan dalam satu proses sehingga pengoperasian lokal lebih sederhana. |
| PostgreSQL sebagai sumber data utama | Kunci asing dan batasan kolom menegakkan integritas data. Perubahan bisnis dan audit terkait dapat dilakukan dalam satu transaksi. Rekap bawaan memakai agregasi SQL seperti `SUM` dan `COUNT`. |
| Sesi server dan pemeriksaan hak akses pada API | Logout dan penonaktifan dapat mencabut sesi. Pemeriksaan kepemilikan setiap operasi tulis menerapkan batas akses untuk kedua peran. |
| MongoDB sebagai proyeksi CDC opsional | Worker membaca transaksi dari WAL PostgreSQL melalui wal2json. Penulisan proyeksi dan checkpoint di MongoDB dilakukan secara transaksional, sehingga memerlukan replica set. |
| Docker Compose untuk lingkungan lokal | Profil dan volume bernama membuat setup dapat diulang. Pengujian yang mengubah data memakai lingkungan terpisah. |

[Catatan keputusan arsitektur](decisions/ARCHITECTURE_DECISIONS.md)

## Keterbatasan yang diketahui

- Lingkungan yang diuji memakai satu host Docker, satu PostgreSQL utama, dan satu anggota replica set MongoDB. Failover perangkat keras, pemulihan ke titik waktu tertentu, dan ketersediaan jangka panjang belum divalidasi.
- Proyeksi MongoDB dapat tertinggal dari PostgreSQL. Slot replikasi yang hilang atau checkpoint yang tidak valid memerlukan pemulihan oleh operator. Pengelompokan rekap yang luas dibatasi untuk melindungi memori.
- Uji beban lokal memakai 1.000 hingga 100.000 baris dengan tiga pengguna virtual dalam pengujian singkat. Kapasitas untuk beban produksi berkelanjutan belum diukur.
- Satu uji beban berinstrumen mencatat HTTP 500 saat penghapusan. Uji ulang 60 detik menyelesaikan 3.158 permintaan dengan sukses. Penyebab kegagalan awal masih terbuka.
- HTTP lokal mengandalkan akses dari loopback. Penerapan eksternal memerlukan TLS, pengelolaan rahasia, backup yang telah diuji, dan pemeriksaan keamanan rilis.

[Keterbatasan lengkap](KNOWN_LIMITATIONS.md), [hasil benchmark](performance/BENCHMARK_RESULTS.md), [kesiapan produksi](operations/PRODUCTION_READINESS.md)
