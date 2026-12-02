# LMS Sekolah (Next.js + Prisma + MySQL Laragon)

1. Start Laragon (Apache/Nginx + MySQL). Buat database kosong `lms_sekolah` (HeidiSQL / phpMyAdmin).
2. `copy .env.example .env` lalu isi `AUTH_SECRET`.
3. `npm install`
4. `npx prisma db push`   (membuat tabel)
5. `npm run db:seed`      (akun contoh, password: password123)
6. `npm run dev` → http://localhost:3000

Akun contoh: admin@ / kepsek@ / kurikulum@ / sari@ / rudi@ / ahmad@ / nadya@ + `sekolah.sch.id`
File PDF upload tersimpan di folder `uploads/` (lokal; di Vercel perlu storage eksternal).
