import { useRef, useCallback, useState, useMemo, useEffect } from 'react'
import { Grid3x3, Plus, Minus, ZoomIn, Move } from 'lucide-react'
import { BEAD_BRANDS } from '../data/beads'
import type { Tool } from '../hooks/useGrid'

interface GridEditorProps {
  rows: number
  cols: number
  cells: (string | null)[][]
  tool: Tool
  brandId: string
  onStartPaint: (row: number, col: number) => void
  onContinuePaint: (row: number, col: number) => void
  onEndPaint: () => void
  onFloodFill: (row: number, col: number) => void
  onReplaceColor: (row: number, col: number) => void
  onPickColor: (row: number, col: number) => void
  onResize: (rows: number, cols: number) => void
}

const CELL_SIZE = 24
const GAP = 1
const BEAD_RADIUS_RATIO = 0.42

const PRESETS = [
  { label: '小 (28×28)', rows: 28, cols: 28 },
  { label: '标准 (29×29)', rows: 29, cols: 29 },
  { label: '大 (49×49)', rows: 49, cols: 49 },
]

function parseHex(hex: string) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]
}

function drawCell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string | null,
) {
  const cx = x + size / 2
  const cy = y + size / 2

  if (!color) {
    ctx.fillStyle = '#f3f4f6'
    ctx.fillRect(x, y, size, size)
    ctx.fillStyle = '#e5e7eb'
    ctx.beginPath()
    ctx.arc(cx, cy, size * BEAD_RADIUS_RATIO, 0, Math.PI * 2)
    ctx.fill()
    return
  }

  const [r, g, b] = parseHex(color)
  const radius = size * BEAD_RADIUS_RATIO

  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(cx, cy, radius, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = `rgba(${Math.max(0, r - 40)}, ${Math.max(0, g - 40)}, ${Math.max(0, b - 40)}, 0.25)`
  ctx.lineWidth = 0.5
  ctx.stroke()

  const grad = ctx.createRadialGradient(
    cx - size * 0.15, cy - size * 0.15, 0,
    cx - size * 0.05, cy - size * 0.05, radius * 1.1,
  )
  grad.addColorStop(0, `rgba(${Math.min(255, r + 80)}, ${Math.min(255, g + 80)}, ${Math.min(255, b + 80)}, 0.35)`)
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(cx, cy, radius, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = `rgba(${Math.min(255, r + 40)}, ${Math.min(255, g + 40)}, ${Math.min(255, b + 40)}, 0.12)`
  ctx.beginPath()
  ctx.arc(cx - size * 0.08, cy - size * 0.08, radius * 0.4, 0, Math.PI * 2)
  ctx.fill()
}

const MIN_SCALE = 0.2
const MAX_SCALE = 5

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
  onReplaceColor,
  onPickColor,
  onResize,
}: GridEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [showResize, setShowResize] = useState(false)
  const [resizeRows, setResizeRows] = useState(rows)
  const [resizeCols, setResizeCols] = useState(cols)

  const [scale, setScale] = useState(1)
  const panRef = useRef({ x: 0, y: 0 })
  const [pan, setPan] = useState({ x: 0, y: 0 })

  const isPanning = useRef(false)
  const panStart = useRef({ x: 0, y: 0 })
  const isDrawing = useRef(false)
  const lastPaintedCell = useRef<{ row: number; col: number } | null>(null)
  const dirtyRef = useRef(true)

  const [hoverCell, setHoverCell] = useState<{ row: number; col: number; x: number; y: number } | null>(null)
  const [hoverColorInfo, setHoverColorInfo] = useState<{ name: string; hex: string; code?: string } | null>(null)
  const hoverCellRef = useRef<{ row: number; col: number } | null>(null)

  const brandColors = useMemo(
    () => BEAD_BRANDS.find((b) => b.id === brandId)?.colors ?? [],
    [brandId],
  )

  const brandColorMap = useMemo(() => {
    const map = new Map<string, { name: string; code?: string }>()
    for (const c of brandColors) {
      map.set(c.hex.toUpperCase(), { name: c.name, code: c.code })
    }
    return map
  }, [brandColors])

  const usedColors = useMemo(() => {
    const set = new Set<string>()
    for (const row of cells) {
      for (const cell of row) {
        if (cell) set.add(cell.toUpperCase())
      }
    }
    return set
  }, [cells])

  const usedColorsList = useMemo(
    () =>
      Array.from(usedColors)
        .map((hex) => {
          const info = brandColorMap.get(hex)
          return { hex, name: info?.name ?? 'Unknown', code: info?.code }
        })
        .sort((a, b) => a.name.localeCompare(b.name)),
    [usedColors, brandColorMap],
  )

  const screenToGrid = useCallback(
    (sx: number, sy: number) => {
      const step = (CELL_SIZE + GAP) * scale
      const col = Math.floor((sx - pan.x) / step)
      const row = Math.floor((sy - pan.y) / step)
      return { row, col }
    },
    [scale, pan],
  )

  const cellsRef = useRef(cells)
  cellsRef.current = cells

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const cur = cellsRef.current

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    const size = CELL_SIZE * scale
    const gap = GAP * scale

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * (size + gap) + pan.x
        const y = r * (size + gap) + pan.y

        if (x + size < -50 || x > canvas.width + 50 || y + size < -50 || y > canvas.height + 50) {
          continue
        }

        drawCell(ctx, x, y, size, cur[r]?.[c] ?? null)
      }
    }

    dirtyRef.current = false
  }, [scale, pan, rows, cols])

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    const w = container.clientWidth
    const h = container.clientHeight
    const dpr = window.devicePixelRatio || 1
    canvas.width = w * dpr
    canvas.height = h * dpr
    canvas.style.width = w + 'px'
    canvas.style.height = h + 'px'
    const ctx = canvas.getContext('2d')
    if (ctx) ctx.scale(dpr, dpr)

    dirtyRef.current = true
  }, [rows, cols])

  useEffect(() => {
    dirtyRef.current = true
  }, [cells, scale, pan])

  useEffect(() => {
    if (!dirtyRef.current) return
    const raf = requestAnimationFrame(renderCanvas)
    return () => cancelAnimationFrame(raf)
  })

  const getCellFromEvent = useCallback(
    (clientX: number, clientY: number) => {
      const container = containerRef.current
      if (!container) return null
      const rect = container.getBoundingClientRect()
      const sx = clientX - rect.left
      const sy = clientY - rect.top
      const { row, col } = screenToGrid(sx, sy)
      if (row < 0 || row >= rows || col < 0 || col >= cols) return null
      return { row, col }
    },
    [screenToGrid, rows, cols],
  )

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button === 1 || tool === 'pan') {
        isPanning.current = true
        panStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y }
        return
      }

      const cell = getCellFromEvent(e.clientX, e.clientY)
      if (!cell) return

      const { row, col } = cell
      if (tool === 'fill') {
        onFloodFill(row, col)
      } else if (tool === 'replace') {
        onReplaceColor(row, col)
      } else if (tool === 'eyedropper') {
        onPickColor(row, col)
      } else {
        isDrawing.current = true
        lastPaintedCell.current = null
        onStartPaint(row, col)
      }
    },
    [tool, pan, onStartPaint, onFloodFill, onReplaceColor, onPickColor, getCellFromEvent],
  )

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (isPanning.current) {
        const nx = e.clientX - panStart.current.x
        const ny = e.clientY - panStart.current.y
        panRef.current = { x: nx, y: ny }
        setPan({ x: nx, y: ny })
        return
      }

      const cell = getCellFromEvent(e.clientX, e.clientY)

      if (isDrawing.current && cell) {
        const { row, col } = cell
        if (
          !lastPaintedCell.current ||
          lastPaintedCell.current.row !== row ||
          lastPaintedCell.current.col !== col
        ) {
          lastPaintedCell.current = { row, col }
          onContinuePaint(row, col)
        }
      }

      if (cell) {
        const { row, col } = cell
        if (
          !hoverCellRef.current ||
          hoverCellRef.current.row !== row ||
          hoverCellRef.current.col !== col
        ) {
          hoverCellRef.current = { row, col }
          const hex = cellsRef.current[row]?.[col]
          const info = hex ? brandColorMap.get(hex.toUpperCase()) : null
          setHoverColorInfo(info && hex ? { name: info.name, hex, code: info.code } : null)
          setHoverCell({ row, col, x: e.clientX, y: e.clientY })
        }
      } else {
        hoverCellRef.current = null
        setHoverCell(null)
        setHoverColorInfo(null)
      }
    },
    [onContinuePaint, getCellFromEvent, brandColorMap],
  )

  const handleMouseUp = useCallback(() => {
    isPanning.current = false
    if (isDrawing.current) {
      isDrawing.current = false
      lastPaintedCell.current = null
      onEndPaint()
    }
  }, [onEndPaint])

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault()

      const container = containerRef.current
      if (!container) return
      const rect = container.getBoundingClientRect()
      const mx = e.clientX - rect.left
      const my = e.clientY - rect.top

      setScale((prev) => {
        const factor = e.deltaY > 0 ? 0.9 : 1.1
        const newScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, prev * factor))

        panRef.current = {
          x: mx - (mx - panRef.current.x) * (newScale / prev),
          y: my - (my - panRef.current.y) * (newScale / prev),
        }
        setPan({ ...panRef.current })

        return newScale
      })
    },
    [],
  )

  const zoomTo = useCallback((s: number) => {
    setScale(Math.max(MIN_SCALE, Math.min(MAX_SCALE, s)))
  }, [])

  const resetView = useCallback(() => {
    setScale(1)
    panRef.current = { x: 0, y: 0 }
    setPan({ x: 0, y: 0 })
  }, [])

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <div className="flex items-center gap-2 rounded-xl bg-gray-100 px-3 py-1.5 text-sm text-gray-600 dark:bg-gray-800 dark:text-gray-400">
          <Grid3x3 size={16} />
          <span>
            {cols} &times; {rows}
          </span>
        </div>

        <div className="flex gap-1">
          {PRESETS.map((p) => {
            const active = p.rows === rows && p.cols === cols
            return (
              <button
                key={p.label}
                onClick={() => onResize(p.rows, p.cols)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                  active
                    ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300'
                    : 'text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
                }`}
              >
                {p.label}
              </button>
            )
          })}
        </div>

        <button
          onClick={() => {
            setResizeRows(rows)
            setResizeCols(cols)
            setShowResize(!showResize)
          }}
          className="btn-ghost text-xs"
          aria-label="自定义尺寸"
        >
          自定义
        </button>
      </div>

      {showResize && (
        <div className="flex animate-fade-in items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center gap-2">
            <label className="label" htmlFor="resize-cols">
              宽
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
              高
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
            应用
          </button>
        </div>
      )}

      <div className="flex items-center gap-1">
        <button onClick={() => zoomTo(scale - 0.25)} className="btn-ghost" aria-label="缩小">
          <Minus size={16} />
        </button>
        <button
          onClick={resetView}
          className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
          aria-label="重置视图"
        >
          <ZoomIn size={14} />
          {Math.round(scale * 100)}%
        </button>
        <button onClick={() => zoomTo(scale + 0.25)} className="btn-ghost" aria-label="放大">
          <Plus size={16} />
        </button>
        <span className="ml-1 flex items-center gap-1 rounded-md bg-gray-50 px-2 py-0.5 text-xs text-gray-400 dark:bg-gray-800/50 dark:text-gray-500">
          <Move size={12} />
          滚轮缩放 · 平移拖拽
        </span>
      </div>

      <div
        ref={containerRef}
        className="relative select-none overflow-hidden rounded-2xl border-2 border-gray-200 bg-white shadow-md dark:border-gray-700 dark:bg-gray-900"
        style={{ width: 'min(90vw, 700px)', height: 'min(70vh, 560px)' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        role="grid"
        aria-label="拼豆编辑网格"
      >
        <canvas
          ref={canvasRef}
          className="absolute left-0 top-0"
          style={{ cursor: tool === 'pan' ? (isPanning.current ? 'grabbing' : 'grab') : tool === 'eraser' ? 'cell' : 'crosshair' }}
        />

        {hoverCell && hoverColorInfo && containerRef.current && (
          <div
            className="pointer-events-none absolute z-10 animate-fade-in rounded-lg border border-gray-200 bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur-sm dark:border-gray-600 dark:bg-gray-800/95"
            style={{
              left: Math.min(
                hoverCell.x - containerRef.current.getBoundingClientRect().left + 12,
                containerRef.current.clientWidth - 180,
              ),
              top: Math.max(
                hoverCell.y - containerRef.current.getBoundingClientRect().top - 60,
                4,
              ),
            }}
          >
            <div className="flex items-center gap-2">
              <span
                className="inline-block h-4 w-4 rounded-md ring-1 ring-inset ring-black/10"
                style={{ backgroundColor: hoverColorInfo.hex }}
              />
              <span className="font-medium text-gray-800 dark:text-gray-200">
                {hoverColorInfo.name}
              </span>
            </div>
            <div className="mt-0.5 flex gap-3 text-gray-500 dark:text-gray-400">
              <span>R{hoverCell.row + 1} C{hoverCell.col + 1}</span>
              <span>{hoverColorInfo.hex}</span>
              {hoverColorInfo.code && <span>#{hoverColorInfo.code}</span>}
            </div>
          </div>
        )}
      </div>

      {usedColorsList.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-gray-50 px-3 py-2 dark:bg-gray-800/50">
          <span className="mr-1 text-xs font-medium text-gray-500 dark:text-gray-400">
            已用颜色:
          </span>
          {usedColorsList.map(({ hex, name, code }) => (
            <span
              key={hex}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs text-gray-600 dark:text-gray-400"
            >
              <span
                className="inline-block h-3 w-3 rounded-sm ring-1 ring-inset ring-black/10"
                style={{ backgroundColor: hex }}
              />
              {name}
              {code && <span className="text-gray-400 dark:text-gray-500">({code})</span>}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
