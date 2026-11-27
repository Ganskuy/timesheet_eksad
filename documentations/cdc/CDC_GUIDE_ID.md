# CDC Timesheet

CDC menyalin data awal tabel `public.timesheets` dari PostgreSQL, lalu meneruskan **INSERT, UPDATE, dan DELETE yang sudah commit** ke koleksi `timesheet.timesheet_projection` di MongoDB. Transaksi yang dibatalkan tidak mengubah proyeksi. PostgreSQL tetap menangani transaksi aplikasi dan menjadi sumber data utama.

## Data yang disinkronkan dan fungsi MongoDB

| PostgreSQL | MongoDB |
| --- | --- |
| `timesheets.id` | `_id` dengan nilai ID yang sama |
| `user_id`, `project_id`, `work_date`, `activity`, `duration_minutes`, `notes` | Disalin ke dokumen proyeksi |
| Posisi WAL saat snapshot atau perubahan | `lsn` pada dokumen dan posisi terapan di koleksi `checkpoints` |

Akun, hash kata sandi, sesi, dan master proyek tetap di PostgreSQL. API mengambil nama pengguna dan proyek dari PostgreSQL ketika diperlukan. MongoDB berfungsi sebagai **sumber baca rekap opsional**. Saat `REPORT_SOURCE=mongodb`, endpoint `/api/reports/timesheets` memakai proyeksi dengan aturan akses yang sama. Tren aktivitas tetap membaca PostgreSQL. Proyeksi dapat tertinggal sementara dari PostgreSQL. [Pemetaan proyeksi](../../services/cdc-worker/projection.py), [pemilihan sumber rekap](../../backend/src/main/java/com/eksad/timesheet/reports/ReportService.java), [kueri MongoDB](../../backend/src/main/java/com/eksad/timesheet/reports/MongoReportRepository.java)

## Setup dan implementasi

| Lokasi kode lengkap | Fungsi |
| --- | --- |
| [`compose.yaml`](../../compose.yaml) | Menetapkan `wal_level=logical`, memilih plugin wal2json, serta mengatur urutan startup PostgreSQL, API, inisialisasi MongoDB, dan worker. |
| [`infrastructure/postgresql/Dockerfile`](../../infrastructure/postgresql/Dockerfile), [`init.sh`](../../infrastructure/postgresql/init.sh) | Memasang wal2json 2.7 dan membuat role replikasi `timesheet_cdc`. |
| [Migrasi V1–V4](../../backend/src/main/resources/db/migration/) | Memberi role CDC akses baca timesheet serta membuat tabel penanda `cdc_barriers` dan pelindung posisi terapan `cdc_feedback_guard`. |
| [`infrastructure/mongodb/start.sh`](../../infrastructure/mongodb/start.sh), [`init.js`](../../infrastructure/mongodb/init.js) | Menyiapkan replica set dan akun layanan. Replica set mendukung transaksi proyeksi dan checkpoint. |
| [`services/cdc-worker/Dockerfile`](../../services/cdc-worker/Dockerfile), [`requirements.lock`](../../services/cdc-worker/requirements.lock), [`connections.py`](../../services/cdc-worker/connections.py) | Menyiapkan runtime Python, Psycopg2, PyMongo, dan koneksi layanan. |
| [`services/cdc-worker/worker.py`](../../services/cdc-worker/worker.py) | Membuat slot dan snapshot, membaca stream WAL, menerapkan perubahan, menyimpan checkpoint, dan mengirim konfirmasi ke PostgreSQL. |
| [`services/cdc-worker/projection.py`](../../services/cdc-worker/projection.py), [`reconcile.py`](../../services/cdc-worker/reconcile.py), [`comparison.py`](../../services/cdc-worker/comparison.py) | Memetakan baris sumber ke dokumen dan membandingkan isi sumber dengan proyeksi. |
| [`tests/acceptance/cdc.py`](../../tests/acceptance/cdc.py) | Menjalankan AT-06 sampai AT-09 untuk snapshot, perubahan, pemulihan, replay, dan kesetaraan rekap. |

**Snapshot awal.** Worker membuat slot logis dan mengekspor snapshot. Koneksi baca mengimpor snapshot dalam transaksi `REPEATABLE READ` dan menyalin 500 baris per batch. Stream kemudian dimulai dari posisi snapshot, sehingga perubahan yang terjadi selama penyalinan ikut diterapkan.

```python
replication.execute(f"CREATE_REPLICATION_SLOT {SLOT} LOGICAL wal2json EXPORT_SNAPSHOT")
_, start, name, _ = replication.fetchone()
```

**Perubahan dan pemulihan.** Stream dibatasi ke `public.timesheets` dan `public.cdc_barriers`. Tabel kedua dipakai sebagai penanda kesiapan. Worker melakukan upsert atau delete berdasarkan ID sumber dan menyimpan checkpoint dalam transaksi MongoDB yang sama. Replay pada posisi yang sudah diterapkan dilewati. Worker memperbarui posisi terapan di PostgreSQL sebelum mengirim konfirmasi WAL. Setelah restart, worker melanjutkan dari checkpoint yang cocok dengan slot dan riwayat proyeksi. Ketidakcocokan membutuhkan pemulihan terkontrol. [Kode worker](../../services/cdc-worker/worker.py), [panduan pemulihan](../operations/CDC_RECOVERY.md)

Dua baris berikut menunjukkan batas transaksi MongoDB dan konfirmasi WAL pada fungsi `receive`. Pemeriksaan posisi terapan di PostgreSQL berada di antara keduanya pada kode lengkap.

```python
session.with_transaction(lambda s: apply_transaction(s, db, event["change"], end))
# Pemeriksaan dan pembaruan posisi terapan di PostgreSQL dilakukan di sini.
msg.cursor.send_feedback(flush_lsn=end, force=True)
```

## Menjalankan dan memeriksa CDC

Jalankan dari akar repositori dengan Docker aktif.

```sh
python3 main.py init
python3 main.py up
python3 main.py status
docker compose --profile cdc logs --tail 100 cdc-worker
python3 main.py reconcile
```

`up` mengaktifkan CDC secara bawaan. Hasil rekonsiliasi yang sudah konvergen memiliki `stable: true` dan nilai `missing`, `extra`, serta `incorrect` masing-masing nol. Jumlah entri dan menit sumber serta proyeksi harus cocok.

1. Untuk memakai MongoDB sebagai pembaca rekap, set `REPORT_SOURCE=mongodb` di `.env`, lalu jalankan kembali `python3 main.py up`.
2. Buka rekap di aplikasi dengan akun dan filter yang sama. Untuk kembali ke PostgreSQL, set `REPORT_SOURCE=postgresql` dan jalankan kembali `python3 main.py up`.
3. Jalankan skenario CDC di lingkungan uji terpisah dengan `python3 main.py test --cdc`. Hentikan stack lokal dengan `python3 main.py down`.

AT-06 sampai AT-09 tercatat lulus pada pengujian sebelumnya. [Laporan pengujian CDC](CDC_TEST_REPORT.md), [log penerimaan](../artifacts/test-results/acceptance.txt)
