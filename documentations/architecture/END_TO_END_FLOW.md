# Flowchart end-to-end EKSAD Timesheet

Panduan ini mengikuti alur dari startup sampai data tercatat, ditampilkan dalam rekap, dan disinkronkan ke MongoDB. Nama file pada diagram menunjuk ke kode yang menjalankan langkah terkait. Tautan di bawah setiap diagram membuka kode lengkap.

## 1. Startup dan hubungan antarservice

```mermaid
flowchart TD
    INIT["main.py init · buat venv dan .env"] --> UP["main.py up · jalankan Docker Compose"]
    UP --> PG["PostgreSQL · role database dan WAL logis"]
    PG --> JAVA["Spring Boot · jalankan Flyway dan seed akun"]
    JAVA --> NG["Nginx · sajikan frontend dan teruskan /api"]
    NG <--> WEB["Browser · React dan TypeScript"]
    NG <-->|"Permintaan API dan respons"| JAVA
    UP --> MDB["MongoDB · profil CDC"]
    MDB --> RS["mongodb-init · replica set dan akun layanan"]
    RS --> WORKER["Worker CDC · snapshot, stream WAL, dan proyeksi"]
    JAVA --> WORKER
    JAVA -.-> PROM["Prometheus · profil observability"]
    WORKER -.-> PROM
    PROM --> GRAF["Grafana · dashboard"]
```

[Peluncur](../../main.py) · [Compose](../../compose.yaml) · [PostgreSQL](../../infrastructure/postgresql/init.sh) · [Aplikasi Spring Boot](../../backend/src/main/java/com/eksad/timesheet/TimesheetApplication.java) · [Migrasi Flyway](../../backend/src/main/resources/db/migration/) · [Seed akun](../../backend/src/main/java/com/eksad/timesheet/users/Seed.java) · [Frontend](../../frontend/src/main.tsx) · [Proxy Nginx](../../infrastructure/nginx/default.conf) · [Inisialisasi MongoDB](../../infrastructure/mongodb/init.js) · [Prometheus](../../infrastructure/prometheus/config.yml) · [Dashboard Grafana](../../infrastructure/grafana/dashboards/timesheet.json)

`up` mengaktifkan CDC. `up --core-only` menjalankan PostgreSQL, API, dan frontend. `up --observability` menambahkan Prometheus dan Grafana ke profil lengkap.

## 2. Login, sesi, dan akses API

```mermaid
flowchart TD
    FORM["Forms.tsx · pengguna mengirim form login"] --> TOKEN["api.ts · GET /api/auth/csrf"]
    TOKEN --> LOGIN["api.ts · POST /api/auth/login dengan token dan cookie sesi"]
    LOGIN --> SEC{"Security.java · token CSRF valid?"}
    SEC -->|"Tidak"| FORBIDDEN["403 · token hilang atau salah"]
    SEC -->|"Ya"| AUTH{"AuthService.java · akun aktif dan BCrypt cocok?"}
    AUTH -->|"Tidak"| UNAUTH["401 · kredensial ditolak"]
    AUTH -->|"Ya"| SESSION["AuthApi.java · buat sesi baru berisi uid dan versi sesi"]
    SESSION --> DB["Spring Session JDBC · simpan sesi di PostgreSQL"]
    DB --> ME["GET /api/me dan permintaan API berikutnya"]
    ME --> CHECK{"Security.java · akun aktif dan versi sesi cocok?"}
    CHECK -->|"Tidak"| UNAUTH2["401 · masuk kembali"]
    CHECK -->|"Ya"| API["Dapatkan identitas pengguna · lanjut ke API"]
    API --> EXIT["POST /api/auth/logout · hapus sesi saat ini"]
```

Pemeriksaan peran dan kepemilikan juga dijalankan pada layanan tujuan. Penonaktifan akun mencabut akses sesi. [Form dan frontend](../../frontend/src/Forms.tsx) · [Klien HTTP](../../frontend/src/api.ts) · [Aturan keamanan](../../backend/src/main/java/com/eksad/timesheet/security/Security.java) · [Endpoint autentikasi](../../backend/src/main/java/com/eksad/timesheet/auth/AuthApi.java) · [Pemeriksaan kredensial](../../backend/src/main/java/com/eksad/timesheet/auth/AuthService.java) · [Konfigurasi sesi](../../backend/src/main/resources/application.properties)

## 3. Mencatat, mengubah, dan menghapus timesheet

```mermaid
flowchart TD
    UI["ProjectActions.tsx / Workspace.tsx · pilih tindakan"] -->|"Tambah atau ubah"| VALIDATE["Forms.tsx · validasi input form"]
    UI -->|"Konfirmasi hapus"| FETCH["api.ts · kirim POST, PUT, atau DELETE"]
    VALIDATE -->|"Data valid"| FETCH
    VALIDATE -->|"Data tidak valid"| FEEDBACK["Tampilkan pesan pada form"]
    FETCH --> TIME["TimeApi.java · terima permintaan dan identitas sesi"]
    TIME --> RULES{"TimeService.java · aturan proyek dan kepemilikan terpenuhi?"}
    RULES -->|"Tidak"| REJECT["API mengembalikan error · perubahan ditolak"]
    RULES -->|"Ya"| TX["Entries.java dan Audit.java · simpan perubahan dan audit"]
    TX --> PG["PostgreSQL · commit transaksi"]
    PG --> RESPONSE["API mengirim hasil · frontend memuat ulang data terkait"]
    PG --> WAL["WAL · perubahan tersedia untuk worker CDC"]
```

Saat membuat entri, backend memakai ID dari sesi sebagai pemilik. Saat mengubah atau menghapus, backend memastikan pemohon adalah pemilik entri. Admin dapat membaca entri pengguna lain. Saat mengganti proyek atau membuat entri, proyek tujuan harus aktif.

[Dialog pencatatan](../../frontend/src/ProjectActions.tsx) · [Tabel dan dialog edit/hapus](../../frontend/src/Workspace.tsx) · [Form validasi](../../frontend/src/Forms.tsx) · [Controller](../../backend/src/main/java/com/eksad/timesheet/timesheets/TimeApi.java) · [Aturan transaksi](../../backend/src/main/java/com/eksad/timesheet/timesheets/TimeService.java) · [Kueri entri](../../backend/src/main/java/com/eksad/timesheet/timesheets/Entries.java) · [Audit](../../backend/src/main/java/com/eksad/timesheet/audit/Audit.java)

## 4. Membaca data dan rekap

```mermaid
flowchart TD
    UI["Workspace.tsx / Trend.tsx / UserReports.tsx"] --> REQUEST{"Permintaan dari tampilan"}
    REQUEST -->|"Daftar atau detail timesheet"| TIME["TimeApi.java · TimeService.java"]
    REQUEST -->|"Tren aktivitas"| TREND["ReportApi.java · ReportService.trend"]
    REQUEST -->|"Direktori laporan pengguna"| USERS["UserReportService.java · akses admin"]
    TIME --> PG["PostgreSQL"]
    TREND --> PG
    USERS --> PG
    REQUEST -->|"Rekap timesheet"| REPORT["ReportService.java · validasi dan batasi filter sesuai peran"]
    REPORT --> SOURCE{"REPORT_SOURCE"}
    SOURCE -->|"postgresql · bawaan"| SQL["ReportRepository.java · agregasi SQL"]
    SOURCE -->|"mongodb"| MONGO["MongoReportRepository.java · agregasi proyeksi"]
    SQL --> TOTAL["API · kirim jumlah aktivitas dan durasi"]
    MONGO --> TOTAL
    TOTAL --> TABLE["React · tampilkan menit serta jam dan menit"]
```

Menu **My Reports** mengirim filter untuk akun sendiri. **Users Reports** membuka direktori PostgreSQL. Saat admin memilih seorang pengguna, overview memakai ID pengguna tersebut sebagai filter.

[Workspace](../../frontend/src/Workspace.tsx) · [Tren aktivitas](../../frontend/src/Trend.tsx) · [Direktori frontend](../../frontend/src/UserReports.tsx) · [Endpoint laporan](../../backend/src/main/java/com/eksad/timesheet/reports/ReportApi.java) · [Validasi filter](../../backend/src/main/java/com/eksad/timesheet/timesheets/Filter.java) · [Pemilihan sumber](../../backend/src/main/java/com/eksad/timesheet/reports/ReportService.java) · [Direktori backend](../../backend/src/main/java/com/eksad/timesheet/reports/UserReportService.java) · [Agregasi PostgreSQL](../../backend/src/main/java/com/eksad/timesheet/reports/ReportRepository.java) · [Agregasi MongoDB](../../backend/src/main/java/com/eksad/timesheet/reports/MongoReportRepository.java)

## 5. Pengelolaan akun dan proyek oleh admin

```mermaid
flowchart TD
    ADMIN["Admin · menu Users atau Add Project"] --> CHOICE{"Operasi"}
    CHOICE -->|"Buat atau ubah akun"| ACC["Users.tsx → UserApi.java → UserService.java"]
    ACC --> RULE["Periksa peran · validasi akun · hash kata sandi saat dibuat"]
    RULE --> USERDB["Accounts.java · simpan akun dan audit di PostgreSQL"]
    USERDB --> REVOKE["Saat dinonaktifkan · sesi dicabut"]
    CHOICE -->|"Tambah proyek"| PROJ["ProjectActions.tsx → ProjectApi.java → ProjectService.java"]
    PROJ --> PROJECTDB["Projects.java · simpan proyek aktif dan audit di PostgreSQL"]
    PROJECTDB --> RECORD["React membuka Record activity dengan proyek baru terpilih"]
```

[Pengelolaan akun React](../../frontend/src/Users.tsx) · [API akun](../../backend/src/main/java/com/eksad/timesheet/users/UserApi.java) · [Logika akun](../../backend/src/main/java/com/eksad/timesheet/users/UserService.java) · [Penyimpanan akun](../../backend/src/main/java/com/eksad/timesheet/users/Accounts.java) · [Dialog proyek](../../frontend/src/ProjectActions.tsx) · [API proyek](../../backend/src/main/java/com/eksad/timesheet/projects/ProjectApi.java) · [Logika proyek](../../backend/src/main/java/com/eksad/timesheet/projects/ProjectService.java) · [Penyimpanan proyek](../../backend/src/main/java/com/eksad/timesheet/projects/Projects.java)

## 6. CDC dari PostgreSQL ke MongoDB

```mermaid
flowchart TD
    FIRST{"worker.py · status slot dan checkpoint"}
    FIRST -->|"Instalasi baru"| SNAP["Buat slot wal2json dan ekspor snapshot konsisten"]
    FIRST -->|"Slot dan checkpoint cocok"| RESUME["Lanjutkan dari LSN checkpoint"]
    FIRST -->|"Status tidak cocok"| STOP["Hentikan stream · perlu pemulihan terkontrol"]
    SNAP --> COPY["Salin public.timesheets ke timesheet_projection · simpan LSN awal"]
    COPY --> STREAM["Baca perubahan yang sudah commit dari WAL"]
    RESUME --> STREAM
    PG["PostgreSQL · transaksi timesheet"] --> STREAM
    STREAM --> EVENT{"worker.py · jenis perubahan"}
    EVENT -->|"Insert atau update"| MAP["projection.py · petakan data dan gunakan ID sumber sebagai _id"]
    EVENT -->|"Delete"| REMOVE["Ambil ID sumber dari oldkeys"]
    MAP --> TX["worker.py · lewati replay lama atau terapkan upsert/delete"]
    REMOVE --> TX
    TX --> MONGO["MongoDB · commit proyeksi dan checkpoint dalam satu transaksi"]
    MONGO --> ACK["Catat posisi terapan dan konfirmasi LSN ke PostgreSQL"]
    ACK --> STREAM
    EVENT -.->|"Penanda internal"| READY["cdc_barriers · tandai proyeksi siap"]
    READY --> MONGO
    PG -.-> VERIFY["reconcile.py · bandingkan data sumber dengan proyeksi"]
    MONGO -.-> VERIFY
```

Dokumen proyeksi memuat ID entri, ID pengguna dan proyek, tanggal, aktivitas, durasi, catatan, serta posisi WAL. Kredensial dan sesi tetap di PostgreSQL. Proyeksi dapat tertinggal sementara dari sumber.

[Worker](../../services/cdc-worker/worker.py) · [Pemetaan data](../../services/cdc-worker/projection.py) · [Rekonsiliasi](../../services/cdc-worker/reconcile.py) · [Panduan CDC](../cdc/CDC_GUIDE_ID.md) · [Pemulihan CDC](../operations/CDC_RECOVERY.md)

## Menelusuri alur saat demo

Jalankan dari akar repositori dengan Docker aktif.

```sh
python3 main.py init
python3 main.py up
python3 main.py health
python3 main.py reconcile
```

Untuk menguji alurnya, [runner](../../scripts/testing/run.py) menyediakan pengujian [HTTP AT-01–AT-05](../../tests/acceptance/core.py) melalui `test --security`, [CDC AT-06–AT-09](../../tests/acceptance/cdc.py) melalui `test --cdc`, dan [Playwright](../../frontend/tests/e2e/) melalui `test --e2e`. [Skrip AT-10](../../scripts/testing/clean_setup.py) memverifikasi instalasi bersih secara terpisah. Lihat [hasil pengujian dan keputusan teknis](../TEST_DECISION.md).
