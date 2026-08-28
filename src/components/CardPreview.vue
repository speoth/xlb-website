<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { BasicInfo, GameRow, UpcomingGameRow } from '../types'
import { isRowEmpty } from '../utils/paste'
import CardItem from './CardItem.vue'
import UpcomingCardItem from './UpcomingCardItem.vue'

const props = defineProps<{
  basic: BasicInfo
  rows: GameRow[] | UpcomingGameRow[]
  /** 页签模式：sales=销量盘点 / upcoming=月度即将发售 */
  mode: 'sales' | 'upcoming'
}>()

const cards = computed(() => props.rows.filter((r) => !isRowEmpty(r)))

/* 横幅标签：随模式切换（upcoming 无统计时段字段，不展示 period） */
const bannerTag = computed(() =>
  props.mode === 'upcoming'
    ? '月度即将发售 · 愿望单热度榜'
    : `国游销量榜统计 · 销量统计时段 · ${props.basic.period}`,
)

/* 预览尺寸实时读数（导出区元素尺寸），dev-tool 状态栏细节 */
const exportArea = ref<HTMLElement | null>(null)
const size = ref({ w: 640, h: 0 })
let ro: ResizeObserver | null = null

onMounted(() => {
  ro = new ResizeObserver((entries) => {
    const e = entries[0]
    if (e) size.value = { w: e.contentRect.width, h: Math.round(e.contentRect.height) }
  })
  if (exportArea.value) ro.observe(exportArea.value)
})
onBeforeUnmount(() => ro?.disconnect())
</script>

<template>
  <div class="preview-wrap h-full overflow-auto">
    <!-- 预览工具栏（不在导出区域内） -->
    <div
      class="sticky top-0 z-10 h-[30px] flex items-center justify-between gap-3 px-3.5 border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm select-none"
    >
      <span class="flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-slate-500">
        <span class="w-1.5 h-1.5 rounded-full bg-orange-500" aria-hidden="true"></span>
        PREVIEW
      </span>
      <span class="font-mono text-[11px] text-slate-500 tabular-nums">{{ size.w }} × {{ size.h }}px · @2x</span>
    </div>

    <!-- #export-area 是导出目标节点，只包含横幅 + 卡片，不含任何按钮 -->
    <div
      ref="exportArea"
      id="export-area"
      class="export-area w-[640px] mx-auto pb-8 bg-slate-900 bg-[linear-gradient(180deg,#1e293b_0%,#0f172a_45%,#020617_100%)]"
    >
      <div
        class="banner relative overflow-hidden px-8 pt-[30px] pb-[26px] "
      >
        <div
          class="banner-deco banner-deco-1 absolute rounded-full blur-[60px] pointer-events-none w-[260px] h-[260px] -right-10 -top-[100px] "
        >
        </div>
        <div
          class="banner-deco banner-deco-2 absolute rounded-full blur-[60px] pointer-events-none w-[200px] h-[200px] left-[30%] -bottom-[120px]"
        >
        </div>
        <!-- logo 浮动背景层：半透明 + 底部渐隐，轻轻浮于背景上 -->
        <div class="absolute  top-20 right-[-0px] -translate-y-1/2 w-[200px] pointer-events-none">
          <img
            src="/images/xlb.png"
            alt=""
            class="w-full h-auto opacity-[0.3]"
          />
          <div class="absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-t from-[#19233a] to-transparent"></div>
        </div>
        <p v-if="mode === 'upcoming' || basic.period" class="banner-tag relative text-[12px] leading-[1.5] tracking-[3px] text-orange-400 mb-2">
          {{ bannerTag }}
        </p>
        <h1 class="banner-title relative font-display text-[30px] font-black text-white tracking-[2px] leading-[1.5]">
          {{ basic.title || (mode === 'upcoming' ? '月度即将发售热门游戏' : '游戏销量盘点') }}
        </h1>
      </div>

      <div v-if="cards.length === 0" class="empty-tip py-20 px-5 text-center text-slate-400 text-[14px] leading-[1.5]">
        填写左侧表格后，卡片将在这里实时生成
      </div>

      <div v-else class="card-list flex flex-col gap-4 px-5 pt-5">
        <template v-if="mode === 'sales'">
          <CardItem v-for="(row, i) in cards" :key="i" :row="row as GameRow" :rank="i + 1" />
        </template>
        <template v-else>
          <UpcomingCardItem v-for="(row, i) in cards" :key="i" :row="row as UpcomingGameRow" :rank="i + 1" />
        </template>
      </div>

      <footer class="export-footer mt-5 text-center text-[11px] leading-[1.5] text-slate-500 tracking-[1px]">
        {{ mode === 'upcoming' ? '数据统计：Steam 愿望单热度榜' : '数据统计：国游销量榜' }}
      </footer>
    </div>
  </div>
</template>
