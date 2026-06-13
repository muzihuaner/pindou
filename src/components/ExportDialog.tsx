import { useState, useCallback } from 'react'
import { FileImage, FileText, X } from 'lucide-react'
import { BEAD_BRANDS } from '../data/beads'

interface ExportDialogProps {
  isOpen: boolean
  onClose: () => void
  cells: (string | null)[][]
  rows: number
  cols: number
  brandId: string
  selectedColor: string
}

const BEAD_RADIUS = 0.4

export default function ExportDialog({
  isOpen,
  onClose,
  cells,
  rows,
  cols,
  brandId,
}: ExportDialogProps) {
  const [cellSize, setCellSize] = useState(20)
  const [showPegBoard, setShowPegBoard] = useState(true)
  const [exporting, setExporting] = useState(false)

  const brand = BEAD_BRANDS.find((b) => b.id === brandId)

  const drawBead = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      size: number,
      color: string | null,
    ) => {
      if (!color) {
        if (showPegBoard) {
          ctx.fillStyle = '#e5e7eb'
          ctx.beginPath()
          ctx.arc(x + size / 2, y + size / 2, size * BEAD_RADIUS, 0, Math.PI * 2)
          ctx.fill()
          ctx.strokeStyle = '#d1d5db'
          ctx.lineWidth = 0.5
          ctx.stroke()
        }
        return
      }

      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(x + size / 2, y + size / 2, size * BEAD_RADIUS, 0, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = 'rgba(0,0,0,0.15)'
      ctx.lineWidth = 0.5
      ctx.stroke()

      const highlight = ctx.createRadialGradient(
        x + size * 0.3,
        y + size * 0.3,
        0,
        x + size * 0.3,
        y + size * 0.3,
        size * 0.5,
      )
      highlight.addColorStop(0, 'rgba(255,255,255,0.3)')
      highlight.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = highlight
      ctx.beginPath()
      ctx.arc(x + size / 2, y + size / 2, size * BEAD_RADIUS, 0, Math.PI * 2)
      ctx.fill()
    },
    [showPegBoard],
  )

  const exportPNG = useCallback(() => {
    setExporting(true)
    const padding = 20
    const w = cols * cellSize + padding * 2
    const h = rows * cellSize + padding * 2

    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')!

    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, w, h)

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        drawBead(
          ctx,
          padding + c * cellSize,
          padding + r * cellSize,
          cellSize,
          cells[r]?.[c] ?? null,
        )
      }
    }

    const link = document.createElement('a')
    link.download = `bead-pattern-${cols}x${rows}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
    setExporting(false)
  }, [cells, rows, cols, cellSize, drawBead])

  const exportPDF = useCallback(async () => {
    setExporting(true)
    const { jsPDF } = await import('jspdf')

    const padding = 10
    const pdfCellSize = 6
    const w = cols * pdfCellSize + padding * 2
    const h = rows * pdfCellSize + padding * 2

    const pdf = new jsPDF({
      orientation: w > h ? 'l' : 'p',
      unit: 'mm',
      format: [Math.max(w, 50), Math.max(h, 50)],
    })

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const color = cells[r]?.[c]
        if (!color) {
          if (showPegBoard) {
            pdf.setFillColor(229, 229, 229)
            pdf.setDrawColor(209, 209, 209)
            pdf.circle(
              padding + c * pdfCellSize + pdfCellSize / 2,
              padding + r * pdfCellSize + pdfCellSize / 2,
              pdfCellSize * BEAD_RADIUS,
              'FD',
            )
          }
          continue
        }

        const cr = parseInt(color.slice(1, 3), 16)
        const cg = parseInt(color.slice(3, 5), 16)
        const cb = parseInt(color.slice(5, 7), 16)

        pdf.setFillColor(cr, cg, cb)
        pdf.setDrawColor(
          Math.max(0, cr - 40),
          Math.max(0, cg - 40),
          Math.max(0, cb - 40),
        )
        pdf.circle(
          padding + c * pdfCellSize + pdfCellSize / 2,
          padding + r * pdfCellSize + pdfCellSize / 2,
          pdfCellSize * BEAD_RADIUS,
          'FD',
        )
      }
    }

    let legendY = h + 10
    if (brand) {
      const usedColors = new Map<string, string>()
      for (const row of cells) {
        for (const cell of row) {
          if (cell && !usedColors.has(cell)) {
            const found = brand.colors.find(
              (bc) => bc.hex.toUpperCase() === cell.toUpperCase(),
            )
            usedColors.set(cell, found?.name ?? cell)
          }
        }
      }

      if (usedColors.size > 0) {
        pdf.setFontSize(8)
        pdf.text('Color Legend', padding, legendY)
        legendY += 4

        const entries = Array.from(usedColors.entries())
        for (let i = 0; i < entries.length; i++) {
          const [hex, name] = entries[i]
          const col = i % 4
          const row2 = Math.floor(i / 4)
          const lx = padding + col * 45
          const ly = legendY + row2 * 5

          const cr = parseInt(hex.slice(1, 3), 16)
          const cg = parseInt(hex.slice(3, 5), 16)
          const cb = parseInt(hex.slice(5, 7), 16)
          pdf.setFillColor(cr, cg, cb)
          pdf.circle(lx + 2, ly + 1.5, 1.5, 'F')
          pdf.setFontSize(6)
          pdf.text(name, lx + 5, ly + 2)
        }
      }
    }

    pdf.save(`bead-pattern-${cols}x${rows}.pdf`)
    setExporting(false)
  }, [cells, rows, cols, brand, showPegBoard])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="mx-4 w-full max-w-sm animate-scale-in rounded-2xl border border-gray-200 bg-white p-6 shadow-xl dark:border-gray-700 dark:bg-gray-800">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-heading text-lg font-semibold text-gray-900 dark:text-gray-100">
            Export Pattern
          </h2>
          <button
            onClick={onClose}
            className="btn-ghost rounded-full p-1.5"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <label className="label" htmlFor="cell-size">
              Bead size
            </label>
            <input
              id="cell-size"
              type="range"
              min={8}
              max={40}
              value={cellSize}
              onChange={(e) => setCellSize(Number(e.target.value))}
              className="flex-1 accent-violet-500"
            />
            <span className="min-w-[3ch] text-sm font-medium text-gray-700 dark:text-gray-300">
              {cellSize}px
            </span>
          </div>

          <label className="flex items-center gap-2.5">
            <input
              type="checkbox"
              checked={showPegBoard}
              onChange={(e) => setShowPegBoard(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">
              Show pegboard background
            </span>
          </label>

          <div className="flex gap-2">
            <button
              onClick={exportPNG}
              disabled={exporting}
              className="btn-primary flex-1"
            >
              <FileImage size={16} />
              PNG
            </button>
            <button
              onClick={exportPDF}
              disabled={exporting}
              className="btn-secondary flex-1"
            >
              <FileText size={16} />
              PDF
            </button>
          </div>

          <p className="text-center text-xs text-gray-400 dark:text-gray-500">
            {cols} &times; {rows} &middot; {brand?.name ?? 'Unknown'} beads
          </p>
        </div>
      </div>
    </div>
  )
}
