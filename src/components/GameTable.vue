<script setup lang="ts" generic="TRow extends Record<string, string>">
import { ref } from 'vue'
import { getCoreRowModel, useVueTable, FlexRender, type ColumnDef } from '@tanstack/vue-table'
import { parseTSV, isRowEmpty, parseHtmlTable, type PasteCell } from '../utils/paste'
import { compressImage } from '../utils/image'

const props = defineProps<{
  /** 列元信息（顺序即表头顺序） */
  columns: { key: string; label: string }[]
  /** 空行工厂（不同页签列结构不同，各自独立） */
  makeEmptyRow: () => TRow
  /** 重点强调的列 key（如愿望单排名）：表头 + 输入框高亮 */
  emphasizeKey?: string
}>()

const rows = defineModel<TRow[]>({ required: true })

/* ---------- TanStack Table（用于表头/列结构，数据行直接用响应式 rows 渲染） ---------- */
const tableColumns: ColumnDef<TRow, string>[] = props.columns.map((m) => ({
  id: m.key,
  header: m.label,
  accessorFn: (row: TRow) => row[m.key],
}))

const table = useVueTable({
  get data() {
    return rows.value
  },
  columns: tableColumns,
  getCoreRowModel: getCoreRowModel(),
})

/* ---------- 编辑状态 ---------- */
const focus = ref<{ row: number; col: string } | null>(null)
const uploadTarget = ref<number | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)

function onFocus(row: number, col: string) {
  focus.value = { row, col }
}

/** 写入单元格（泛型行只能读索引，写需经 Record 断言） */
function setCell(row: TRow, key: string, value: string) {
  ;(row as Record<string, string>)[key] = value
}

function addRow() {
  rows.value.push(props.makeEmptyRow())
}

function clearAll() {
  if (window.confirm('确定清空所有表格数据吗？此操作不可撤销。')) {
    rows.value = [props.makeEmptyRow()]
    focus.value = null
  }
}

function isImageSrc(v: string): boolean {
  return v.startsWith('http') || v.startsWith('data:image')
}

/** 封面缩略图是否处于选中高亮态 */
function isCoverActive(ri: number): boolean {
  return focus.value?.row === ri && focus.value?.col === 'cover'
}

/** 清空某行封面 */
function clearCover(ri: number) {
  setCell(rows.value[ri], 'cover', '')
}

/** 清空某行全部字段 */
function clearRow(ri: number) {
  Object.assign(rows.value[ri], props.makeEmptyRow())
}

/** 删除某行；删除后至少保留一个空行 */
function deleteRow(ri: number) {
  rows.value.splice(ri, 1)
  if (!rows.value.length) rows.value.push(props.makeEmptyRow())
  if (focus.value && focus.value.row >= rows.value.length) focus.value = null
}

function triggerUpload(row: number) {
  uploadTarget.value = row
  fileInput.value?.click()
}

async function onUpload(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  const row = uploadTarget.value
  if (!file || row == null) {
    input.value = ''
    return
  }
  const reader = new FileReader()
  reader.onload = async () => {
    const compressed = await compressImage(reader.result as string, 360, 0.82)
    setCell(rows.value[row], 'cover', compressed)
  }
  reader.readAsDataURL(file)
  input.value = ''
  uploadTarget.value = null
}

/* ---------- 粘贴：支持腾讯文档 / Google Sheets（含图片） ---------- */
function onPaste(e: ClipboardEvent) {
  // 剪贴板为图片（从其他页面直接复制的封面）→ 贴入焦点行（或首行）的封面
  const items = Array.from(e.clipboardData?.items ?? [])
  const imgItem = items.find((it) => it.type.startsWith('image/'))
  if (imgItem) {
    e.preventDefault()
    const file = imgItem.getAsFile()
    if (file) pasteImageToCover(file)
    return
  }

  const html = e.clipboardData?.getData('text/html') || ''
  const plain = e.clipboardData?.getData('text/plain') || ''
  if (!html && !plain) return

  // 优先解析 HTML 表格（可同时拿到文本+图片），失败回退 TSV 纯文本
  let matrix: PasteCell[][] = []
  if (html) matrix = parseHtmlTable(html)
  if (!matrix.length && plain) {
    matrix = parseTSV(plain).map((line) => line.map((c) => ({ text: c.trim() })))
  }
  if (!matrix.length) return
  e.preventDefault()

  // 表头列映射：按列标签匹配（支持列顺序不同），找不到则按列序
  let headerRow = -1
  let colMap: number[] = []
  for (let r = 0; r < matrix.length; r++) {
    const map = matrix[r].map((cell) => {
      const label = cell.text.trim()
      if (!label) return -1
      return props.columns.findIndex((m) => m.label === label || m.label.includes(label) || label.includes(m.label))
    })
    if (map.some((i) => i >= 0)) {
      headerRow = r
      colMap = map
      break
    }
  }
  if (headerRow === -1) colMap = props.columns.map((_, i) => i)
  const data = headerRow === -1 ? matrix : matrix.slice(headerRow + 1)
  if (!data.length) return

  // 起点：焦点单元格优先；无焦点时若表格只有一个空行则从第 0 行开始（首次整表粘贴），
  // 否则追加到末尾（不覆盖已有数据）
  const hasSingleEmptyRow = rows.value.length === 1 && isRowEmpty(rows.value[0])
  const rowStart = focus.value
    ? Math.max(0, focus.value.row)
    : hasSingleEmptyRow
      ? 0
      : rows.value.length
  const colStart = focus.value
    ? Math.max(0, props.columns.findIndex((m) => m.key === focus.value!.col))
    : 0
  const useColMap = !focus.value

  // 确保目标行存在
  while (rows.value.length < rowStart + data.length) rows.value.push(props.makeEmptyRow())

  // 封面图片处理任务（data/blob URL 需转 dataURL 压缩，异步）
  const coverTasks: Promise<void>[] = []
  data.forEach((cells, di) => {
    cells.forEach((cell, sj) => {
      let ci = useColMap ? (colMap[sj] ?? -1) : colStart + sj
      if (ci < 0 || ci >= props.columns.length) return
      const key = props.columns[ci].key
      const target = rows.value[rowStart + di]

      if (key === 'cover') {
        if (cell.img) {
          if (/^data:image/i.test(cell.img)) {
            // base64 图片：压缩后存储，避免撑爆 localStorage
            coverTasks.push(compressImage(cell.img, 360, 0.82).then((v) => { setCell(target, 'cover', v) }))
          } else if (cell.img.startsWith('blob:')) {
            // 临时 blob URL：转 dataURL 持久化
            coverTasks.push(blobToDataUrl(cell.img).then((v) => { if (v) setCell(target, 'cover', v) }))
          } else {
            setCell(target, 'cover', cell.img)
          }
        } else if (cell.text) {
          setCell(target, 'cover', cell.text)
        }
      } else {
        setCell(target, key, cell.text)
      }
    })
  })
  Promise.all(coverTasks)
  focus.value = null
}

/** 将剪贴板图片压缩后写入封面（目标行：焦点行优先，无焦点则首行） */
function pasteImageToCover(file: File) {
  const targetRow = focus.value?.row ?? 0
  const reader = new FileReader()
  reader.onload = async () => {
    const compressed = await compressImage(reader.result as string, 360, 0.82)
    setCell(rows.value[targetRow], 'cover', compressed)
    focus.value = { row: targetRow, col: 'cover' }
  }
  reader.readAsDataURL(file)
}

/** blob URL 转 data URL（用于粘贴进来的临时图片） */
async function blobToDataUrl(url: string): Promise<string | null> {
  try {
    const resp = await fetch(url)
    const blob = await resp.blob()
    return await new Promise<string | null>((resolve) => {
      const fr = new FileReader()
      fr.onload = () => resolve(fr.result as string)
      fr.onerror = () => resolve(null)
      fr.readAsDataURL(blob)
    })
  } catch {
    return null
  }
}
</script>

<template>
  <div class="table-panel flex flex-col gap-2.5">
    <div class="flex items-center gap-2 flex-wrap">
      <div class="actions flex gap-1.5 ml-auto">
        <button class="btn" @click="addRow">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4.5v15m7.5-7.5h-15" /></svg>
          添加行
        </button>
        <button class="btn danger" @click="clearAll">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" /></svg>
          清空
        </button>
      </div>
    </div>

    <div class="table-wrap overflow-x-auto border border-slate-800 rounded-lg" @paste="onPaste">
      <table class="data-table w-full border-collapse min-w-[980px] text-[12.5px]">
        <thead>
          <tr v-for="headerGroup in table.getHeaderGroups()" :key="headerGroup.id">
            <th
              class="sticky top-0 bg-slate-900 text-slate-500 font-mono font-normal text-[11px] tracking-[0.1em] text-left px-2.5 py-2.5 whitespace-nowrap border-b border-slate-800"
            >
              #
            </th>
            <th
              v-for="header in headerGroup.headers"
              :key="header.id"
              class="sticky top-0 font-mono font-normal text-[11px] tracking-[0.1em] text-left px-2.5 py-2.5 whitespace-nowrap border-b border-slate-800"
              :class="header.id === emphasizeKey ? 'bg-orange-500/[0.12] text-orange-400' : 'bg-slate-900 text-slate-500'"
            >
              <span v-if="header.id === emphasizeKey" class="text-orange-500" aria-hidden="true">★ </span>
              <FlexRender :render="header.column.columnDef.header" :props="header.getContext()" />
            </th>
            <th
              class="sticky top-0 bg-slate-900 text-slate-500 font-mono font-normal text-[11px] tracking-[0.1em] text-left px-2.5 py-2.5 whitespace-nowrap border-b border-slate-800"
            >
              操作
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(row, ri) in rows"
            :key="ri"
            class="even:bg-white/[0.015] hover:bg-orange-500/[0.06]"
          >
            <td class="px-2.5 py-1.5 border-b border-slate-800 align-middle font-mono text-[11px] text-slate-600 select-none">
              {{ ri + 1 }}
            </td>
            <td v-for="col in props.columns" :key="col.key" class="px-2 py-1.5 border-b border-slate-800 align-middle">
              <!-- 封面列：预览（悬浮上传/清空 + 点击选中粘贴） + URL输入 -->
              <template v-if="col.key === 'cover'">
                <div class="cover-cell flex items-center">
                  <div
                    class="cover-thumb relative group w-14 h-8 shrink-0 rounded-md overflow-hidden border flex items-center justify-center text-[10px] text-slate-400 cursor-pointer transition-shadow"
                    :class="isCoverActive(ri) ? 'ring-2 ring-orange-400 border-orange-400' : 'border-slate-800 bg-slate-800/60'"
                    title="点击选中，Ctrl+V 可直接粘贴图片或图片地址"
                    @click="onFocus(ri, 'cover')"
                  >
                    <img v-if="isImageSrc(row.cover)" :src="row.cover" alt="" class="w-full h-full object-cover" />
                    <span v-else>无图</span>
                    <!-- 悬浮操作：上传 / 清空（悬浮 150ms 浮现；点击选中后立即显示） -->
                    <div
                      class="absolute inset-0 flex items-center justify-center gap-1 bg-black/60 pointer-events-none transition-[opacity,visibility] duration-150"
                      :class="isCoverActive(ri)
                        ? 'opacity-100 visible'
                        : 'opacity-0 invisible group-hover:opacity-100 group-hover:visible group-hover:delay-150'"
                    >
                      <button
                        class="pointer-events-auto w-6 h-6 rounded bg-slate-800 text-orange-300 flex items-center justify-center hover:bg-orange-500 hover:text-white transition-colors"
                        title="上传本地图片"
                        aria-label="上传本地封面图片"
                        @click.stop="triggerUpload(ri)"
                      >
                        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z" /></svg>
                      </button>
                      <button
                        v-if="row.cover"
                        class="pointer-events-auto w-6 h-6 rounded bg-slate-800 text-red-300 flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors"
                        title="清空封面"
                        aria-label="清空封面图片"
                        @click.stop="clearCover(ri)"
                      >
                        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 18 18 6M6 6l12 12" /></svg>
                      </button>
                    </div>
                  </div>
                </div>
              </template>
              <!-- 强调列（如愿望单排名）：输入框高亮 -->
              <template v-else-if="col.key === emphasizeKey">
                <input
                  class="cell-input w-full px-2 py-[6px] border border-orange-500/60 rounded-md bg-orange-500/[0.08] text-orange-100 font-semibold text-[12.5px] outline-none transition-all hover:border-orange-400 focus:border-orange-500 focus:bg-orange-500/[0.12] focus:ring-1 focus:ring-orange-500/40"
                  type="text"
                  :value="row[col.key]"
                  :title="String(row[col.key] || '')"
                  placeholder="如 #12"
                  @focus="onFocus(ri, col.key)"
                  @input="setCell(row, col.key, ($event.target as HTMLInputElement).value)"
                />
              </template>
              <!-- 其他列：文本输入 -->
              <template v-else>
                <input
                  class="cell-input w-full px-2 py-[6px] border border-transparent rounded-md bg-transparent text-slate-200 text-[12.5px] outline-none transition-all hover:border-slate-700 hover:bg-slate-800/40 focus:border-orange-500 focus:bg-slate-900 focus:ring-1 focus:ring-orange-500/30"
                  type="text"
                  :value="row[col.key]"
                  :title="String(row[col.key] || '')"
                  @focus="onFocus(ri, col.key)"
                  @input="setCell(row, col.key, ($event.target as HTMLInputElement).value)"
                />
              </template>
            </td>
            <!-- 行操作区：清空 / 删除 -->
            <td class="px-2 py-1.5 border-b border-slate-800 align-middle whitespace-nowrap">
              <div class="flex items-center gap-1.5">
                <button
                  class="text-[11.5px] leading-[1.5] px-2.5 py-[5px] rounded-md border border-slate-800 text-slate-400 transition-colors hover:text-orange-400 hover:border-orange-500/70"
                  title="清空本行"
                  @click="clearRow(ri)"
                >
                  清空
                </button>
                <button
                  class="text-[11.5px] leading-[1.5] px-2.5 py-[5px] rounded-md border border-slate-800 text-slate-400 transition-colors hover:text-red-400 hover:border-red-500/70"
                  title="删除本行"
                  @click="deleteRow(ri)"
                >
                  删除
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <input ref="fileInput" type="file" accept="image/*" hidden @change="onUpload" />
  </div>
</template>
