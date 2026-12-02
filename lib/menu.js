const P = [['/pimpinan', 'Data guru'], ['/pimpinan/nilai', 'Unduh nilai']]
export const MENU = {
  ADMIN: [['/admin', 'Ringkasan'], ['/admin/kelas', 'Kelas & siswa'], ['/admin/guru', 'Guru & pelajaran'], ['/admin/akun/kepsek', 'Akun kepsek'], ['/admin/akun/kurikulum', 'Akun kurikulum']],
  GURU: [['/guru', 'Ringkasan'], ['/guru/siswa', 'Siswa & kelas'], ['/guru/assessmen', 'Assessmen'], ['/guru/materi', 'Materi'], ['/guru/tugas', 'Tugas'], ['/guru/nilai', 'Nilai']],
  SISWA: [['/siswa', 'Ringkasan'], ['/siswa/materi', 'Materi'], ['/siswa/assessmen', 'Assessmen'], ['/siswa/tugas', 'Tugas & projek'], ['/siswa/nilai', 'Nilai']],
  KEPSEK: P, KURIKULUM: P,
}
export const LABEL = { ADMIN: 'Admin', GURU: 'Guru', SISWA: 'Siswa', KEPSEK: 'Kepsek', KURIKULUM: 'Kurikulum' }
