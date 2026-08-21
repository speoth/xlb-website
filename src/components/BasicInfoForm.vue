<script setup lang="ts">
import type { BasicInfo } from '../types'

const model = defineModel<BasicInfo>({ required: true })
</script>

<template>
  <section class="panel basic-form flex flex-col gap-3.5">
    <h2 class="panel-title">基础信息</h2>
    <div class="field flex flex-col gap-1.5">
      <label class="text-[13px] text-slate-400" for="field-title">图片标题</label>
      <input
        id="field-title"
        v-model="model.title"
        type="text"
        placeholder="如：7月热门国产游戏销量盘点"
        class="px-3 py-[9px] border border-slate-700 rounded-lg bg-slate-800 text-slate-200 text-[14px] outline-none transition-colors focus:border-orange-500 focus:shadow-[0_0_0_3px_rgba(249,115,22,0.15)]"
      />
    </div>
    <div class="field flex flex-col gap-1.5">
      <label class="text-[13px] text-slate-400" for="field-period">销量统计时段</label>
      <input
        id="field-period"
        v-model="model.period"
        type="text"
        placeholder="如：7月1日-8月15日"
        class="px-3 py-[9px] border border-slate-700 rounded-lg bg-slate-800 text-slate-200 text-[14px] outline-none transition-colors focus:border-orange-500 focus:shadow-[0_0_0_3px_rgba(249,115,22,0.15)]"
      />
    </div>
  </section>
</template>
