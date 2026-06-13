import { useState, useCallback, useRef } from 'react'
import { getBrandById } from '../data/beads'

export type Tool = 'pencil' | 'eraser' | 'fill' | 'replace' | 'eyedropper' | 'pan'

function createEmptyGrid(rows: number, cols: number): (string | null)[][] {
  return Array.from({ length: rows }, () => Array(cols).fill(null))
}

export function useGrid(initialRows = 29, initialCols = 29) {
  const [rows, setRows] = useState(initialRows)
  const [cols, setCols] = useState(initialCols)
  const [cells, setCells] = useState<(string | null)[][]>(() =>
    createEmptyGrid(initialRows, initialCols),
  )
  const [tool, setTool] = useState<Tool>('pencil')
  const [selectedColor, setSelectedColor] = useState('#FFD700')
  const [brandId, setBrandId] = useState('perler')
  const [history, setHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)

  const isDrawing = useRef(false)
  const cellsRef = useRef(cells)
  const lastPaintedCell = useRef<{ row: number; col: number } | null>(null)

  cellsRef.current = cells

  const saveSnapshot = useCallback(() => {
    const snapshot = JSON.stringify(cellsRef.current)
    setHistory((prev) => {
      const trimmed = prev.slice(0, historyIndex + 1)
      return [...trimmed, snapshot].slice(-50)
    })
    setHistoryIndex((prev) => Math.min(prev + 1, 49))
  }, [historyIndex])

  const paint = useCallback(
    (row: number, col: number) => {
      if (row < 0 || row >= rows || col < 0 || col >= cols) return
      if (
        lastPaintedCell.current &&
        lastPaintedCell.current.row === row &&
        lastPaintedCell.current.col === col
      ) {
        return
      }

      const grid = cellsRef.current
      const current = grid[row][col]
      if (tool === 'eraser') {
        if (current === null) return
        const next = grid.map((r) => [...r])
        next[row][col] = null
        cellsRef.current = next
        setCells(next)
      } else {
        if (current === selectedColor) return
        const next = grid.map((r) => [...r])
        next[row][col] = selectedColor
        cellsRef.current = next
        setCells(next)
      }
      lastPaintedCell.current = { row, col }
    },
    [rows, cols, tool, selectedColor],
  )

  const startPaint = useCallback(
    (row: number, col: number) => {
      isDrawing.current = true
      lastPaintedCell.current = null
      saveSnapshot()
      paint(row, col)
    },
    [saveSnapshot, paint],
  )

  const continuePaint = useCallback(
    (row: number, col: number) => {
      if (!isDrawing.current) return
      paint(row, col)
    },
    [paint],
  )

  const endPaint = useCallback(() => {
    isDrawing.current = false
    lastPaintedCell.current = null
  }, [])

  const floodFill = useCallback(
    (row: number, col: number) => {
      if (row < 0 || row >= rows || col < 0 || col >= cols) return

      const grid = cellsRef.current
      const targetColor = grid[row][col]
      if (targetColor === selectedColor) return

      saveSnapshot()

      const newCells = grid.map((r) => [...r])
      const queue: [number, number][] = [[row, col]]

      while (queue.length > 0) {
        const [r, c] = queue.shift()!
        if (r < 0 || r >= rows || c < 0 || c >= cols) continue
        if (newCells[r][c] !== targetColor) continue
        newCells[r][c] = selectedColor
        queue.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1])
      }

      cellsRef.current = newCells
      setCells(newCells)
    },
    [rows, cols, selectedColor, saveSnapshot],
  )

  const replaceColor = useCallback(
    (row: number, col: number) => {
      const targetHex = cellsRef.current[row]?.[col]
      if (!targetHex || targetHex === selectedColor) return

      saveSnapshot()

      const newCells = cellsRef.current.map((r) =>
        r.map((c) => (c === targetHex ? selectedColor : c)),
      )
      cellsRef.current = newCells
      setCells(newCells)
    },
    [selectedColor, saveSnapshot],
  )

  const pickColor = useCallback(
    (row: number, col: number) => {
      const hex = cellsRef.current[row]?.[col]
      if (hex) {
        setSelectedColor(hex)
      }
    },
    [],
  )

  const undo = useCallback(() => {
    if (historyIndex < 0) return
    const prev = JSON.parse(history[historyIndex]) as (string | null)[][]
    cellsRef.current = prev
    setCells(prev)
    setHistoryIndex((prev) => prev - 1)
  }, [history, historyIndex])

  const redo = useCallback(() => {
    if (historyIndex + 1 >= history.length) return
    const next = JSON.parse(history[historyIndex + 1]) as (string | null)[][]
    cellsRef.current = next
    setCells(next)
    setHistoryIndex((prev) => prev + 1)
  }, [history, historyIndex])

  const clearGrid = useCallback(() => {
    saveSnapshot()
    const empty = createEmptyGrid(rows, cols)
    cellsRef.current = empty
    setCells(empty)
  }, [rows, cols, saveSnapshot])

  const resizeGrid = useCallback(
    (newRows: number, newCols: number) => {
      saveSnapshot()
      const newCells = createEmptyGrid(newRows, newCols)
      const cur = cellsRef.current
      for (let r = 0; r < Math.min(rows, newRows); r++) {
        for (let c = 0; c < Math.min(cols, newCols); c++) {
          newCells[r][c] = cur[r][c]
        }
      }
      setRows(newRows)
      setCols(newCols)
      cellsRef.current = newCells
      setCells(newCells)
    },
    [rows, cols, saveSnapshot],
  )

  const importFromImageData = useCallback(
    (data: (string | null)[][]) => {
      const h = data.length
      const w = data[0].length
      setRows(h)
      setCols(w)
      cellsRef.current = data
      setCells(data)
      setHistory([JSON.stringify(data)])
      setHistoryIndex(0)
    },
    [],
  )

  const brand = getBrandById(brandId)

  return {
    cells,
    rows,
    cols,
    tool,
    selectedColor,
    brandId,
    brand,
    historyIndex,
    historyLength: history.length,
    setTool,
    setSelectedColor,
    setBrandId,
    paint,
    startPaint,
    continuePaint,
    endPaint,
    floodFill,
    replaceColor,
    pickColor,
    undo,
    redo,
    clearGrid,
    resizeGrid,
    importFromImageData,
  }
}
