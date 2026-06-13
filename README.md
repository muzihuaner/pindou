# 拼豆编辑器 (Pindou Editor)

一个基于 React + TypeScript 的拼豆（Perler Bead / Hama / Artkal）图案编辑器，支持多品牌拼豆色板、图片导入转换、导出 PNG/PDF 等功能。

## 功能特性

- **多品牌拼豆支持** — 内置 Perler、Hama、Artkal 三大品牌完整色板，一键切换
- **丰富的编辑工具** — 画笔、橡皮擦、油漆桶填充、颜色替换、吸管取色、画布平移
- **图片导入转换** — 上传任意图片，使用 Floyd-Steinberg 抖动算法自动量化为拼豆色板
- **撤销/重做** — 支持最多 50 步历史记录
- **导出功能** — 支持导出为 PNG 图片和 PDF 文档，可调节单元格大小和钉板显示
- **画布尺寸预设** — 小 (28×28)、标准 (29×29)、大 (49×49)，也可自定义
- **暗色模式** — 自动跟随系统偏好，也可手动切换
- **拼豆用量统计** — 实时显示已使用的颜色及对应拼豆数量

## 技术栈

- **React 19** + **TypeScript 6**
- **Vite 8** — 构建工具
- **Canvas API** — 网格绘制与渲染
- **html2canvas** + **jsPDF** — 导出功能
- **Lucide React** — 图标库
- **ESLint** — 代码规范

## 项目结构

```
src/
├── components/
│   ├── BeadTypeSelector.tsx   # 品牌选择器（Perler/Hama/Artkal）
│   ├── ColorPalette.tsx       # 颜色面板
│   ├── EditorLayout.tsx       # 编辑器整体布局
│   ├── ExportDialog.tsx       # 导出对话框（PNG/PDF）
│   ├── GridEditor.tsx         # 网格画布编辑器（Canvas 渲染）
│   ├── ImageConverter.tsx     # 图片导入与 Floyd-Steinberg 量化
│   └── Toolbar.tsx            # 工具栏
├── data/
│   └── beads.ts               # 拼豆品牌与颜色数据
├── hooks/
│   └── useGrid.ts             # 网格状态管理 Hook
├── App.tsx                    # 应用入口
├── index.css                  # 全局样式
└── main.tsx                   # 渲染入口
```

## 快速开始

### 环境要求

- Node.js >= 18
- npm / pnpm / yarn

### 安装与运行

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview
```

## 使用说明

1. **选择品牌** — 在顶部导航栏选择 Perler / Hama / Artkal 拼豆品牌
2. **选择颜色** — 在左侧色板中点击选择要使用的颜色
3. **选择工具** — 使用工具栏切换画笔、橡皮擦、填充等工具
4. **绘制图案** — 在网格画布上点击或拖拽进行绘制
5. **导入图片** — 点击「导入图片」按钮，上传图片自动转换为拼豆图案
6. **导出作品** — 点击「导出」按钮，选择 PNG 或 PDF 格式导出

## 开发

```bash
# 代码检查
npm run lint
```

## License

Private