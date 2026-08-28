<script setup lang="ts">
import type { BasicInfo } from '../types'

const props = defineProps<{ periodLabel?: string; hidePeriod?: boolean }>()
const model = defineModel<BasicInfo>({ required: true })
</script>

<template>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
    <div class="field flex flex-col gap-1.5">
      <label class="text-[11.5px] text-slate-400 font-medium tracking-[0.05em]" for="field-title">图片标题</label>
      <input
        id="field-title"
        v-model="model.title"
        type="text"
        placeholder="如：7月热门国产游戏销量盘点"
        class="h-[32px] px-2.5 rounded-md border border-slate-800 bg-slate-950 text-slate-200 text-[12.5px] placeholder:text-slate-600 outline-none transition-colors focus:border-orange-500 focus:ring-1 focus:ring-orange-500/30"
      />
    </div>
    <template v-if="!props.hidePeriod">
      <div class="field flex flex-col gap-1.5">
        <label class="text-[11.5px] text-slate-400 font-medium tracking-[0.05em]" for="field-period">{{ props.periodLabel ?? '销量统计时段' }}</label>
        <input
          id="field-period"
          v-model="model.period"
          type="text"
          placeholder="如：7月1日-8月15日"
          class="h-[32px] px-2.5 rounded-md border border-slate-800 bg-slate-950 text-slate-200 text-[12.5px] placeholder:text-slate-600 outline-none transition-colors focus:border-orange-500 focus:ring-1 focus:ring-orange-500/30"
        />
      </div>
    </template>
  </div>
</template>
