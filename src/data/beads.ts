export interface BeadColor {
  name: string
  hex: string
  code?: string
}

export interface BeadBrand {
  id: 'perler' | 'hama' | 'artkal'
  name: string
  colors: BeadColor[]
}

export const BEAD_BRANDS: BeadBrand[] = [
  {
    id: 'perler',
    name: 'Perler',
    colors: [
      { name: 'White', hex: '#FFFFFF', code: '01' },
      { name: 'Cream', hex: '#FDF5E6', code: '02' },
      { name: 'Tan', hex: '#D2B48C', code: '03' },
      { name: 'Light Brown', hex: '#C4A882', code: '04' },
      { name: 'Dark Brown', hex: '#8B4513', code: '05' },
      { name: 'Black', hex: '#1A1A1A', code: '06' },
      { name: 'Grey', hex: '#808080', code: '07' },
      { name: 'Light Grey', hex: '#C0C0C0', code: '08' },
      { name: 'Dark Grey', hex: '#555555', code: '09' },
      { name: 'Red', hex: '#E60000', code: '10' },
      { name: 'Bright Red', hex: '#FF3333', code: '11' },
      { name: 'Maroon', hex: '#800000', code: '12' },
      { name: 'Coral', hex: '#FF6B6B', code: '13' },
      { name: 'Pink', hex: '#FF69B4', code: '14' },
      { name: 'Hot Pink', hex: '#FF1493', code: '15' },
      { name: 'Light Pink', hex: '#FFB6C1', code: '16' },
      { name: 'Orange', hex: '#FF8C00', code: '17' },
      { name: 'Dark Orange', hex: '#E65C00', code: '18' },
      { name: 'Peach', hex: '#FFDAB9', code: '19' },
      { name: 'Yellow', hex: '#FFD700', code: '20' },
      { name: 'Lemon Yellow', hex: '#FFF44F', code: '21' },
      { name: 'Pastel Yellow', hex: '#FFFACD', code: '22' },
      { name: 'Lime', hex: '#32CD32', code: '23' },
      { name: 'Green', hex: '#008000', code: '24' },
      { name: 'Dark Green', hex: '#006400', code: '25' },
      { name: 'Bright Green', hex: '#00FF00', code: '26' },
      { name: 'Pastel Green', hex: '#98FB98', code: '27' },
      { name: 'Teal', hex: '#008080', code: '28' },
      { name: 'Turquoise', hex: '#40E0D0', code: '29' },
      { name: 'Light Blue', hex: '#ADD8E6', code: '30' },
      { name: 'Blue', hex: '#0000FF', code: '31' },
      { name: 'Dark Blue', hex: '#00008B', code: '32' },
      { name: 'Royal Blue', hex: '#4169E1', code: '33' },
      { name: 'Periwinkle', hex: '#CCCCFF', code: '34' },
      { name: 'Purple', hex: '#800080', code: '35' },
      { name: 'Lavender', hex: '#E6E6FA', code: '36' },
      { name: 'Plum', hex: '#DDA0DD', code: '37' },
      { name: 'Magenta', hex: '#FF00FF', code: '38' },
      { name: 'Fuchsia', hex: '#FF00CC', code: '39' },
      { name: 'Pastel Violet', hex: '#D8BFD8', code: '40' },
      { name: 'Kiwi Lime', hex: '#7FFF00', code: '41' },
      { name: 'Cheddar', hex: '#FFA500', code: '42' },
      { name: 'Raspberry', hex: '#DC143C', code: '43' },
      { name: 'Bubblegum', hex: '#FF77FF', code: '44' },
      { name: 'Toothpaste', hex: '#87CEEB', code: '45' },
      { name: 'Glow In Dark', hex: '#E8F5E9', code: '46' },
      { name: 'Neon Yellow', hex: '#CCFF00', code: '47' },
      { name: 'Neon Orange', hex: '#FF6600', code: '48' },
      { name: 'Neon Pink', hex: '#FF1493', code: '49' },
      { name: 'Neon Green', hex: '#39FF14', code: '50' },
    ],
  },
  {
    id: 'hama',
    name: 'Hama',
    colors: [
      { name: 'White', hex: '#F5F5F5', code: '01' },
      { name: 'Black', hex: '#1C1C1C', code: '02' },
      { name: 'Light Grey', hex: '#BDBDBD', code: '03' },
      { name: 'Dark Grey', hex: '#616161', code: '04' },
      { name: 'Brown', hex: '#795548', code: '05' },
      { name: 'Light Brown', hex: '#A1887F', code: '06' },
      { name: 'Dark Brown', hex: '#5D4037', code: '07' },
      { name: 'Beige', hex: '#F5E6D3', code: '08' },
      { name: 'Pastel Pink', hex: '#F8BBD0', code: '09' },
      { name: 'Pink', hex: '#E91E63', code: '10' },
      { name: 'Magenta', hex: '#C2185B', code: '11' },
      { name: 'Light Pink', hex: '#FCE4EC', code: '12' },
      { name: 'Red', hex: '#D32F2F', code: '13' },
      { name: 'Dark Red', hex: '#B71C1C', code: '14' },
      { name: 'Orange', hex: '#FF9800', code: '15' },
      { name: 'Dark Orange', hex: '#E65100', code: '16' },
      { name: 'Peach', hex: '#FFCCBC', code: '17' },
      { name: 'Yellow', hex: '#FFEB3B', code: '18' },
      { name: 'Light Yellow', hex: '#FFF9C4', code: '19' },
      { name: 'Pastel Yellow', hex: '#FFF176', code: '20' },
      { name: 'Lime', hex: '#CDDC39', code: '21' },
      { name: 'Light Green', hex: '#8BC34A', code: '22' },
      { name: 'Green', hex: '#4CAF50', code: '23' },
      { name: 'Dark Green', hex: '#2E7D32', code: '24' },
      { name: 'Pastel Green', hex: '#C8E6C9', code: '25' },
      { name: 'Turquoise', hex: '#009688', code: '26' },
      { name: 'Light Turquoise', hex: '#80CBC4', code: '27' },
      { name: 'Teal', hex: '#00796B', code: '28' },
      { name: 'Aqua', hex: '#00BCD4', code: '29' },
      { name: 'Light Blue', hex: '#BBDEFB', code: '30' },
      { name: 'Sky Blue', hex: '#42A5F5', code: '31' },
      { name: 'Blue', hex: '#1976D2', code: '32' },
      { name: 'Dark Blue', hex: '#0D47A1', code: '33' },
      { name: 'Light Purple', hex: '#CE93D8', code: '34' },
      { name: 'Purple', hex: '#9C27B0', code: '35' },
      { name: 'Dark Purple', hex: '#6A1B9A', code: '36' },
      { name: 'Lavender', hex: '#EDE7F6', code: '37' },
      { name: 'Pastel Blue', hex: '#E3F2FD', code: '38' },
      { name: 'Coral', hex: '#FF7043', code: '39' },
      { name: 'Salmon', hex: '#FA8072', code: '40' },
      { name: 'Mint', hex: '#A5D6A7', code: '41' },
      { name: 'Pastel Orange', hex: '#FFE0B2', code: '42' },
      { name: 'Chocolate', hex: '#4E342E', code: '43' },
      { name: 'Cream', hex: '#FFF8E1', code: '44' },
      { name: 'Gold', hex: '#FFD700', code: '45' },
      { name: 'Silver', hex: '#C0C0C0', code: '46' },
      { name: 'Copper', hex: '#D4735E', code: '47' },
      { name: 'Transparent', hex: '#FFFFFF', code: '48' },
      { name: 'Glow In Dark', hex: '#E8F5E9', code: '49' },
      { name: 'Neon Yellow', hex: '#D4E157', code: '50' },
    ],
  },
  {
    id: 'artkal',
    name: 'Artkal',
    colors: [
      { name: 'White', hex: '#F5F5F0', code: 'A01' },
      { name: 'Cream', hex: '#FFFDD0', code: 'A02' },
      { name: 'Beige', hex: '#F5E6CC', code: 'A03' },
      { name: 'Light Tan', hex: '#DEC4A0', code: 'A04' },
      { name: 'Tan', hex: '#C4A882', code: 'A05' },
      { name: 'Brown', hex: '#8B6F47', code: 'A06' },
      { name: 'Dark Brown', hex: '#5C4033', code: 'A07' },
      { name: 'Black', hex: '#1A1A1A', code: 'A08' },
      { name: 'Light Grey', hex: '#D3D3D3', code: 'A09' },
      { name: 'Grey', hex: '#999999', code: 'A10' },
      { name: 'Dark Grey', hex: '#555555', code: 'A11' },
      { name: 'Red', hex: '#DC143C', code: 'A12' },
      { name: 'Bright Red', hex: '#FF2400', code: 'A13' },
      { name: 'Dark Red', hex: '#8B0000', code: 'A14' },
      { name: 'Maroon', hex: '#800000', code: 'A15' },
      { name: 'Pink', hex: '#FF69B4', code: 'A16' },
      { name: 'Hot Pink', hex: '#FF1493', code: 'A17' },
      { name: 'Light Pink', hex: '#FFB6C1', code: 'A18' },
      { name: 'Salmon', hex: '#FA8072', code: 'A19' },
      { name: 'Coral', hex: '#FF7F50', code: 'A20' },
      { name: 'Orange', hex: '#FF8C00', code: 'A21' },
      { name: 'Dark Orange', hex: '#FF4500', code: 'A22' },
      { name: 'Peach', hex: '#FFDAB9', code: 'A23' },
      { name: 'Yellow', hex: '#FFE135', code: 'A24' },
      { name: 'Lemon Yellow', hex: '#FFF700', code: 'A25' },
      { name: 'Pastel Yellow', hex: '#FFFACD', code: 'A26' },
      { name: 'Gold', hex: '#FFD700', code: 'A27' },
      { name: 'Lime Green', hex: '#32CD32', code: 'A28' },
      { name: 'Green', hex: '#228B22', code: 'A29' },
      { name: 'Dark Green', hex: '#006400', code: 'A30' },
      { name: 'Forest Green', hex: '#2E8B57', code: 'A31' },
      { name: 'Pastel Green', hex: '#98FB98', code: 'A32' },
      { name: 'Mint', hex: '#98FF98', code: 'A33' },
      { name: 'Olive', hex: '#556B2F', code: 'A34' },
      { name: 'Teal', hex: '#008080', code: 'A35' },
      { name: 'Turquoise', hex: '#40E0D0', code: 'A36' },
      { name: 'Aqua', hex: '#00FFFF', code: 'A37' },
      { name: 'Sky Blue', hex: '#87CEEB', code: 'A38' },
      { name: 'Light Blue', hex: '#ADD8E6', code: 'A39' },
      { name: 'Blue', hex: '#1E90FF', code: 'A40' },
      { name: 'Royal Blue', hex: '#4169E1', code: 'A41' },
      { name: 'Dark Blue', hex: '#00008B', code: 'A42' },
      { name: 'Navy', hex: '#000080', code: 'A43' },
      { name: 'Purple', hex: '#800080', code: 'A44' },
      { name: 'Dark Purple', hex: '#4B0082', code: 'A45' },
      { name: 'Lavender', hex: '#E6E6FA', code: 'A46' },
      { name: 'Plum', hex: '#DDA0DD', code: 'A47' },
      { name: 'Magenta', hex: '#FF00FF', code: 'A48' },
      { name: 'Fuchsia', hex: '#FF00CC', code: 'A49' },
      { name: 'Pastel Violet', hex: '#D8BFD8', code: 'A50' },
    ],
  },
]

export function getNearestBeadColor(
  r: number,
  g: number,
  b: number,
  colors: BeadColor[],
): BeadColor {
  let nearest = colors[0]
  let minDist = Infinity

  for (const color of colors) {
    const cr = parseInt(color.hex.slice(1, 3), 16)
    const cg = parseInt(color.hex.slice(3, 5), 16)
    const cb = parseInt(color.hex.slice(5, 7), 16)

    const dist = Math.sqrt(
      (cr - r) ** 2 + (cg - g) ** 2 + (cb - b) ** 2,
    )
    if (dist < minDist) {
      minDist = dist
      nearest = color
    }
  }

  return nearest
}

export function getBrandById(id: string): BeadBrand | undefined {
  return BEAD_BRANDS.find((b) => b.id === id)
}
