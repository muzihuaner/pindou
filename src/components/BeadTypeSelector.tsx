import { BEAD_BRANDS } from '../data/beads'

interface BeadTypeSelectorProps {
  brandId: string
  onBrandChange: (id: string) => void
}

const brandLogos: Record<string, string> = {
  perler: 'P',
  hama: 'H',
  artkal: 'A',
}

export default function BeadTypeSelector({
  brandId,
  onBrandChange,
}: BeadTypeSelectorProps) {
  return (
    <div className="flex gap-2">
      {BEAD_BRANDS.map((brand) => {
        const isActive = brandId === brand.id
        return (
          <button
            key={brand.id}
            onClick={() => onBrandChange(brand.id)}
            className={`relative flex flex-col items-center gap-1 rounded-xl px-4 py-2 text-sm font-medium transition-all duration-150 ${
              isActive
                ? 'bg-violet-100 text-violet-700 shadow-sm dark:bg-violet-900/40 dark:text-violet-300'
                : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
            }`}
            aria-pressed={isActive}
            aria-label={`${brand.name} beads`}
          >
            <span className="text-lg font-bold font-heading">
              {brandLogos[brand.id]}
            </span>
            <span>{brand.name}</span>
            {isActive && (
              <span className="absolute -bottom-1 left-1/2 h-1 w-8 -translate-x-1/2 rounded-full bg-violet-500 dark:bg-violet-400" />
            )}
          </button>
        )
      })}
    </div>
  )
}
