<script setup lang="ts">
import type { UpcomingGameRow } from '../types'

defineProps<{ row: UpcomingGameRow; rank: number }>()

function isImageSrc(v: string): boolean {
  return v.startsWith('http') || v.startsWith('data:image')
}
</script>

<template>
  <article
    class="game-card relative bg-[linear-gradient(180deg,#1e293b_0%,#17203a_100%)] overflow-hidden border border-slate-700 rounded-xl p-3 pb-1 shadow-[0_6px_22px_rgba(0,0,0,0.5)]"
  >
    <div class="flex gap-3.5 items-start pb-1 border-b border-[rgba(71,85,105,0.45)]">
      <!-- 封面 -->
      <div
        class="card-cover w-[200px] h-[80px] shrink-0 rounded-lg overflow-hidden border bg-slate-800 flex items-center justify-center "
      >
        <img
          v-if="isImageSrc(row.cover)"
          :src="row.cover"
          crossorigin="anonymous"
          alt=""
          class="w-full h-full object-cover"
        />
        <div v-else class="cover-placeholder text-[12px] leading-[1.5] tracking-[2px] text-slate-600">封面</div>
      </div>

      <div class="card-body flex-1 min-w-0 flex flex-col">
        <!-- 游戏名 + 排名角标（居右，与游戏名对齐） -->
        <div class="card-head mb-2 flex items-center gap-2">
          <div class="card-name font-display text-[18px] font-normal text-white leading-[1.5] truncate flex-1">
            {{ row.name }}
          </div>
          <span
            class="rank-badge shrink-0 w-8 h-8 rounded-xl bg-slate-800/90 backdrop-blur-sm text-white font-display text-[18px] font-bold leading-[1.5] flex items-center justify-center border border-slate-600 shadow-[0_2px_8px_rgba(0,0,0,0.4)]"
            >{{ rank }}</span
          >
        </div>

        <!-- 愿望单排名：重点强调条（火焰图标 + 大号橙色数字） -->
        <div
          class="wishlist-strip flex items-center gap-2 px-3 py-[7px] rounded-lg border border-orange-500/40 bg-gradient-to-r from-orange-500/25 via-orange-500/10 to-transparent"
        >
          <svg
            class="w-4 h-4 shrink-0 text-orange-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.048 8.287 8.287 0 0 0 9 9.6a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z" />
            <path d="M12 18a3.75 3.75 0 0 0 .495-7.467 5.99 5.99 0 0 0-1.925 3.546 5.974 5.974 0 0 1-2.133-1A3.75 3.75 0 0 0 12 18Z" />
          </svg>
          <span class="text-[10px] leading-[1.5] text-orange-300/90 tracking-[1.5px] whitespace-nowrap">愿望单排名</span>
          <b
            class="ml-auto font-display text-[22px] font-black leading-none text-orange-400 whitespace-nowrap"
          >{{ row.wishlist ? `#${row.wishlist}` : '—' }}</b>
        </div>
      </div>
    </div>

    <!-- 游戏类型 / 发售时间：一排两个 -->
    <div class="grid grid-cols-2 gap-2.5 py-1.5 px-0.5 border-b border-[rgba(71,85,105,0.45)]">
      <div class="stat flex flex-col gap-0.5 min-w-0">
        <span class="text-[10px] leading-[1.5] text-slate-400 tracking-[1.5px]">游戏类型</span><b
          class="text-[13px] leading-[1.5] font-semibold text-slate-200 whitespace-nowrap overflow-hidden text-ellipsis">{{
            row.genre || '—' }}</b>
      </div>
      <div
        class="stat flex flex-col gap-0.5 min-w-0 [&:not(:first-child)]:pl-3 [&:not(:first-child)]:border-l [&:not(:first-child)]:border-[rgba(71,85,105,0.45)]"
      >
        <span class="text-[10px] leading-[1.5] text-slate-400 tracking-[1.5px]">发售时间</span><b
          class="text-[13px] leading-[1.5] font-semibold text-slate-200 whitespace-nowrap overflow-hidden text-ellipsis">{{
            row.release || '—' }}</b>
      </div>
    </div>

    <!-- 开发商 / 发行商：弹性布局 8px 小字（无分隔线） -->
    <div class="mt-auto flex items-center justify-between gap-2.5 py-1.5 px-0.5">
      <div class="stat flex gap-0.5 min-w-0">
        <span class="text-[10px] leading-[1.5] text-slate-400 tracking-[1px]">开发商</span><b
          class="text-[10px] leading-[1.5] font-semibold text-slate-200 whitespace-nowrap overflow-hidden text-ellipsis">{{
            row.developer || '—' }}</b>
      </div>
      <div class="stat flex gap-0.5 min-w-0">
        <span class="text-[10px] leading-[1.5] text-slate-400 tracking-[1px]">发行商</span><b
          class="text-[10px] leading-[1.5] font-semibold text-slate-200 whitespace-nowrap overflow-hidden text-ellipsis">{{
            row.publisher || '—' }}</b>
      </div>
    </div>
  </article>
</template>
