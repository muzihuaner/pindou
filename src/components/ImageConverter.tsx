import { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import { ImageUp, X, Loader2, RotateCcw } from 'lucide-react'
import { getNearestBeadColor, BEAD_BRANDS, type BeadColor } from '../data/beads'

interface ImageConverterProps {
  isOpen: boolean
  onClose: () => void
  brandId: string
  onImport: (data: (string | null)[][]) => void
}

interface ImageInfo {
  file: File
  dataUrl: string
  naturalWidth: number
  naturalHeight: number
}

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function quantizeWithFloydSteinberg(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  colors: BeadColor[],
): (string | null)[][] {
  const grid: (string | null)[][] = Array.from({ length: h }, () =>
    Array(w).fill(null),
  )

  const pixels: { r: number; g: number; b: number; a: number }[][] = []
  for (let y = 0; y < h; y++) {
    const row: { r: number; g: number; b: number; a: number }[] = []
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4
      row.push({ r: data[idx], g: data[idx + 1], b: data[idx + 2], a: data[idx + 3] })
    }
    pixels.push(row)
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = pixels[y][x]
      if (p.a < 128) {
        grid[y][x] = null
        continue
      }

      const nearest = getNearestBeadColor(p.r, p.g, p.b, colors)
      grid[y][x] = nearest.hex

      const qeR = p.r - parseInt(nearest.hex.slice(1, 3), 16)
      const qeG = p.g - parseInt(nearest.hex.slice(3, 5), 16)
      const qeB = p.b - parseInt(nearest.hex.slice(5, 7), 16)

      const distribute = (nx: number, ny: number, factor: number) => {
        if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
          const np = pixels[ny][nx]
          np.r = Math.max(0, Math.min(255, np.r + qeR * factor))
          np.g = Math.max(0, Math.min(255, np.g + qeG * factor))
          np.b = Math.max(0, Math.min(255, np.b + qeB * factor))
        }
      }

      distribute(x + 1, y, 7 / 16)
      distribute(x - 1, y + 1, 3 / 16)
      distribute(x, y + 1, 5 / 16)
      distribute(x + 1, y + 1, 1 / 16)
    }
  }

  return grid
}

function quantizeSimple(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  colors: BeadColor[],
): (string | null)[][] {
  const grid: (string | null)[][] = Array.from({ length: h }, () =>
    Array(w).fill(null),
  )
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4
      const r = data[idx]
      const g = data[idx + 1]
      const b = data[idx + 2]
      const a = data[idx + 3]
      if (a < 128) {
        grid[y][x] = null
      } else {
        grid[y][x] = getNearestBeadColor(r, g, b, colors).hex
      }
    }
  }
  return grid
}

function renderPreview(grid: (string | null)[][], w: number, h: number): string {
  const scale = Math.max(1, Math.floor(48 / Math.max(w, h)))
  const canvas = document.createElement('canvas')
  canvas.width = w * scale
  canvas.height = h * scale
  const ctx = canvas.getContext('2d')!
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      ctx.fillStyle = grid[y][x] ?? '#f0f0f0'
      ctx.fillRect(x * scale, y * scale, scale, scale)
      ctx.strokeStyle = 'rgba(0,0,0,0.06)'
      ctx.strokeRect(x * scale, y * scale, scale, scale)
    }
  }
  return canvas.toDataURL()
}

export default function ImageConverter({
  isOpen,
  onClose,
  brandId,
  onImport,
}: ImageConverterProps) {
  const [imageInfo, setImageInfo] = useState<ImageInfo | null>(null)
  const [processing, setProcessing] = useState(false)
  const [maxSize, setMaxSize] = useState(49)
  const [dither, setDither] = useState(true)
  const [preview, setPreview] = useState<string | null>(null)
  const [resultGrid, setResultGrid] = useState<(string | null)[][] | null>(null)
  const [resultW, setResultW] = useState(0)
  const [resultH, setResultH] = useState(0)
  const fileRef = useRef<HTMLInputElement>(null)
  const processingRef = useRef(false)

  const processTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const runProcess = useCallback(
    async (imgSrc: string, size: number, useDither: boolean, brand: string) => {
      if (processingRef.current) return
      processingRef.current = true
      setProcessing(true)

      try {
        const img = await loadImage(imgSrc)
        const colors = BEAD_BRANDS.find((b) => b.id === brand)?.colors ?? []

        const aspect = img.width / img.height
        const w = size
        const h = Math.max(1, Math.round(size / aspect))

        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')!
        ctx.imageSmoothingEnabled = false
        ctx.drawImage(img, 0, 0, w, h)

        const imageData = ctx.getImageData(0, 0, w, h)

        const grid = useDither
          ? quantizeWithFloydSteinberg(imageData.data, w, h, colors)
          : quantizeSimple(imageData.data, w, h, colors)

        setResultW(w)
        setResultH(h)
        setResultGrid(grid)
        setPreview(renderPreview(grid, w, h))
      } finally {
        processingRef.current = false
        setProcessing(false)
      }
    },
    [],
  )

  const handleFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) return
    try {
      const dataUrl = await fileToDataUrl(file)
      const img = await loadImage(dataUrl)
      setImageInfo({ file, dataUrl, naturalWidth: img.width, naturalHeight: img.height })
      setPreview(null)
      setResultGrid(null)
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    if (!imageInfo) return

    if (processTimerRef.current) {
      clearTimeout(processTimerRef.current)
    }

    processTimerRef.current = setTimeout(() => {
      runProcess(imageInfo.dataUrl, maxSize, dither, brandId)
    }, 300)

    return () => {
      if (processTimerRef.current) {
        clearTimeout(processTimerRef.current)
      }
    }
  }, [imageInfo, maxSize, dither, brandId, runProcess])

  const handleImport = useCallback(() => {
    if (!resultGrid) return
    onImport(resultGrid)
    onClose()
  }, [resultGrid, onImport, onClose])

  const handleChangeFile = useCallback(() => {
    fileRef.current?.click()
  }, [])

  const grid = resultGrid
  const colors = useMemo(
    () => BEAD_BRANDS.find((b) => b.id === brandId)?.colors ?? [],
    [brandId],
  )

  const usageInfo = useMemo(() => {
    if (!grid) return null
    const used = new Set<string>()
    let filled = 0
    let total = 0
    for (const row of grid) {
      for (const cell of row) {
        total++
        if (cell) {
          filled++
          used.add(cell.toUpperCase())
        }
      }
    }
    const colorDetails = Array.from(used).map((hex) => {
      const c = colors.find((cc) => cc.hex.toUpperCase() === hex)
      return { hex, name: c?.name ?? hex, code: c?.code }
    }).sort((a, b) => a.name.localeCompare(b.name))

    return { used: used.size, filled, total, colorDetails }
  }, [grid, colors])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="mx-4 flex max-h-[90vh] w-full max-w-xl flex-col animate-scale-in rounded-2xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-800">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4 dark:border-gray-700">
          <h2 className="font-heading text-lg font-semibold text-gray-900 dark:text-gray-100">
            导入图片
          </h2>
          <button onClick={onClose} className="btn-ghost rounded-full p-1.5" aria-label="关闭">
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-4">
          <div className="space-y-4">
            {!imageInfo ? (
              <div
                className="flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed border-gray-300 py-12 transition-colors hover:border-violet-400 dark:border-gray-600 dark:hover:border-violet-500"
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  const file = e.dataTransfer.files[0]
                  if (file) handleFile(file)
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') fileRef.current?.click()
                }}
                aria-label="上传图片"
              >
                <ImageUp size={40} className="text-gray-300 dark:text-gray-500" />
                <span className="text-sm text-gray-400 dark:text-gray-500">
                  拖放图片到此处，或点击上传
                </span>
                <span className="text-xs text-gray-300 dark:text-gray-600">
                  支持 JPG、PNG、WebP、GIF
                </span>
              </div>
            ) : (
              <>
                <div className="flex items-start gap-4">
                  <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-700">
                    <img
                      src={imageInfo.dataUrl}
                      alt={imageInfo.file.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-800 dark:text-gray-200">
                      {imageInfo.file.name}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-400 dark:text-gray-500">
                      {formatFileSize(imageInfo.file.size)}
                      {' · '}
                      {imageInfo.naturalWidth} &times; {imageInfo.naturalHeight}
                    </p>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <label className="label text-xs whitespace-nowrap" htmlFor="max-size">
                          宽度 (颗)
                        </label>
                        <input
                          id="max-size"
                          type="range"
                          min={8}
                          max={150}
                          value={maxSize}
                          onChange={(e) => setMaxSize(Number(e.target.value))}
                          className="w-24 accent-violet-500"
                        />
                        <span className="min-w-[3ch] text-xs font-medium tabular-nums text-gray-600 dark:text-gray-300">
                          {maxSize}
                        </span>
                      </div>
                      <span className="text-xs text-gray-300 dark:text-gray-600">
                        {resultW || '?'}&times;{resultH || '?'}
                      </span>
                    </div>

                    <label className="mt-2 flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={dither}
                        onChange={(e) => setDither(e.target.checked)}
                        className="h-3.5 w-3.5 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                      />
                      <span className="text-xs text-gray-600 dark:text-gray-300">
                        Floyd-Steinberg 抖动
                      </span>
                    </label>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={handleChangeFile}
                    className="btn-secondary flex-1"
                  >
                    <ImageUp size={14} />
                    换图
                  </button>
                  <button
                    onClick={() => runProcess(imageInfo.dataUrl, maxSize, dither, brandId)}
                    disabled={processing}
                    className="btn-secondary"
                    aria-label="重新处理"
                  >
                    <RotateCcw size={14} className={processing ? 'animate-spin' : ''} />
                    重试
                  </button>
                </div>
              </>
            )}

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleFile(file)
              }}
            />

            {processing && (
              <div className="flex items-center justify-center gap-2 py-6 text-sm text-gray-400">
                <Loader2 size={18} className="animate-spin" />
                转换中...
              </div>
            )}

            {!processing && preview && resultGrid && (
              <div className="space-y-3 rounded-xl bg-gray-50 p-4 dark:bg-gray-900">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    转换结果 ({resultW}&times;{resultH})
                  </p>
                  <span className="text-xs text-gray-400 dark:text-gray-500">
                    {usageInfo?.filled}/{usageInfo?.total} 格 &middot; {usageInfo?.used} 色
                  </span>
                </div>

                <div className="flex justify-center overflow-auto rounded-lg bg-white p-3 dark:bg-gray-800">
                  <img
                    src={preview}
                    alt="转换结果"
                    style={{ imageRendering: 'pixelated', maxWidth: '100%' }}
                  />
                </div>

                {usageInfo && usageInfo.colorDetails.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {usageInfo.colorDetails.map(({ hex, name, code }) => (
                      <span
                        key={hex}
                        className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs text-gray-600 dark:text-gray-400"
                      >
                        <span
                          className="inline-block h-3 w-3 rounded-sm ring-1 ring-inset ring-black/10"
                          style={{ backgroundColor: hex }}
                        />
                        {name}
                        {code && (
                          <span className="text-gray-400 dark:text-gray-500">({code})</span>
                        )}
                      </span>
                    ))}
                  </div>
                )}

                <button
                  onClick={handleImport}
                  className="btn-primary w-full"
                >
                  应用到网格
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
