export default {
  id: 'nusa-tenggara',
  label: 'Nusa Tenggara',
  silhouetteUrl: 'assets/islands/nusa-tenggara/silhouette.svg',
  fabricUrl: 'assets/textiles/nusa-tenggara.webp',
  fabricBaseRgb: [19, 19, 19],
  ornamentUrl: 'assets/islands/nusa-tenggara/ornament.svg',
  fabricLabel: 'Sasak Lombok rujukan proyek',
  paletteId: 'nusa-tenggara',
  map: { x: 522.19, y: 560.21, w: 327.61, h: 152.82 },
  quiz: [
    {
      id: 'nusa-tenggara-motif',
      prompt: 'Apa label rujukan motif pada paket aset proyek Nusa Tenggara ini?',
      options: [
        { id: 'a', label: 'Sasak Lombok rujukan proyek' },
        { id: 'b', label: 'Endek rujukan proyek' }
      ],
      answerId: 'a',
      sourceNote: 'Label motif diambil dari paket aset proyek Nusa Tenggara, bukan dari artefak historis.'
    },
    {
      id: 'nusa-tenggara-palette',
      prompt: 'Apa fungsi enam warna benang yang dapat dipilih?',
      options: [
        { id: 'a', label: 'Warna dasar kain yang ditenun pemain' },
        { id: 'b', label: 'Palet latihan studio' }
      ],
      answerId: 'a',
      sourceNote: 'Palet mengatur warna dasar benang. Motif merujuk gambar Sasak Lombok lokal; warna hasil adalah pilihan pemain.'
    },
    {
      id: 'nusa-tenggara-silhouette',
      prompt: 'Apa sumber siluet peta Nusa Tenggara pada paket aset ini?',
      options: [
        { id: 'a', label: 'Turunan data Natural Earth domain publik' },
        { id: 'b', label: 'Ilustrasi pola kain proyek' }
      ],
      answerId: 'a',
      sourceNote: 'Siluet adalah turunan data Natural Earth domain publik yang diberi kredit melalui id map-nusa-tenggara.'
    }
  ],
  creditIds: [
    'map-nusa-tenggara',
    'fabric-nusa-tenggara',
    'ornament-nusa-tenggara'
  ],
  paletteKind: 'fabric'
};
