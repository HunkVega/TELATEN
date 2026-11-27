const SHORT_CREDITS = {
  'map-sumatera': 'Siluet Sumatera: Natural Earth 1:10m, domain publik.',
  'map-jawa': 'Siluet Jawa: Natural Earth 1:10m, domain publik.',
  'map-bali': 'Siluet Bali: Natural Earth 1:10m, domain publik.',
  'map-nusa-tenggara': 'Siluet Nusa Tenggara: Natural Earth 1:10m, domain publik.',
  'map-kalimantan': 'Siluet Kalimantan: Natural Earth 1:10m, domain publik.',
  'map-sulawesi': 'Siluet Sulawesi: Natural Earth 1:10m, domain publik.',
  'map-maluku': 'Siluet Maluku: Natural Earth 1:10m, domain publik.',
  'map-papua': 'Siluet Papua: Natural Earth 1:10m, domain publik.',

  'fabric-sumatera': 'Gambar Songket Palembang: PNG lokal pengguna, dioptimalkan ke WebP. Pencipta dan izin belum terverifikasi.',
  'fabric-jawa': 'Gambar Lurik: PNG lokal pengguna, dioptimalkan ke WebP. Pencipta dan izin belum terverifikasi.',
  'fabric-bali': 'Gambar Endek: PNG lokal pengguna, dioptimalkan ke WebP. Pencipta dan izin belum terverifikasi.',
  'fabric-nusa-tenggara': 'Gambar Sasak Lombok: PNG lokal pengguna, dioptimalkan ke WebP. Pencipta dan izin belum terverifikasi.',
  'fabric-kalimantan': 'Gambar Kain Doyo: PNG lokal pengguna, dioptimalkan ke WebP. Pencipta dan izin belum terverifikasi.',
  'fabric-sulawesi': 'Gambar Lipa Sabbe: PNG lokal pengguna, dioptimalkan ke WebP. Pencipta dan izin belum terverifikasi.',
  'fabric-maluku': 'Gambar Tanimbar: PNG lokal pengguna, dioptimalkan ke WebP. Pencipta dan izin belum terverifikasi.',
  'fabric-papua': 'Pola Papua: SVG latihan proyek, bukan tekstil Papua.',

  'ornament-sumatera': 'Ornamen Sumatera: SVG original proyek, bukan artefak historis.',
  'ornament-jawa': 'Ornamen Jawa: SVG original proyek, bukan artefak historis.',
  'ornament-bali': 'Ornamen Bali: SVG original proyek, bukan artefak historis.',
  'ornament-nusa-tenggara': 'Ornamen Nusa Tenggara: SVG original proyek, bukan artefak historis.',
  'ornament-kalimantan': 'Ornamen Kalimantan: SVG original proyek, bukan artefak historis.',
  'ornament-sulawesi': 'Ornamen Sulawesi: SVG original proyek, bukan artefak historis.',
  'ornament-maluku': 'Ornamen Maluku: SVG original proyek, bukan artefak historis.',
  'ornament-papua': 'Ornamen Papua: SVG latihan proyek, bukan artefak historis.',

  'culture-wayang': 'Wayang Naga: Fandi Zuliyanto, CC BY-SA 4.0, latar Jawa.',
  'culture-rumah-gadang': 'Rumah Gadang: Gunarta (WMID), CC BY-SA 4.0, arsitektur Minangkabau.',
  'culture-batik-malay': 'Batik Sekalianan: EmpAhmadK, CC0 1.0, batik Melayu Malaysia.'
};

export const CULTURAL_ASSETS = Object.freeze({
  backdrop: {
    path: 'assets/islands/indonesia.svg',
    credit: 'Peta latar Natural Earth 1:10m domain publik. Made with Natural Earth. Free vector and raster map data @ naturalearthdata.com.'
  },
  wayang: {
    path: 'assets/cultural/wayang-naga.svg',
    credit: SHORT_CREDITS['culture-wayang']
  },
  rumahGadang: {
    path: 'assets/cultural/rumah-gadang.svg',
    credit: SHORT_CREDITS['culture-rumah-gadang']
  },
  batik: {
    path: 'assets/cultural/batik-sekalianan.svg',
    credit: SHORT_CREDITS['culture-batik-malay']
  },
  sound: {
    path: 'src/systems/soundEngine.js',
    credit: 'Suara disintesiskan saat runtime, bukan rekaman gamelan.'
  }
});

export function creditSummaryFor(island) {
  const ids = Array.isArray(island?.creditIds) ? island.creditIds : [];
  const lines = ids.map((id) => SHORT_CREDITS[id]).filter(Boolean);
  return lines.length > 0 ? lines : ['Kredit aset tidak tercantum dalam daftar proyek.'];
}
