<script setup lang="ts">
defineProps<{
  id: string
  title: string
  open: boolean
  hint?: string
  badge?: string
}>()
const emit = defineEmits<{ toggle: [] }>()
</script>

<template>
  <section class="panel overflow-hidden">
    <h2 class="m-0">
      <button
        :id="`${id}-head`"
        type="button"
        class="accordion-head w-full flex items-center gap-2.5 px-3.5 h-10 cursor-pointer select-none transition-colors duration-150 hover:bg-slate-800/50 active:bg-slate-800/70"
        :aria-expanded="open"
        :aria-controls="`${id}-panel`"
        @click="emit('toggle')"
      >
        <span class="panel-title shrink-0">{{ title }}</span>
        <span
          v-if="hint"
          class="hidden md:inline min-w-0 flex-1 font-mono text-[11px] text-slate-600 truncate"
        >{{ hint }}</span>
        <span
          v-if="badge"
          class="shrink-0 font-mono text-[10.5px] leading-none text-slate-500 border border-slate-800 rounded px-1.5 py-[3px]"
        >{{ badge }}</span>
        <svg
          class="chevron shrink-0 w-4 h-4 text-slate-500 transition-transform duration-200"
          :class="open ? 'rotate-180' : ''"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
    </h2>
    <div
      :id="`${id}-panel`"
      role="region"
      :aria-labelledby="`${id}-head`"
      class="grid transition-[grid-template-rows] duration-200 ease-out"
      :class="open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'"
    >
      <div class="min-h-0 overflow-hidden" :inert="!open">
        <div class="px-3.5 pb-3.5 pt-1">
          <slot />
        </div>
      </div>
    </div>
  </section>
</template>
