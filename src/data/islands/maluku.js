export default {
  id: 'maluku',
  label: 'Maluku',
  silhouetteUrl: 'assets/islands/maluku/silhouette.svg',
  fabricUrl: 'assets/textiles/maluku.webp',
  fabricBaseRgb: [17, 20, 23],
  ornamentUrl: 'assets/islands/maluku/ornament.svg',
  fabricLabel: 'Tanimbar rujukan proyek',
  paletteId: 'maluku',
  map: { x: 749.29, y: 177.47, w: 307.87, h: 440.85 },
  quiz: [
    {
      id: 'maluku-motif',
      prompt: 'Apa label rujukan motif pada paket aset proyek Maluku ini?',
      options: [
        { id: 'a', label: 'Tanimbar rujukan proyek' },
        { id: 'b', label: 'Sasak Lombok rujukan proyek' }
      ],
      answerId: 'a',
      sourceNote: 'Label motif diambil dari paket aset proyek Maluku, bukan dari artefak historis.'
    },
    {
      id: 'maluku-palette',
      prompt: 'Apa fungsi enam warna benang yang dapat dipilih?',
      options: [
        { id: 'a', label: 'Warna dasar kain yang ditenun pemain' },
        { id: 'b', label: 'Palet latihan studio' }
      ],
      answerId: 'a',
      sourceNote: 'Palet mengatur warna dasar benang. Motif merujuk gambar Tanimbar lokal; warna hasil adalah pilihan pemain.'
    },
    {
      id: 'maluku-silhouette',
      prompt: 'Apa sumber siluet peta Maluku pada paket aset ini?',
      options: [
        { id: 'a', label: 'Turunan data Natural Earth domain publik' },
        { id: 'b', label: 'Ilustrasi pola kain proyek' }
      ],
      answerId: 'a',
      sourceNote: 'Siluet adalah turunan data Natural Earth domain publik yang diberi kredit melalui id map-maluku.'
    }
  ],
  creditIds: [
    'map-maluku',
    'fabric-maluku',
    'ornament-maluku'
  ],
  paletteKind: 'fabric'
};
