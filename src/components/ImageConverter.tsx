import { useState, useCallback, useRef } from 'react'
import { ImageUp, X, Loader2 } from 'lucide-react'
import { getNearestBeadColor, BEAD_BRANDS } from '../data/beads'

interface ImageConverterProps {
  isOpen: boolean
  onClose: () => void
  brandId: string
  onImport: (data: (string | null)[][]) => void
}

export default function ImageConverter({
  isOpen,
  onClose,
  brandId,
  onImport,
}: ImageConverterProps) {
  const [image, setImage] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)
  const [maxSize, setMaxSize] = useState(29)
  const [preview, setPreview] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = (e) => {
      setImage(e.target?.result as string)
    }
    reader.readAsDataURL(file)
  }, [])

  const processImage = useCallback(() => {
    if (!image) return
    setProcessing(true)

    const img = new Image()
    img.onload = () => {
      const colors = BEAD_BRANDS.find((b) => b.id === brandId)?.colors ?? []

      const aspect = img.width / img.height
      let w = maxSize
      let h = maxSize
      if (aspect > 1) {
        h = Math.round(maxSize / aspect)
      } else {
        w = Math.round(maxSize * aspect)
      }

      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')!
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(img, 0, 0, w, h)

      const imageData = ctx.getImageData(0, 0, w, h)
      const data = imageData.data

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

      const previewCanvas = document.createElement('canvas')
      previewCanvas.width = w * 8
      previewCanvas.height = h * 8
      const pCtx = previewCanvas.getContext('2d')!
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          pCtx.fillStyle = grid[y][x] ?? '#f0f0f0'
          pCtx.fillRect(x * 8, y * 8, 8, 8)
          pCtx.strokeStyle = 'rgba(0,0,0,0.05)'
          pCtx.strokeRect(x * 8, y * 8, 8, 8)
        }
      }
      setPreview(previewCanvas.toDataURL())
      setProcessing(false)
    }
    img.src = image
  }, [image, brandId, maxSize])

  const handleImport = useCallback(() => {
    if (!preview) return
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0)

      const imageData = ctx.getImageData(0, 0, img.width, img.height)
      const data = imageData.data
      const w = img.width
      const h = img.height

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
          grid[y][x] = a < 128 ? null : `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`.toUpperCase()
        }
      }

      onImport(grid)
      onClose()
    }
    img.src = preview
  }, [preview, onImport, onClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="mx-4 w-full max-w-lg animate-scale-in rounded-2xl border border-gray-200 bg-white p-6 shadow-xl dark:border-gray-700 dark:bg-gray-800">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-heading text-lg font-semibold text-gray-900 dark:text-gray-100">
            Import Image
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
          <div
            className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-gray-300 p-8 transition-colors hover:border-violet-400 dark:border-gray-600 dark:hover:border-violet-500"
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
            aria-label="Upload image"
          >
            <ImageUp size={32} className="text-gray-400" />
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Drop an image or click to upload
            </span>
          </div>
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

          {image && (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <label className="label" htmlFor="max-size">
                  Max size
                </label>
                <input
                  id="max-size"
                  type="range"
                  min={8}
                  max={60}
                  value={maxSize}
                  onChange={(e) => setMaxSize(Number(e.target.value))}
                  className="flex-1 accent-violet-500"
                />
                <span className="min-w-[3ch] text-sm font-medium text-gray-700 dark:text-gray-300">
                  {maxSize}
                </span>
              </div>

              <button
                onClick={processImage}
                disabled={processing}
                className="btn-primary w-full"
              >
                {processing ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Convert to Beads'
                )}
              </button>
            </div>
          )}

          {preview && (
            <div className="space-y-3">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                Preview
              </p>
              <div className="flex justify-center overflow-auto rounded-lg bg-gray-50 p-2 dark:bg-gray-900">
                <img
                  src={preview}
                  alt="Converted preview"
                  className="max-h-48"
                  style={{ imageRendering: 'pixelated' }}
                />
              </div>
              <button onClick={handleImport} className="btn-primary w-full">
                Apply to Grid
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
