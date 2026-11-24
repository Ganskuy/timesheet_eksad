# Demonstrasi penilaian

1. Tunjukkan PRD, diagram alur dan matriks uji. Mulai dengan `python3 main.py init`, lalu `python3 main.py up --core-only` pada lingkungan yang sedang berhenti. Buka localhost:8186.
2. Masuk sebagai admin. Buat akun fiktif baru pada halaman Users. Catat ID-nya, lalu keluar dan masuk sebagai akun baru. Menu Users hanya muncul untuk admin.
3. Pilih satu project dan tanggal. Catat dua aktivitas berdurasi 90 dan 30 menit. Overview menampilkan **2h 00m**. Reports menampilkan dua entri dan 120 menit.
4. Ubah aktivitas pertama menjadi 60 menit. Total menjadi **1h 30m**. Hapus aktivitas kedua dan konfirmasi. Total menjadi **1h 00m**. Gunakan rentang tanggal kosong untuk memeriksa angka nol.
5. Tunjukkan `docker compose exec postgresql psql -U postgres -d timesheet`. Jalankan `SELECT user_id,project_id,work_date,count(*),sum(duration_minutes) FROM timesheets GROUP BY 1,2,3 ORDER BY 1,2,3;`. Cocokkan pengguna, project dan tanggal yang sama.
6. Buka Swagger UI dan hasil uji AT-04. Tunjukkan bahwa admin dapat membaca entri lintas akun, sementara perubahan tetap dibatasi kepada pemilik.
7. Untuk demo teknis, jalankan `python3 main.py up --observability`. Lihat `python3 main.py status`, dashboard Grafana Timesheet operations, dan `python3 main.py reconcile` setelah sinkronisasi. Perintah `python3 main.py test --cdc` menjalankan skenario gangguan pada proyek Docker sementara.
8. Tunjukkan checkpoint MongoDB, keputusan arsitektur, batasan yang tercatat dan hasil pengujian aktual. Akhiri dengan `python3 main.py down`.

Gunakan akun baru untuk setiap demo agar total awal nol. Hindari menampilkan isi .env, cookie sesi, credential, atau data pengguna asli ketika berbagi layar.
