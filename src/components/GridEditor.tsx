import { useRef, useCallback, useState } from 'react'
import { Grid3x3 } from 'lucide-react'
import { BEAD_BRANDS } from '../data/beads'

interface GridEditorProps {
  rows: number
  cols: number
  cells: (string | null)[][]
  tool: 'pencil' | 'eraser' | 'fill'
  brandId: string
  onStartPaint: (row: number, col: number) => void
  onContinuePaint: (row: number, col: number) => void
  onEndPaint: () => void
  onFloodFill: (row: number, col: number) => void
  onResize: (rows: number, cols: number) => void
}

const CELL_SIZE = 24
const GAP = 1

export default function GridEditor({
  rows,
  cols,
  cells,
  tool,
  brandId,
  onStartPaint,
  onContinuePaint,
  onEndPaint,
  onFloodFill,
  onResize,
}: GridEditorProps) {
  const gridRef = useRef<HTMLDivElement>(null)
  const [showResize, setShowResize] = useState(false)
  const [resizeRows, setResizeRows] = useState(rows)
  const [resizeCols, setResizeCols] = useState(cols)

  const handleMouseDown = useCallback(
    (row: number, col: number) => {
      if (tool === 'fill') {
        onFloodFill(row, col)
      } else {
        onStartPaint(row, col)
      }
    },
    [tool, onStartPaint, onFloodFill],
  )

  const handleMouseEnter = useCallback(
    (row: number, col: number) => {
      onContinuePaint(row, col)
    },
    [onContinuePaint],
  )

  const brandColors = BEAD_BRANDS.find((b) => b.id === brandId)?.colors ?? []

  const brandColorMap = new Map<string, string>()
  for (const c of brandColors) {
    brandColorMap.set(c.hex.toUpperCase(), c.name)
  }

  const usedColors = new Set<string>()
  for (const row of cells) {
    for (const cell of row) {
      if (cell) usedColors.add(cell.toUpperCase())
    }
  }

  const usedColorsList = Array.from(usedColors)
    .map((hex) => ({
      hex,
      name: brandColorMap.get(hex) ?? 'Unknown',
    }))
    .sort((a, b) => a.name.localeCompare(b.name))

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 rounded-xl bg-gray-100 px-3 py-1.5 text-sm text-gray-600 dark:bg-gray-800 dark:text-gray-400">
          <Grid3x3 size={16} />
          <span>
            {cols} &times; {rows}
          </span>
        </div>
        <button
          onClick={() => {
            setResizeRows(rows)
            setResizeCols(cols)
            setShowResize(!showResize)
          }}
          className="btn-ghost text-xs"
          aria-label="Resize grid"
        >
          Resize
        </button>
      </div>

      {showResize && (
        <div className="flex animate-fade-in items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center gap-2">
            <label className="label" htmlFor="resize-cols">
              Width
            </label>
            <input
              id="resize-cols"
              type="number"
              min={5}
              max={100}
              value={resizeCols}
              onChange={(e) => setResizeCols(Number(e.target.value))}
              className="input w-20"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="label" htmlFor="resize-rows">
              Height
            </label>
            <input
              id="resize-rows"
              type="number"
              min={5}
              max={100}
              value={resizeRows}
              onChange={(e) => setResizeRows(Number(e.target.value))}
              className="input w-20"
            />
          </div>
          <button
            onClick={() => {
              onResize(resizeRows, resizeCols)
              setShowResize(false)
            }}
            className="btn-primary"
          >
            Apply
          </button>
        </div>
      )}

      <div
        ref={gridRef}
        className="select-none overflow-auto rounded-2xl border-2 border-gray-200 bg-white p-3 shadow-md dark:border-gray-700 dark:bg-gray-900"
        onMouseLeave={onEndPaint}
        onMouseUp={onEndPaint}
        role="grid"
        aria-label="Bead editor grid"
      >
        <div
          className="grid"
          style={{
            gridTemplateColumns: `repeat(${cols}, ${CELL_SIZE}px)`,
            gap: `${GAP}px`,
          }}
        >
          {Array.from({ length: rows }, (_, r) =>
            Array.from({ length: cols }, (_, c) => (
              <div
                key={`${r}-${c}`}
                className="grid-cell cursor-pointer rounded-sm"
                style={{
                  width: CELL_SIZE,
                  height: CELL_SIZE,
                  backgroundColor: cells[r]?.[c] ?? 'transparent',
                  border:
                    cells[r]?.[c]
                      ? '1px solid rgba(0,0,0,0.15)'
                      : '1px solid rgba(0,0,0,0.06)',
                  borderRadius: '3px',
                }}
                onMouseDown={() => handleMouseDown(r, c)}
                onMouseEnter={() => handleMouseEnter(r, c)}
                onContextMenu={(e) => {
                  e.preventDefault()
                }}
                role="gridcell"
                aria-label={`Row ${r + 1}, Column ${c + 1}${
                  cells[r]?.[c]
                    ? `, color ${cells[r][c]}`
                    : ', empty'
                }`}
              />
            )),
          )}
        </div>
      </div>

      {usedColorsList.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-gray-50 px-3 py-2 dark:bg-gray-800/50">
          <span className="mr-1 text-xs font-medium text-gray-500 dark:text-gray-400">
            Used:
          </span>
          {usedColorsList.map(({ hex, name }) => (
            <span
              key={hex}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs text-gray-600 dark:text-gray-400"
            >
              <span
                className="inline-block h-3 w-3 rounded-sm ring-1 ring-inset ring-black/10"
                style={{ backgroundColor: hex }}
              />
              {name}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
