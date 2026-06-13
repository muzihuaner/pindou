import {
  Pencil,
  Eraser,
  PaintBucket,
  Replace,
  Pipette,
  Hand,
  Undo2,
  Redo2,
  Trash2,
  Download,
  ImageUp,
} from 'lucide-react'
import type { Tool } from '../hooks/useGrid'

interface ToolbarProps {
  tool: Tool
  onToolChange: (tool: Tool) => void
  onUndo: () => void
  onRedo: () => void
  onClear: () => void
  onExport: () => void
  onImportImage: () => void
  canUndo: boolean
  canRedo: boolean
}

const tools: { id: Tool; label: string; icon: typeof Pencil }[] = [
  { id: 'pencil', label: '画笔', icon: Pencil },
  { id: 'eraser', label: '橡皮', icon: Eraser },
  { id: 'fill', label: '填充', icon: PaintBucket },
  { id: 'replace', label: '替换', icon: Replace },
  { id: 'eyedropper', label: '吸管', icon: Pipette },
  { id: 'pan', label: '平移', icon: Hand },
]

export default function Toolbar({
  tool,
  onToolChange,
  onUndo,
  onRedo,
  onClear,
  onExport,
  onImportImage,
  canUndo,
  canRedo,
}: ToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {tools.map((t) => {
        const Icon = t.icon
        return (
          <button
            key={t.id}
            onClick={() => onToolChange(t.id)}
            className={`btn ${
              tool === t.id
                ? 'bg-violet-100 text-violet-700 shadow-sm dark:bg-violet-900/40 dark:text-violet-300'
                : 'btn-ghost'
            }`}
            aria-label={t.label}
            aria-pressed={tool === t.id}
          >
            <Icon size={18} />
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        )
      })}

      <div className="mx-1 h-6 w-px bg-gray-200 dark:bg-gray-700" />

      <button
        onClick={onUndo}
        disabled={!canUndo}
        className="btn-ghost"
        aria-label="撤销"
      >
        <Undo2 size={18} />
      </button>
      <button
        onClick={onRedo}
        disabled={!canRedo}
        className="btn-ghost"
        aria-label="重做"
      >
        <Redo2 size={18} />
      </button>

      <div className="mx-1 h-6 w-px bg-gray-200 dark:bg-gray-700" />

      <button onClick={onImportImage} className="btn-ghost" aria-label="导入图片">
        <ImageUp size={18} />
        <span className="hidden sm:inline">图片</span>
      </button>

      <button onClick={onExport} className="btn-primary" aria-label="导出">
        <Download size={18} />
        <span className="hidden sm:inline">导出</span>
      </button>

      <button
        onClick={onClear}
        className="btn-ghost ml-auto text-red-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20"
        aria-label="清空网格"
      >
        <Trash2 size={18} />
        <span className="hidden sm:inline">清空</span>
      </button>
    </div>
  )
}
