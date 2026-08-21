<script setup lang="ts">
import { ref, watch } from 'vue'
import type { BasicInfo, GameRow } from './types'
import { emptyRow } from './types'
import { loadState, saveState } from './utils/storage'
import { exportAsImage } from './utils/exportImage'
import BasicInfoForm from './components/BasicInfoForm.vue'
import GameTable from './components/GameTable.vue'
import CardPreview from './components/CardPreview.vue'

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

// 自动持久化
watch(
  [basic, rows],
  () => saveState({ basic: basic.value, rows: rows.value }),
  { deep: true },
)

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
  <div class="app h-screen flex flex-col">
    <header
      class="topbar flex items-center justify-between px-5 py-3 bg-gradient-to-r from-slate-800 to-slate-900 border-b border-slate-700"
    >
      <div class="brand flex items-center gap-2.5">
        <svg
          class="brand-icon w-6 h-6 text-orange-400"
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
        <span
          class="brand-text font-display text-[16px] tracking-[0.5px] bg-gradient-to-r from-slate-200 to-orange-400 bg-clip-text text-transparent [-webkit-text-fill-color:transparent]"
          >游戏销量盘点图生成器</span
        >
      </div>
      <button
        class="export-btn inline-flex items-center gap-2 px-[22px] py-2.5 border-none rounded-[10px] bg-gradient-to-br from-orange-500 to-orange-600 text-white font-display text-[14px] tracking-[0.5px] cursor-pointer shadow-[0_4px_18px_rgba(249,115,22,0.4)] transition-[transform_0.15s,box-shadow_0.2s,opacity_0.2s] hover:shadow-[0_6px_24px_rgba(251,146,60,0.45)] active:scale-[0.96] disabled:opacity-75 disabled:cursor-wait"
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
    </header>

    <main class="workspace flex-1 flex min-h-0">
      <aside
        class="left flex-1 min-w-0 p-4 flex flex-col gap-3.5 overflow-y-auto border-r border-slate-700 bg-slate-900"
      >
        <BasicInfoForm v-model="basic" />
        <GameTable v-model="rows" />
      </aside>

      <section class="right w-[650px] shrink-0 min-w-0 overflow-hidden bg-slate-900">
        <CardPreview :basic="basic" :rows="rows" />
      </section>
    </main>
  </div>
</template>
