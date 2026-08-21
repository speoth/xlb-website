<script setup lang="ts">
import { computed } from 'vue'
import type { BasicInfo, GameRow } from '../types'
import { isRowEmpty } from '../utils/paste'
import CardItem from './CardItem.vue'

const props = defineProps<{ basic: BasicInfo; rows: GameRow[] }>()

const cards = computed(() => props.rows.filter((r) => !isRowEmpty(r)))
</script>

<template>
  <div class="preview-wrap h-full overflow-auto">
    <!-- #export-area 是导出目标节点，只包含横幅 + 卡片，不含任何按钮 -->
    <div id="export-area"
      class="export-area w-[640px] mx-auto pb-8 bg-slate-900 bg-[linear-gradient(180deg,#1e293b_0%,#0f172a_45%,#020617_100%)]">
      <div
        class="banner relative overflow-hidden px-8 pt-[30px] pb-[26px] ">
        <div
          class="banner-deco banner-deco-1 absolute rounded-full blur-[60px] pointer-events-none w-[260px] h-[260px] -right-10 -top-[100px] ">
        </div>
        <div
          class="banner-deco banner-deco-2 absolute rounded-full blur-[60px] pointer-events-none w-[200px] h-[200px] left-[30%] -bottom-[120px]">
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
        <p v-if="basic.period" class="banner-tag relative text-[12px] leading-[1.5] tracking-[3px] text-orange-400 mb-2">
          国游销量榜统计 · 销量统计时段 · {{ basic.period }}
        </p>
        <h1 class="banner-title relative font-display text-[30px] font-black text-white tracking-[2px] leading-[1.5]">
          {{ basic.title || '游戏销量盘点' }}
        </h1>
      </div>

      <div v-if="cards.length === 0" class="empty-tip py-20 px-5 text-center text-slate-400 text-[14px] leading-[1.5]">
        填写左侧表格后，卡片将在这里实时生成
      </div>

      <div v-else class="card-list flex flex-col gap-4 px-5 pt-5">
        <CardItem v-for="(row, i) in cards" :key="i" :row="row" :rank="i + 1" />
      </div>

      <footer class="export-footer mt-5 text-center text-[11px] leading-[1.5] text-slate-500 tracking-[1px]">
        数据统计：国游销量榜
      </footer>
    </div>
  </div>
</template>
