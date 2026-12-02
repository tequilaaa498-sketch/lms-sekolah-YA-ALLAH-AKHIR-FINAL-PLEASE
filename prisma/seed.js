const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')
const db = new PrismaClient()

async function main() {
  const password = await bcrypt.hash('password123', 10)
  const mk = (nama, email, role, extra = {}) =>
    db.user.upsert({ where: { email }, update: {}, create: { nama, email, password, role, ...extra } })

  await mk('Admin Sekolah', 'admin@sekolah.sch.id', 'ADMIN')
  await mk('Kepala Sekolah', 'kepsek@sekolah.sch.id', 'KEPSEK')
  await mk('Tim Kurikulum', 'kurikulum@sekolah.sch.id', 'KURIKULUM')
  const sari = await mk('Ibu Sari', 'sari@sekolah.sch.id', 'GURU', { mapel: 'Matematika' })
  await mk('Pak Rudi', 'rudi@sekolah.sch.id', 'GURU', { mapel: 'Bahasa Indonesia' })

  const kelas = await db.kelas.upsert({
    where: { nama: 'X PPLG 1' }, update: {},
    create: { nama: 'X PPLG 1', jurusan: 'PPLG', waliId: sari.id },
  })
  await mk('Ahmad Fauzi', 'ahmad@sekolah.sch.id', 'SISWA', { kelasId: kelas.id })
  await mk('Nadya Putri', 'nadya@sekolah.sch.id', 'SISWA', { kelasId: kelas.id })
  console.log('Seed selesai. Semua akun contoh: password123')
}
main().finally(() => db.$disconnect())
