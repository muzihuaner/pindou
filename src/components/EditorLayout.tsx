import GridEditor from './GridEditor'
import ColorPalette from './ColorPalette'
import Toolbar from './Toolbar'
import BeadTypeSelector from './BeadTypeSelector'
import ImageConverter from './ImageConverter'
import ExportDialog from './ExportDialog'
import type { Tool } from '../hooks/useGrid'

interface EditorLayoutProps {
  rows: number
  cols: number
  cells: (string | null)[][]
  selectedColor: string
  tool: Tool
  brandId: string
  brand: { name: string; colors: { hex: string; name: string }[] } | undefined
  showImageImport: boolean
  showExport: boolean
  canUndo: boolean
  canRedo: boolean
  onStartPaint: (row: number, col: number) => void
  onContinuePaint: (row: number, col: number) => void
  onEndPaint: () => void
  onFloodFill: (row: number, col: number) => void
  onReplaceColor: (row: number, col: number) => void
  onPickColor: (row: number, col: number) => void
  onResize: (rows: number, cols: number) => void
  onToolChange: (tool: Tool) => void
  onColorSelect: (color: string) => void
  onBrandChange: (id: string) => void
  onUndo: () => void
  onRedo: () => void
  onClear: () => void
  onExport: () => void
  onImportImage: () => void
  onImageImportClose: () => void
  onImageImport: (data: (string | null)[][]) => void
  onExportClose: () => void
}

export default function EditorLayout({
  rows,
  cols,
  cells,
  selectedColor,
  tool,
  brandId,
  brand,
  showImageImport,
  showExport,
  canUndo,
  canRedo,
  onStartPaint,
  onContinuePaint,
  onEndPaint,
  onFloodFill,
  onReplaceColor,
  onPickColor,
  onResize,
  onToolChange,
  onColorSelect,
  onBrandChange,
  onUndo,
  onRedo,
  onClear,
  onExport,
  onImportImage,
  onImageImportClose,
  onImageImport,
  onExportClose,
}: EditorLayoutProps) {
  const usedColors = new Set<string>()
  for (const row of cells) {
    for (const cell of row) {
      if (cell) usedColors.add(cell.toUpperCase())
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <header className="sticky top-0 z-30 border-b border-gray-200/80 bg-white/80 backdrop-blur-lg dark:border-gray-700/80 dark:bg-gray-900/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600 text-sm font-bold text-white font-heading">
              PD
            </div>
            <h1 className="font-heading text-lg font-semibold text-gray-900 dark:text-gray-100">
              拼豆编辑器
            </h1>
            <span className="hidden rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400 sm:inline-block">
              {brand?.name ?? 'Perler'} 豆
            </span>
          </div>

          <div className="flex items-center gap-2">
            <BeadTypeSelector brandId={brandId} onBrandChange={onBrandChange} />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-4 lg:flex-row">
        <aside className="order-2 flex-shrink-0 lg:order-1 lg:w-64">
          <div className="panel space-y-4">
            <h2 className="font-heading text-sm font-semibold text-gray-900 dark:text-gray-100">
              颜色面板
            </h2>
            <ColorPalette
              brandId={brandId}
              selectedColor={selectedColor}
              onSelectColor={onColorSelect}
              usedColors={usedColors}
            />
          </div>
        </aside>

        <section className="order-1 flex min-w-0 flex-1 flex-col items-center gap-4 lg:order-2">
          <div className="w-full">
            <Toolbar
              tool={tool}
              onToolChange={onToolChange}
              onUndo={onUndo}
              onRedo={onRedo}
              onClear={onClear}
              onExport={onExport}
              onImportImage={onImportImage}
              canUndo={canUndo}
              canRedo={canRedo}
            />
          </div>

          <GridEditor
            rows={rows}
            cols={cols}
            cells={cells}
            tool={tool}
            brandId={brandId}
            onStartPaint={onStartPaint}
            onContinuePaint={onContinuePaint}
            onEndPaint={onEndPaint}
            onFloodFill={onFloodFill}
            onReplaceColor={onReplaceColor}
            onPickColor={onPickColor}
            onResize={onResize}
          />

          {rows === 29 && cols === 29 && (
            <p className="text-xs text-gray-400 dark:text-gray-500">
              标准钉板尺寸: 29 &times; 29
            </p>
          )}
        </section>
      </main>

      <ImageConverter
        isOpen={showImageImport}
        onClose={onImageImportClose}
        brandId={brandId}
        onImport={onImageImport}
      />

      <ExportDialog
        isOpen={showExport}
        onClose={onExportClose}
        cells={cells}
        rows={rows}
        cols={cols}
        brandId={brandId}
        selectedColor={selectedColor}
      />
    </div>
  )
}
