<script setup lang="ts">
import { ref, watch } from 'vue'
import type { BasicInfo, GameRow } from './types'
import { emptyRow } from './types'
import { loadState, saveState } from './utils/storage'
import { exportAsImage } from './utils/exportImage'
import BasicInfoForm from './components/BasicInfoForm.vue'
import GameTable from './components/GameTable.vue'
import CardPreview from './components/CardPreview.vue'
import AccordionSection from './components/AccordionSection.vue'

const basic = ref<BasicInfo>({
  title: '7月热门国产游戏销量盘点',
  period: '7月1日-8月15日',
})
const rows = ref<GameRow[]>([emptyRow()])

// 恢复本地数据
const saved = loadState()
if (saved) {
  basic.value = saved.basic
  rows.value = saved.rows.length ? saved.rows : [emptyRow()]
}

// 自动持久化 + 状态栏「上次保存」时间
const lastSavedAt = ref('')
watch(
  [basic, rows],
  () => {
    saveState({ basic: basic.value, rows: rows.value })
    lastSavedAt.value = new Date().toLocaleTimeString('zh-CN', { hour12: false })
  },
  { deep: true },
)
if (saved) lastSavedAt.value = new Date().toLocaleTimeString('zh-CN', { hour12: false })

/* ---------- 手风琴：互斥展开，默认数据表格展开 ---------- */
const openPanel = ref<'' | 'basic' | 'table'>('table')
function togglePanel(p: 'basic' | 'table') {
  openPanel.value = openPanel.value === p ? '' : p
}

const exporting = ref(false)
async function onExport() {
  if (exporting.value) return
  exporting.value = true
  try {
    const el = document.getElementById('export-area')
    if (!el) return
    await exportAsImage(el, basic.value.title || '游戏销量盘点')
  } catch (err) {
    console.error(err)
    alert('导出失败：部分封面图片可能不支持跨域访问，建议改用本地上传封面。')
  } finally {
    exporting.value = false
  }
}
</script>

<template>
  <div class="app h-dvh flex flex-col bg-slate-950">
    <!-- 顶栏：dev-tool 标题栏，扁平 -->
    <header
      class="flex items-center justify-between gap-3 h-[46px] shrink-0 px-4 border-b border-slate-800 bg-slate-950"
    >
      <div class="flex items-center gap-2.5 min-w-0">
        <svg
          class="brand-icon w-[18px] h-[18px] shrink-0 text-orange-500"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path
            d="M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0 1 12 15a9.065 9.065 0 0 0-6.23-.693L5 14.5m14.8.8 1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0 1 12 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5"
          />
        </svg>
        <span class="font-mono text-orange-500 text-[13px] select-none">~/</span>
        <span
          class="font-display text-[13px] font-medium tracking-[0.3px] text-slate-200 truncate"
          >游戏销量盘点图生成器</span
        >
      </div>
      <div class="flex items-center gap-3 shrink-0">
        <span class="hidden sm:inline-flex font-mono text-[11px] text-slate-500 select-none"
          >PNG · 2x</span
        >
        <button
          class="btn btn-primary"
          :disabled="exporting"
          @click="onExport"
        >
          <svg
            v-if="!exporting"
            class="w-[18px] h-[18px]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
          </svg>
          <span v-if="!exporting">导出图片</span>
          <span
            v-else
            class="spinner w-4 h-4 border-2 border-white/35 border-t-white rounded-full animate-[spin_0.8s_linear_infinite]"
            aria-hidden="true"
          ></span>
          <span v-if="exporting">导出中…</span>
        </button>
      </div>
    </header>

    <!-- 工作区：桌面左右分栏 / 窄屏上下堆叠 -->
    <main class="flex-1 flex flex-col lg:flex-row min-h-0">
      <aside
        class="min-h-0 lg:flex-1 lg:min-w-0 overflow-y-auto p-3.5 flex flex-col gap-3 border-b lg:border-b-0 lg:border-r border-slate-800 bg-slate-950"
      >
        <AccordionSection
          id="panel-basic"
          title="基础信息"
          :open="openPanel === 'basic'"
          :hint="basic.title"
          @toggle="togglePanel('basic')"
        >
          <BasicInfoForm v-model="basic" />
        </AccordionSection>

        <AccordionSection
          id="panel-table"
          title="数据表格"
          :open="openPanel === 'table'"
          hint="从 腾讯文档 / Excel 复制后 Ctrl+V 粘贴；点击封面缩略图后 Ctrl+V 可粘贴图片"
          :badge="`${rows.length} 行`"
          @toggle="togglePanel('table')"
        >
          <GameTable v-model="rows" />
        </AccordionSection>
      </aside>

      <section
        class="min-h-0 w-full lg:w-[650px] lg:shrink-0 max-h-[60dvh] lg:max-h-none overflow-auto bg-slate-950"
      >
        <CardPreview :basic="basic" :rows="rows" />
      </section>
    </main>

    <!-- 状态栏：dev-tool 标志性底部信息条 -->
    <footer
      class="h-[24px] shrink-0 flex items-center justify-between gap-3 px-3 border-t border-slate-800 bg-slate-950 font-mono text-[11px] text-slate-500 select-none"
    >
      <div class="flex items-center gap-3 min-w-0">
        <span class="flex items-center gap-1.5 shrink-0">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-500" aria-hidden="true"></span>
          就绪
        </span>
        <span class="shrink-0">行 {{ rows.length }}</span>
        <span v-if="lastSavedAt" class="truncate">已保存 {{ lastSavedAt }}</span>
      </div>
      <div class="flex items-center gap-2.5 shrink-0">
        <span class="hidden md:inline-flex items-center gap-1">
          粘贴 <kbd class="kbd">Ctrl</kbd><span class="text-slate-600">+</span><kbd class="kbd">V</kbd>
        </span>
        <span class="hidden sm:inline-flex">导出 640px · @2x PNG</span>
      </div>
    </footer>
  </div>
</template>
