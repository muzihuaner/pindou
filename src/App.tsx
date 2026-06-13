import { useState, useCallback, useEffect } from 'react'
import EditorLayout from './components/EditorLayout'
import { useGrid } from './hooks/useGrid'

function App() {
  const {
    cells,
    rows,
    cols,
    tool,
    selectedColor,
    brandId,
    brand,
    setTool,
    setSelectedColor,
    setBrandId,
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
    historyIndex,
    historyLength,
  } = useGrid(29, 29)

  const [showImageImport, setShowImageImport] = useState(false)
  const [showExport, setShowExport] = useState(false)
  const [darkMode, setDarkMode] = useState(false)

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    setDarkMode(mq.matches)
    const handler = (e: MediaQueryListEvent) => setDarkMode(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  const handleBrandChange = useCallback(
    (id: string) => {
      setBrandId(id)
    },
    [setBrandId],
  )

  const handleImageImport = useCallback(
    (data: (string | null)[][]) => {
      importFromImageData(data)
    },
    [importFromImageData],
  )

  const handlePickColor = useCallback(
    (row: number, col: number) => {
      pickColor(row, col)
      setTool('pencil')
    },
    [pickColor, setTool],
  )

  return (
    <>
      <EditorLayout
        rows={rows}
        cols={cols}
        cells={cells}
        selectedColor={selectedColor}
        tool={tool}
        brandId={brandId}
        brand={brand ?? undefined}
        showImageImport={showImageImport}
        showExport={showExport}
        canUndo={historyIndex >= 0}
        canRedo={historyIndex + 1 < historyLength}
        onStartPaint={startPaint}
        onContinuePaint={continuePaint}
        onEndPaint={endPaint}
        onFloodFill={floodFill}
        onReplaceColor={replaceColor}
        onPickColor={handlePickColor}
        onResize={resizeGrid}
        onToolChange={setTool}
        onColorSelect={setSelectedColor}
        onBrandChange={handleBrandChange}
        onUndo={undo}
        onRedo={redo}
        onClear={clearGrid}
        onExport={() => setShowExport(true)}
        onImportImage={() => setShowImageImport(true)}
        onImageImportClose={() => setShowImageImport(false)}
        onImageImport={handleImageImport}
        onExportClose={() => setShowExport(false)}
      />
      <button
        onClick={() => setDarkMode(!darkMode)}
        className="fixed bottom-4 right-4 z-40 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg ring-1 ring-gray-200 transition-all hover:scale-105 hover:shadow-xl dark:bg-gray-800 dark:ring-gray-700"
        aria-label={darkMode ? '切换到亮色模式' : '切换到暗色模式'}
      >
        {darkMode ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5 text-amber-400"
          >
            <circle cx="12" cy="12" r="5" />
            <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
          </svg>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5 text-gray-600"
          >
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        )}
      </button>
    </>
  )
}

export default App
