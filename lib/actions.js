'use server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import bcrypt from 'bcryptjs'
import { mkdir, writeFile } from 'fs/promises'
import path from 'path'
import { db } from './db'
import { setSession, clearSession, getUser, requireRole, HOME } from './auth'

const s = (fd, k) => String(fd.get(k) || '').trim()
const num = (fd, k) => (fd.get(k) ? Number(fd.get(k)) : null)

async function simpan(file) {
  if (!file || !file.size || file.type !== 'application/pdf') return null
  await mkdir('uploads', { recursive: true })
  const nama = Date.now() + '-' + file.name.replace(/[^\w.-]/g, '_')
  await writeFile(path.join('uploads', nama), Buffer.from(await file.arrayBuffer()))
  return '/files/' + nama
}

// ---------- Auth ----------
export async function login(_, fd) {
  const u = await db.user.findUnique({ where: { email: s(fd, 'email').toLowerCase() } })
  if (!u || !(await bcrypt.compare(s(fd, 'password'), u.password))) return { error: 'Email atau password salah.' }
  await setSession(u)
  redirect(HOME[u.role])
}
export async function logout() { await clearSession(); redirect('/login') }

// ---------- Admin ----------
export async function tambahKelas(fd) {
  await requireRole('ADMIN')
  await db.kelas.create({ data: { nama: s(fd, 'nama'), jurusan: s(fd, 'jurusan'), waliId: num(fd, 'waliId'), deskripsi: s(fd, 'deskripsi') || null } })
  revalidatePath('/admin', 'layout')
}
export async function tambahUser(role, fd) {
  await requireRole('ADMIN')
  if (!['SISWA', 'GURU', 'KEPSEK', 'KURIKULUM'].includes(role)) return
  await db.user.create({
    data: {
      nama: s(fd, 'nama'), email: s(fd, 'email').toLowerCase(), role,
      password: await bcrypt.hash(s(fd, 'password') || 'password123', 10),
      mapel: role === 'GURU' ? s(fd, 'mapel') : null,
      kelasId: role === 'SISWA' ? num(fd, 'kelasId') : null,
    },
  })
  revalidatePath('/admin', 'layout')
}

// ---------- Hapus (dipakai admin & guru) ----------
export async function hapus(model, id) {
  const u = await getUser()
  if (!u) redirect('/login')
  const izin = { kelas: 'ADMIN', user: 'ADMIN', materi: 'GURU', asesmen: 'GURU', tugas: 'GURU' }
  if (izin[model] !== u.role) return
  const row = await db[model].findUnique({ where: { id } })
  if (!row) return
  if (model === 'user' && row.role === 'ADMIN') return
  if (model !== 'kelas' && model !== 'user' && row.guruId !== u.id) return
  await db[model].delete({ where: { id } })
  revalidatePath('/', 'layout')
}

// ---------- Guru ----------
export async function tambahMateri(fd) {
  const u = await requireRole('GURU')
  const tipe = s(fd, 'tipe') === 'LINK' ? 'LINK' : 'PDF'
  const url = tipe === 'PDF' ? await simpan(fd.get('file')) : s(fd, 'link')
  if (!url) return
  await db.materi.create({ data: { judul: s(fd, 'judul'), tipe, url, kelasId: num(fd, 'kelasId'), guruId: u.id } })
  revalidatePath('/guru/materi')
}

// Format soal, satu per baris:  pertanyaan | opsi A | opsi B | opsi C | kunci (huruf)
export async function tambahAsesmen(fd) {
  const u = await requireRole('GURU')
  const soal = s(fd, 'soal').split('\n')
    .map((l) => l.split('|').map((x) => x.trim()))
    .filter((p) => p.length >= 4)
    .map((p) => { const kunci = p.pop().toUpperCase().charCodeAt(0) - 65; return { teks: p[0], opsi: p.slice(1), kunci } })
    .filter((q) => q.kunci >= 0 && q.kunci < q.opsi.length)
  if (!soal.length) return
  await db.asesmen.create({
    data: { judul: s(fd, 'judul'), tipe: s(fd, 'tipe') === 'UJIAN' ? 'UJIAN' : 'KUIS', kelasId: num(fd, 'kelasId'), guruId: u.id, soal: { create: soal } },
  })
  revalidatePath('/guru/assessmen')
}
export async function tambahTugas(fd) {
  const u = await requireRole('GURU')
  await db.tugas.create({ data: { judul: s(fd, 'judul'), batas: new Date(s(fd, 'batas')), kelasId: num(fd, 'kelasId'), guruId: u.id } })
  revalidatePath('/guru/tugas')
}
export async function nilaiTugas(id, fd) {
  const u = await requireRole('GURU')
  const p = await db.pengumpulan.findUnique({ where: { id }, include: { tugas: true } })
  if (!p || p.tugas.guruId !== u.id) return
  const n = Math.min(100, Math.max(0, Number(fd.get('nilai'))))
  await db.pengumpulan.update({ where: { id }, data: { nilai: Number.isNaN(n) ? null : n } })
  revalidatePath('/guru/tugas', 'layout')
}

// ---------- Siswa ----------
export async function kerjakan(id, fd) {
  const u = await requireRole('SISWA')
  const a = await db.asesmen.findUnique({ where: { id }, include: { soal: true } })
  if (!a || a.kelasId !== u.kelasId || !a.soal.length) return
  const sudah = await db.percobaan.findUnique({ where: { asesmenId_siswaId: { asesmenId: id, siswaId: u.id } } })
  if (!sudah) {
    const benar = a.soal.filter((q) => { const v = fd.get('q' + q.id); return v !== null && Number(v) === q.kunci }).length
    await db.percobaan.create({ data: { asesmenId: id, siswaId: u.id, nilai: Math.round((benar / a.soal.length) * 1000) / 10 } })
  }
  redirect('/siswa/assessmen')
}
export async function kumpulTugas(id, fd) {
  const u = await requireRole('SISWA')
  const t = await db.tugas.findUnique({ where: { id } })
  if (!t || t.kelasId !== u.kelasId || new Date() > t.batas) return
  const file = await simpan(fd.get('file'))
  const link = s(fd, 'link') || null
  if (!file && !link) return
  await db.pengumpulan.upsert({
    where: { tugasId_siswaId: { tugasId: id, siswaId: u.id } },
    update: { file, link, waktu: new Date() },
    create: { tugasId: id, siswaId: u.id, file, link },
  })
  revalidatePath('/siswa/tugas')
}

// ---------- Admin: edit kelas & akun ----------
export async function editKelas(id, fd) {
  await requireRole('ADMIN')
  await db.kelas.update({
    where: { id },
    data: { nama: s(fd, 'nama'), jurusan: s(fd, 'jurusan'), waliId: num(fd, 'waliId'), deskripsi: s(fd, 'deskripsi') || null },
  })
  revalidatePath('/admin', 'layout')
}
export async function masukkanSiswa(kelasId, fd) {
  await requireRole('ADMIN')
  const id = num(fd, 'siswaId')
  if (!id) return
  await db.user.updateMany({ where: { id, role: 'SISWA' }, data: { kelasId } })
  revalidatePath('/admin', 'layout')
}
export async function keluarkanSiswa(id) {
  await requireRole('ADMIN')
  await db.user.updateMany({ where: { id, role: 'SISWA' }, data: { kelasId: null } })
  revalidatePath('/admin', 'layout')
}
export async function editUser(id, fd) {
  await requireRole('ADMIN')
  const u = await db.user.findUnique({ where: { id } })
  if (!u || u.role === 'ADMIN') return
  const data = { nama: s(fd, 'nama'), email: s(fd, 'email').toLowerCase() }
  if (u.role === 'GURU') data.mapel = s(fd, 'mapel')
  if (u.role === 'SISWA') data.kelasId = num(fd, 'kelasId')
  if (s(fd, 'password')) data.password = await bcrypt.hash(s(fd, 'password'), 10)
  await db.user.update({ where: { id }, data })
  revalidatePath('/admin', 'layout')
  redirect(u.role === 'GURU' ? '/admin/guru' : u.role === 'SISWA' ? '/admin/kelas' : '/admin/akun/' + u.role.toLowerCase())
}
