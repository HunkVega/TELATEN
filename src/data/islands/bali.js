export default {
  id: 'bali',
  label: 'Bali',
  silhouetteUrl: 'assets/islands/bali/silhouette.svg',
  fabricUrl: 'assets/textiles/bali.webp',
  fabricBaseRgb: [131, 30, 34],
  ornamentUrl: 'assets/islands/bali/ornament.svg',
  fabricLabel: 'Endek rujukan proyek',
  paletteId: 'bali',
  map: { x: 486.06, y: 571.58, w: 65.29, h: 60.03 },
  quiz: [
    {
      id: 'bali-motif',
      prompt: 'Apa label rujukan motif pada paket aset proyek Bali ini?',
      options: [
        { id: 'a', label: 'Endek rujukan proyek' },
        { id: 'b', label: 'Lurik rujukan proyek' }
      ],
      answerId: 'a',
      sourceNote: 'Label motif diambil dari paket aset proyek Bali, bukan dari artefak historis.'
    },
    {
      id: 'bali-palette',
      prompt: 'Apa fungsi enam warna benang yang dapat dipilih?',
      options: [
        { id: 'a', label: 'Warna dasar kain yang ditenun pemain' },
        { id: 'b', label: 'Palet latihan studio' }
      ],
      answerId: 'a',
      sourceNote: 'Palet mengatur warna dasar benang. Motif merujuk gambar Endek lokal; warna hasil adalah pilihan pemain.'
    },
    {
      id: 'bali-silhouette',
      prompt: 'Apa sumber siluet peta Bali pada paket aset ini?',
      options: [
        { id: 'a', label: 'Turunan data Natural Earth domain publik' },
        { id: 'b', label: 'Ilustrasi pola kain proyek' }
      ],
      answerId: 'a',
      sourceNote: 'Siluet adalah turunan data Natural Earth domain publik yang diberi kredit melalui id map-bali.'
    }
  ],
  creditIds: [
    'map-bali',
    'fabric-bali',
    'ornament-bali'
  ],
  paletteKind: 'fabric'
};
