import { BEAD_BRANDS } from '../data/beads'
import { Check } from 'lucide-react'

interface ColorPaletteProps {
  brandId: string
  selectedColor: string
  onSelectColor: (color: string) => void
  usedColors: Set<string>
}

export default function ColorPalette({
  brandId,
  selectedColor,
  onSelectColor,
  usedColors,
}: ColorPaletteProps) {
  const brand = BEAD_BRANDS.find((b) => b.id === brandId)
  if (!brand) return null

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
          {brand.colors.length} colors
        </span>
      </div>
      <div className="grid grid-cols-6 gap-1.5">
        {brand.colors.map((color) => {
          const isSelected = color.hex.toUpperCase() === selectedColor.toUpperCase()
          const isUsed = usedColors.has(color.hex.toUpperCase())
          return (
            <button
              key={color.hex}
              title={`${color.name}${color.code ? ` (${color.code})` : ''}${isUsed ? ' ✓ Used' : ''}`}
              className={`relative h-8 w-full rounded-lg transition-all duration-100 hover:scale-110 hover:shadow-md ${
                isSelected
                  ? 'ring-2 ring-violet-500 ring-offset-2 dark:ring-offset-gray-900'
                  : 'ring-1 ring-inset ring-black/10'
              }`}
              style={{ backgroundColor: color.hex }}
              onClick={() => onSelectColor(color.hex)}
              aria-label={`${color.name}${color.code ? ` code ${color.code}` : ''}`}
              aria-selected={isSelected}
            >
              {isSelected && (
                <span className="absolute inset-0 flex items-center justify-center">
                  <Check
                    size={14}
                    className={
                      isColorDark(color.hex)
                        ? 'text-white'
                        : 'text-gray-900'
                    }
                    strokeWidth={3}
                  />
                </span>
              )}
              {isUsed && !isSelected && (
                <span className="absolute bottom-0.5 right-0.5">
                  <span
                    className={`inline-block h-1.5 w-1.5 rounded-full ${
                      isColorDark(color.hex)
                        ? 'bg-white/70'
                        : 'bg-gray-900/40'
                    }`}
                  />
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function isColorDark(hex: string): boolean {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return r * 0.299 + g * 0.587 + b * 0.114 < 140
}
