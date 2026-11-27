export default {
  id: 'jawa',
  label: 'Jawa',
  silhouetteUrl: 'assets/islands/jawa/silhouette.svg',
  fabricUrl: 'assets/textiles/jawa.webp',
  fabricBaseRgb: [74, 39, 25],
  ornamentUrl: 'assets/islands/jawa/ornament.svg',
  fabricLabel: 'Lurik rujukan proyek',
  paletteId: 'jawa',
  map: { x: 246.06, y: 480.63, w: 294.97, h: 150.98 },
  quiz: [
    {
      id: 'jawa-motif',
      prompt: 'Apa label rujukan motif pada paket aset proyek Jawa ini?',
      options: [
        { id: 'a', label: 'Lurik rujukan proyek' },
        { id: 'b', label: 'Songket Palembang rujukan proyek' }
      ],
      answerId: 'a',
      sourceNote: 'Label motif diambil dari paket aset proyek Jawa, bukan dari artefak historis.'
    },
    {
      id: 'jawa-palette',
      prompt: 'Apa fungsi enam warna benang yang dapat dipilih?',
      options: [
        { id: 'a', label: 'Warna dasar kain yang ditenun pemain' },
        { id: 'b', label: 'Palet latihan studio' }
      ],
      answerId: 'a',
      sourceNote: 'Palet mengatur warna dasar benang. Motif merujuk gambar Lurik lokal; warna hasil adalah pilihan pemain.'
    },
    {
      id: 'jawa-silhouette',
      prompt: 'Apa sumber siluet peta Jawa pada paket aset ini?',
      options: [
        { id: 'a', label: 'Turunan data Natural Earth domain publik' },
        { id: 'b', label: 'Ilustrasi pola kain proyek' }
      ],
      answerId: 'a',
      sourceNote: 'Siluet adalah turunan data Natural Earth domain publik yang diberi kredit melalui id map-jawa.'
    }
  ],
  creditIds: [
    'map-jawa',
    'fabric-jawa',
    'ornament-jawa',
    'culture-wayang'
  ],
  paletteKind: 'fabric'
};
