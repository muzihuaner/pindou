import { useState, useCallback, useRef } from 'react'
import { getBrandById } from '../data/beads'

export type Tool = 'pencil' | 'eraser' | 'fill'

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

  const saveToHistory = useCallback(
    (newCells: (string | null)[][]) => {
      const snapshot = JSON.stringify(newCells)
      setHistory((prev) => {
        const trimmed = prev.slice(0, historyIndex + 1)
        return [...trimmed, snapshot].slice(-50)
      })
      setHistoryIndex((prev) => Math.min(prev + 1, 49))
    },
    [historyIndex],
  )

  const paint = useCallback(
    (row: number, col: number) => {
      if (row < 0 || row >= rows || col < 0 || col >= cols) return

      const current = cells[row][col]
      if (tool === 'eraser') {
        if (current === null) return
        setCells((prev) => {
          const next = prev.map((r) => [...r])
          next[row][col] = null
          return next
        })
      } else {
        if (current === selectedColor) return
        setCells((prev) => {
          const next = prev.map((r) => [...r])
          next[row][col] = selectedColor
          return next
        })
      }
    },
    [rows, cols, cells, tool, selectedColor],
  )

  const startPaint = useCallback(
    (row: number, col: number) => {
      isDrawing.current = true
      const snapshot = JSON.stringify(cells)
      paint(row, col)
      setHistory((prev) => {
        const trimmed = prev.slice(0, historyIndex + 1)
        return [...trimmed, snapshot].slice(-50)
      })
      setHistoryIndex((prev) => Math.min(prev + 1, 49))
    },
    [cells, historyIndex, paint],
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
  }, [])

  const floodFill = useCallback(
    (row: number, col: number) => {
      if (row < 0 || row >= rows || col < 0 || col >= cols) return

      const targetColor = cells[row][col]
      if (targetColor === selectedColor) return

      const snapshot = JSON.stringify(cells)

      const newCells = cells.map((r) => [...r])
      const queue: [number, number][] = [[row, col]]

      while (queue.length > 0) {
        const [r, c] = queue.shift()!
        if (r < 0 || r >= rows || c < 0 || c >= cols) continue
        if (newCells[r][c] !== targetColor) continue
        newCells[r][c] = selectedColor
        queue.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1])
      }

      setCells(newCells)
      setHistory((prev) => {
        const trimmed = prev.slice(0, historyIndex + 1)
        return [...trimmed, snapshot].slice(-50)
      })
      setHistoryIndex((prev) => Math.min(prev + 1, 49))
    },
    [cells, rows, cols, selectedColor, historyIndex],
  )

  const undo = useCallback(() => {
    if (historyIndex < 0) return
    const prev = JSON.parse(history[historyIndex]) as (string | null)[][]
    setCells(prev)
    setHistoryIndex((prev) => prev - 1)
  }, [history, historyIndex])

  const redo = useCallback(() => {
    if (historyIndex + 1 >= history.length) return
    const next = JSON.parse(history[historyIndex + 1]) as (string | null)[][]
    setCells(next)
    setHistoryIndex((prev) => prev + 1)
  }, [history, historyIndex])

  const clearGrid = useCallback(() => {
    const snapshot = JSON.stringify(cells)
    setCells(createEmptyGrid(rows, cols))
    setHistory((prev) => {
      const trimmed = prev.slice(0, historyIndex + 1)
      return [...trimmed, snapshot].slice(-50)
    })
    setHistoryIndex((prev) => Math.min(prev + 1, 49))
  }, [cells, rows, cols, historyIndex])

  const resizeGrid = useCallback(
    (newRows: number, newCols: number) => {
      const snapshot = JSON.stringify(cells)
      const newCells = createEmptyGrid(newRows, newCols)
      for (let r = 0; r < Math.min(rows, newRows); r++) {
        for (let c = 0; c < Math.min(cols, newCols); c++) {
          newCells[r][c] = cells[r][c]
        }
      }
      setRows(newRows)
      setCols(newCols)
      setCells(newCells)
      setHistory((prev) => {
        const trimmed = prev.slice(0, historyIndex + 1)
        return [...trimmed, snapshot].slice(-50)
      })
      setHistoryIndex((prev) => Math.min(prev + 1, 49))
    },
    [cells, rows, cols, historyIndex],
  )

  const importFromImageData = useCallback(
    (data: (string | null)[][]) => {
      const h = data.length
      const w = data[0].length
      setRows(h)
      setCols(w)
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
    undo,
    redo,
    clearGrid,
    resizeGrid,
    importFromImageData,
    setCells: (newCells: (string | null)[][]) => {
      setCells(newCells)
      saveToHistory(newCells)
    },
  }
}
