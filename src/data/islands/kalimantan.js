export default {
  id: 'kalimantan',
  label: 'Kalimantan',
  silhouetteUrl: 'assets/islands/kalimantan/silhouette.svg',
  fabricUrl: 'assets/textiles/kalimantan.webp',
  fabricBaseRgb: [4, 65, 106],
  ornamentUrl: 'assets/islands/kalimantan/ornament.svg',
  fabricLabel: 'Kain Doyo rujukan proyek',
  paletteId: 'kalimantan',
  map: { x: 341.55, y: -6.53, w: 302.71, h: 473.27 },
  quiz: [
    {
      id: 'kalimantan-motif',
      prompt: 'Apa label rujukan motif pada paket aset proyek Kalimantan ini?',
      options: [
        { id: 'a', label: 'Kain Doyo rujukan proyek' },
        { id: 'b', label: 'Lipa Sabbe rujukan proyek' }
      ],
      answerId: 'a',
      sourceNote: 'Label motif diambil dari paket aset proyek Kalimantan, bukan dari artefak historis.'
    },
    {
      id: 'kalimantan-palette',
      prompt: 'Apa fungsi enam warna benang yang dapat dipilih?',
      options: [
        { id: 'a', label: 'Warna dasar kain yang ditenun pemain' },
        { id: 'b', label: 'Palet latihan studio' }
      ],
      answerId: 'a',
      sourceNote: 'Palet mengatur warna dasar benang. Motif merujuk gambar Kain Doyo lokal; warna hasil adalah pilihan pemain.'
    },
    {
      id: 'kalimantan-silhouette',
      prompt: 'Apa sumber siluet peta Kalimantan pada paket aset ini?',
      options: [
        { id: 'a', label: 'Turunan data Natural Earth domain publik' },
        { id: 'b', label: 'Ilustrasi pola kain proyek' }
      ],
      answerId: 'a',
      sourceNote: 'Siluet adalah turunan data Natural Earth domain publik yang diberi kredit melalui id map-kalimantan.'
    }
  ],
  creditIds: [
    'map-kalimantan',
    'fabric-kalimantan',
    'ornament-kalimantan'
  ],
  paletteKind: 'fabric'
};
