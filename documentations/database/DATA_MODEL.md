# Ringkasan model data

PostgreSQL adalah sumber data utama. Flyway mengelola skema melalui [migrasi SQL](../../backend/src/main/resources/db/migration/). MongoDB menyimpan proyeksi opsional untuk pembacaan rekap.

| Tabel PostgreSQL | Kolom utama dan aturan |
| --- | --- |
| `users` | `id` sebagai kunci utama, `name`, `email`, `password_hash`, `role`, dan `active`. Email unik tanpa membedakan huruf besar dan kecil. Peran dibatasi ke `ADMIN` dan `USER`. |
| `projects` | `id` sebagai kunci utama, `code` unik, `name`, dan `active`. |
| `timesheets` | `id` sebagai kunci utama. `user_id` merujuk ke `users.id` dan `project_id` merujuk ke `projects.id`. Menyimpan `work_date`, `activity`, `duration_minutes`, dan `notes` yang opsional. Durasi wajib berupa bilangan bulat positif. |
| `audit_events` | Mencatat pelaku, tindakan, sumber daya, hasil, ID korelasi, dan waktu kejadian. |
| `spring_session`, `spring_session_attributes` | Menyimpan sesi JDBC dan atributnya. Penghapusan sesi juga menghapus atribut terkait. |
| `cdc_barriers`, `cdc_feedback_guard` | Menyimpan penanda sinkronisasi dan posisi WAL yang telah diterapkan. |

Satu akun dapat memiliki banyak entri timesheet. Satu proyek juga dapat memiliki banyak entri. Setiap entri wajib terhubung ke tepat satu akun dan satu proyek. API mengizinkan perubahan dan penghapusan oleh pemilik entri. Administrator dapat membaca rekap lintas pengguna.

`work_date` menggunakan tipe `date` tanpa zona waktu. Kolom `created_at` dan `updated_at` pada entri menggunakan `timestamptz`. Rekap menjumlahkan `duration_minutes` dan menampilkannya juga dalam format jam dan menit.

Worker CDC membaca perubahan dari WAL PostgreSQL dan menerapkannya pada koleksi MongoDB `timesheet_projection`. Lihat [model konsistensi CDC](../cdc/CONSISTENCY_MODEL.md) dan [kontrak OpenAPI](../api/openapi.yaml).
