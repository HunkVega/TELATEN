export default {
  id: 'sumatera',
  label: 'Sumatera',
  silhouetteUrl: 'assets/islands/sumatera/silhouette.svg',
  fabricUrl: 'assets/textiles/sumatera.webp',
  fabricBaseRgb: [139, 10, 74],
  ornamentUrl: 'assets/islands/sumatera/ornament.svg',
  fabricLabel: 'Songket Palembang rujukan proyek',
  paletteId: 'sumatera',
  map: { x: -11.67, y: 44.84, w: 320.44, h: 497.69 },
  quiz: [
    {
      id: 'sumatera-motif',
      prompt: 'Apa label rujukan motif pada paket aset proyek Sumatera ini?',
      options: [
        { id: 'a', label: 'Songket Palembang rujukan proyek' },
        { id: 'b', label: 'Wayang kulit rujukan proyek' }
      ],
      answerId: 'a',
      sourceNote: 'Label motif diambil dari paket aset proyek Sumatera, bukan dari artefak historis.'
    },
    {
      id: 'sumatera-palette',
      prompt: 'Apa fungsi enam warna benang yang dapat dipilih?',
      options: [
        { id: 'a', label: 'Warna dasar kain yang ditenun pemain' },
        { id: 'b', label: 'Palet latihan studio' }
      ],
      answerId: 'a',
      sourceNote: 'Palet mengatur warna dasar benang. Motif merujuk gambar Songket Palembang lokal; warna hasil adalah pilihan pemain.'
    },
    {
      id: 'sumatera-silhouette',
      prompt: 'Apa sumber siluet peta Sumatera pada paket aset ini?',
      options: [
        { id: 'a', label: 'Turunan data Natural Earth domain publik' },
        { id: 'b', label: 'Ilustrasi pola kain proyek' }
      ],
      answerId: 'a',
      sourceNote: 'Siluet adalah turunan data Natural Earth domain publik yang diberi kredit melalui id map-sumatera.'
    }
  ],
  creditIds: [
    'map-sumatera',
    'fabric-sumatera',
    'ornament-sumatera',
    'culture-rumah-gadang',
    'culture-batik-malay'
  ],
  paletteKind: 'fabric'
};
