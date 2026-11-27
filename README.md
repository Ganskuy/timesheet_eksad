# EKSAD Timesheet

Aplikasi lokal untuk mencatat aktivitas per proyek dan menampilkan rekap durasi dalam menit serta format jam dan menit. Pengguna dan administrator dapat mencatat, mengubah, dan menghapus aktivitas masing-masing. Administrator juga dapat mengelola akun, menambah proyek, dan melihat rekap pengguna lain melalui **Users Reports**.

## Versi dependensi

| Komponen | Versi | Acuan |
| --- | --- | --- |
| Alat di komputer lokal | Python 3.10+ dan Docker dengan Compose 2.20+ | [Peluncur](main.py), [panduan setup](documentations/SETUP_GUIDE.md) |
| Backend | Java 21, Spring Boot 4.2.0, Maven Wrapper 3.9.11 | [Maven POM](backend/pom.xml), [konfigurasi wrapper](backend/.mvn/wrapper/maven-wrapper.properties) |
| Frontend | Node.js 24.10.0 di kontainer build, TypeScript 5.9.3, React 19.3.1, Vite 7.3.8, Tailwind CSS 4.3.5 | [Dockerfile](frontend/Dockerfile), [manifest npm](frontend/package.json), [lockfile npm](frontend/package-lock.json) |
| Pengujian frontend | Vitest 5.1.1 dan Playwright 1.65.1 | [Manifest npm](frontend/package.json) |
| Basis data dan CDC | PostgreSQL 16.16, wal2json 2.7, MongoDB 8.0.38, Psycopg2 2.9.13, PyMongo 4.20.1 | [Dockerfile PostgreSQL](infrastructure/postgresql/Dockerfile), [Compose](compose.yaml), [lockfile worker](services/cdc-worker/requirements.lock) |
| Observabilitas opsional | Prometheus 3.16.0 dan Grafana 13.2.6 | [Compose](compose.yaml) |

## Persiapan dan cara menjalankan

Jalankan Docker, lalu buka terminal di direktori utama repositori. Build pertama memerlukan akses jaringan untuk mengambil image dan dependensi.

```sh
python3 main.py init
python3 main.py doctor
python3 main.py up
python3 main.py health
```

`init` membuat lingkungan virtual Python dan mengisi `.env` dari [templat konfigurasi](.env.example) dengan kata sandi lokal yang dihasilkan. Jika `.env` sudah ada, isinya dipertahankan. Saat backend mulai, Flyway menjalankan migrasi dan seed menyiapkan akun demo. Pemeriksaan kesehatan yang berhasil mengembalikan `{"status":"UP"}`.

Buka [aplikasi Timesheet](http://localhost:8186) atau [Swagger UI](http://localhost:8186/swagger-ui/index.html). Kedua alamat mengikuti `WEB_PORT`.

## Konfigurasi lokal

| Variabel | Penggunaan |
| --- | --- |
| `WEB_PORT` | Port HTTP lokal, bawaan `8186`. Ubah sebelum startup jika port sudah terpakai. |
| `COOKIE_SECURE` | Gunakan `false` untuk HTTP lokal. Gunakan `true` jika aplikasi diakses melalui HTTPS. |
| `REPORT_SOURCE` | `postgresql` secara bawaan atau `mongodb` untuk membaca proyeksi CDC. Pilihan MongoDB membutuhkan profil CDC. |
| `POSTGRES_PASSWORD`, `APP_PASSWORD`, `MIGRATION_PASSWORD`, `CDC_PASSWORD` | Kredensial PostgreSQL untuk administrator basis data, API, migrasi, dan worker CDC. |
| `MONGO_PASSWORD`, `GRAFANA_PASSWORD` | Kredensial layanan MongoDB dan Grafana. Nama pengguna Grafana bawaan adalah `admin`. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `USER_EMAIL`, `USER_PASSWORD` | Kredensial awal untuk akun seed aplikasi. |
| `BENCHMARK_VUS`, `BENCHMARK_DURATION` | Jumlah pengguna virtual dan durasi uji beban k6, masing-masing bawaan `3` dan `15s`. |

Simpan `.env` secara lokal dan rahasia. Peluncur mensyaratkan minimal 10 karakter untuk setiap variabel `*_PASSWORD`. Pada basis data yang sudah diinisialisasi, rotasi kata sandi juga perlu memperbarui kredensial yang tersimpan di layanan terkait.

### Akun seed

| Peran | Email bawaan | Kata sandi |
| --- | --- | --- |
| Administrator | `admin@example.test` | Nilai `ADMIN_PASSWORD` di `.env` lokal |
| Pengguna | `user@example.test` | Nilai `USER_PASSWORD` di `.env` lokal |

Gunakan nilai `ADMIN_EMAIL` atau `USER_EMAIL` di `.env` saat email seed dikustomisasi sebelum akun dibuat. Akun yang sudah ada mempertahankan kredensialnya saat proses seed dijalankan kembali. Sesi kedaluwarsa setelah 30 menit tanpa aktivitas. Keluar mengakhiri sesi saat ini, dan penonaktifan akun mencabut sesi yang masih aktif. [Protokol autentikasi](documentations/api/AUTHENTICATION.md)

### Perintah operasional

| Perintah | Fungsi |
| --- | --- |
| `python3 main.py up` | Menjalankan aplikasi, penyimpanan utama PostgreSQL, dan CDC ke MongoDB. |
| `python3 main.py up --core-only` | Menjalankan PostgreSQL, API Java, dan frontend melalui Nginx. Gunakan `REPORT_SOURCE=postgresql`. |
| `python3 main.py up --observability` | Menambahkan [Grafana](http://localhost:3196) dan [Prometheus](http://localhost:9196) ke profil lengkap. |
| `python3 main.py status` / `python3 main.py logs` | Melihat status layanan atau 100 baris log terakhir per layanan. |
| `python3 main.py reconcile` | Membandingkan data PostgreSQL dan proyeksi MongoDB saat CDC berjalan. |
| `python3 main.py down` | Menghentikan kontainer proyek dan mempertahankan volume basis data. |

## Menjalankan pengujian

Jalankan perintah berikut dari direktori utama repositori dengan Docker aktif. Pengujian yang membutuhkan layanan membuat lingkungan terpisah dengan kredensial uji dan volume sementara.

```sh
python3 main.py test --all
```

Untuk pengujian terfokus, gunakan salah satu opsi berikut setelah `python3 main.py test`.

| Opsi | Cakupan |
| --- | --- |
| `--unit` | Pengujian unit Java, frontend, dan worker Python. |
| `--integration` | Integrasi PostgreSQL dan pengujian API. |
| `--e2e` | Skenario browser Playwright. |
| `--security` | Pemeriksaan autentikasi, izin, dan keamanan API. |
| `--cdc` | Pengujian proyeksi, pemulihan, dan rekonsiliasi CDC. |

## Kontrak API dan model data

[Kontrak OpenAPI 3.1](documentations/api/openapi.yaml) mendokumentasikan 14 jalur untuk autentikasi dan sesi, akun, proyek, timesheet, rekap, serta status CDC. Gunakan [Swagger UI](http://localhost:8186/swagger-ui/index.html) untuk mencoba operasi saat aplikasi berjalan. [Panduan autentikasi](documentations/api/AUTHENTICATION.md) menjelaskan cookie sesi dan token CSRF untuk permintaan yang mengubah data.

[Ringkasan model data](documentations/database/DATA_MODEL.md) menjelaskan tabel, kunci, dan aturan validasi. Setiap timesheet merujuk ke satu pengguna dan satu proyek di PostgreSQL. MongoDB dapat digunakan untuk membaca proyeksi rekap saat CDC aktif.

## Indeks deliverable PRD

[Ringkasan hasil pengujian, keputusan teknis, dan keterbatasan](documentations/TEST_DECISION.md) mencakup AT-01 sampai AT-05 dan AT-10.

| Deliverable | Lokasi |
| --- | --- |
| Kode aplikasi, migrasi, dan seed | [Frontend](frontend/), [backend Java](backend/), [migrasi Flyway](backend/src/main/resources/db/migration/), [seed akun](backend/src/main/java/com/eksad/timesheet/users/Seed.java) |
| Kontrak API dan model data | [OpenAPI](documentations/api/openapi.yaml), [model data](documentations/database/DATA_MODEL.md) |
| Hasil AT-01 sampai AT-05 dan AT-10 | [Hasil acceptance test](documentations/artifacts/test-results/acceptance.txt), [matriks kebutuhan](documentations/REQUIREMENTS_TRACEABILITY_MATRIX.md), [status implementasi](documentations/IMPLEMENTATION_STATUS.md) |
| Keputusan dan keterbatasan teknis | [Keputusan arsitektur](documentations/decisions/ARCHITECTURE_DECISIONS.md), [keterbatasan](documentations/KNOWN_LIMITATIONS.md) |
| Penggunaan AI dan validasi | [Prompt asli](documentations/prompt-logs/ORIGINAL_IMPLEMENTATION_PROMPT.md), [riwayat prompt dan alat](documentations/prompt-logs/PROMPT_HISTORY.md), [ulasan hasil AI dan perubahan](documentations/prompt-logs/AI_OUTPUT_REVIEW.md), [panduan verifikasi](documentations/prompt-logs/HUMAN_VERIFICATION_GUIDE.md) |
| Worker CDC opsional dan hasil AT-06 sampai AT-09 | [Panduan CDC dan source code](documentations/cdc/CDC_GUIDE_ID.md), [Kode worker](services/cdc-worker/), [cara menjalankan dan konfigurasi](documentations/SETUP_GUIDE.md), [hasil pengujian CDC](documentations/artifacts/test-results/acceptance.txt) |

Lihat juga [flowchart end-to-end](documentations/architecture/END_TO_END_FLOW.md), [PRD](documentations/PRD.md), [panduan demo](documentations/DEMO_GUIDE.md), dan [indeks dokumentasi](documentations/README.md).
