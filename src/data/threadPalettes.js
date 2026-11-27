function palette(islandId, label, kind, hexes) {
  return {
    label,
    kind,
    colors: hexes.map((hex, index) => ({
      id: `${islandId}-thread-${index + 1}`,
      label: `Warna ${index + 1}`,
      hex
    }))
  };
}

export const THREAD_PALETTES = {
  sumatera: palette('sumatera', 'Original SVG palette', 'fabric', [
    '#4A1745',
    '#E8B84B',
    '#9C2E2A',
    '#F3E7CF',
    '#7A4A2B',
    '#2F1B14'
  ]),
  jawa: palette('jawa', 'Original SVG palette', 'fabric', [
    '#3B2A20',
    '#A44A2C',
    '#D89B2B',
    '#173E5A',
    '#F3E7CF',
    '#6E5B45'
  ]),
  bali: palette('bali', 'Original SVG palette', 'fabric', [
    '#9C2E2A',
    '#D89B2B',
    '#F3E7CF',
    '#3F6B4A',
    '#2F1B14',
    '#E7C27A'
  ]),
  'nusa-tenggara': palette('nusa-tenggara', 'Original SVG palette', 'fabric', [
    '#2F1B14',
    '#D89B2B',
    '#173E5A',
    '#F3E7CF',
    '#3F6B4A',
    '#9C2E2A'
  ]),
  kalimantan: palette('kalimantan', 'Original SVG palette', 'fabric', [
    '#173E5A',
    '#F3E7CF',
    '#2F1B14',
    '#6C8FA3',
    '#D89B2B',
    '#3F6B4A'
  ]),
  sulawesi: palette('sulawesi', 'Original SVG palette', 'fabric', [
    '#C96E9E',
    '#53B7A7',
    '#173E5A',
    '#F3E7CF',
    '#9C2E2A',
    '#3F6B4A'
  ]),
  maluku: palette('maluku', 'Original SVG palette', 'fabric', [
    '#2F1B14',
    '#F3E7CF',
    '#A44A2C',
    '#D89B2B',
    '#6E5B45',
    '#173E5A'
  ]),
  papua: palette('papua', 'Practice palette', 'practice', [
    '#3F6B4A',
    '#173E5A',
    '#2F1B14',
    '#D89B2B',
    '#F3E7CF',
    '#9C2E2A'
  ])
};
