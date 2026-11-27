export default {
  id: 'papua',
  label: 'Papua',
  silhouetteUrl: 'assets/islands/papua/silhouette.svg',
  fabricUrl: 'assets/islands/papua/fabric.svg',
  ornamentUrl: 'assets/islands/papua/ornament.svg',
  fabricLabel: 'Pola latihan, bukan kain Papua',
  paletteId: 'papua',
  map: { x: 904.13, y: 279.79, w: 307.87, h: 366.27 },
  quiz: [
    {
      id: 'papua-textile',
      prompt: 'Apa status aset kain tekstil Papua lokal pada proyek ini?',
      options: [
        { id: 'a', label: 'Tidak tersedia pada aset lokal proyek' },
        { id: 'b', label: 'Tersedia sebagai kain Papua terverifikasi' }
      ],
      answerId: 'a',
      sourceNote: 'Aset kain tekstil Papua lokal tidak tersedia, jadi tidak ada klaim kain Papua dari aset lain.'
    },
    {
      id: 'papua-pattern',
      prompt: 'Pola apa yang dipakai pada aset fabrik Papua proyek ini?',
      options: [
        { id: 'a', label: 'Pola latihan proyek, bukan kain Papua' },
        { id: 'b', label: 'Motif Papua upacara terverifikasi' }
      ],
      answerId: 'a',
      sourceNote: 'SVG Papua adalah pola latihan proyek, bukan tekstil Papua historis atau upacara.'
    },
    {
      id: 'papua-colors',
      prompt: 'Bagaimana enam warna benang Papua harus disebut?',
      options: [
        { id: 'a', label: 'Token latihan, bukan klaim kain Papua' },
        { id: 'b', label: 'Warna asli kain Papua terverifikasi' }
      ],
      answerId: 'a',
      sourceNote: 'Warna Papua adalah token latihan, bukan klaim tekstil Papua.'
    }
  ],
  creditIds: [
    'map-papua',
    'fabric-papua',
    'ornament-papua'
  ],
  paletteKind: 'practice'
};
