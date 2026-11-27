export default {
  id: 'sulawesi',
  label: 'Sulawesi',
  silhouetteUrl: 'assets/islands/sulawesi/silhouette.svg',
  fabricUrl: 'assets/textiles/sulawesi.webp',
  fabricBaseRgb: [252, 150, 191],
  ornamentUrl: 'assets/islands/sulawesi/ornament.svg',
  fabricLabel: 'Lipa Sabbe rujukan proyek',
  paletteId: 'sulawesi',
  map: { x: 599.61, y: 204.0, w: 199.49, h: 312.0 },
  quiz: [
    {
      id: 'sulawesi-motif',
      prompt: 'Apa label rujukan motif pada paket aset proyek Sulawesi ini?',
      options: [
        { id: 'a', label: 'Lipa Sabbe rujukan proyek' },
        { id: 'b', label: 'Kain Doyo rujukan proyek' }
      ],
      answerId: 'a',
      sourceNote: 'Label motif diambil dari paket aset proyek Sulawesi, bukan dari artefak historis.'
    },
    {
      id: 'sulawesi-palette',
      prompt: 'Apa fungsi enam warna benang yang dapat dipilih?',
      options: [
        { id: 'a', label: 'Warna dasar kain yang ditenun pemain' },
        { id: 'b', label: 'Palet latihan studio' }
      ],
      answerId: 'a',
      sourceNote: 'Palet mengatur warna dasar benang. Motif merujuk gambar Lipa Sabbe lokal; warna hasil adalah pilihan pemain.'
    },
    {
      id: 'sulawesi-silhouette',
      prompt: 'Apa sumber siluet peta Sulawesi pada paket aset ini?',
      options: [
        { id: 'a', label: 'Turunan data Natural Earth domain publik' },
        { id: 'b', label: 'Ilustrasi pola kain proyek' }
      ],
      answerId: 'a',
      sourceNote: 'Siluet adalah turunan data Natural Earth domain publik yang diberi kredit melalui id map-sulawesi.'
    }
  ],
  creditIds: [
    'map-sulawesi',
    'fabric-sulawesi',
    'ornament-sulawesi'
  ],
  paletteKind: 'fabric'
};
