import { db } from './db'
const avg = (x) => (x.length ? Math.round((x.reduce((p, c) => p + c, 0) / x.length) * 10) / 10 : null)

// Satu baris per (siswa, guru) yang sudah punya nilai.
export async function rekap({ guruId, kelasId, siswaId } = {}) {
  const siswa = await db.user.findMany({
    where: { role: 'SISWA', ...(kelasId && { kelasId }), ...(siswaId && { id: siswaId }) },
    include: {
      kelas: true,
      percobaan: { include: { asesmen: { include: { guru: true } } } },
      pengumpulan: { include: { tugas: { include: { guru: true } } } },
    },
    orderBy: { nama: 'asc' },
  })
  const rows = []
  for (const s of siswa) {
    const per = new Map()
    const bucket = (g) => { if (!per.has(g.id)) per.set(g.id, { g, kuis: [], ujian: [], tugas: [] }); return per.get(g.id) }
    for (const p of s.percobaan) bucket(p.asesmen.guru)[p.asesmen.tipe === 'KUIS' ? 'kuis' : 'ujian'].push(p.nilai)
    for (const t of s.pengumpulan) if (t.nilai != null) bucket(t.tugas.guru).tugas.push(t.nilai)
    for (const { g, kuis, ujian, tugas } of per.values()) {
      if (guruId && g.id !== guruId) continue
      rows.push({
        siswa: s.nama, kelas: s.kelas?.nama || '-', guru: g.nama, mapel: g.mapel || '-',
        kuis: avg(kuis), ujian: avg(ujian), tugas: avg(tugas),
        rata: avg([avg(kuis), avg(ujian), avg(tugas)].filter((v) => v != null)),
      })
    }
  }
  return rows
}
