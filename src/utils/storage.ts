import type { BasicInfo, GameRow } from '../types'

const STORAGE_KEY = 'xlb-month-state-v1'

export interface PersistState {
  basic: BasicInfo
  rows: GameRow[]
}

export function loadState(): PersistState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as PersistState) : null
  } catch {
    return null
  }
}

export function saveState(state: PersistState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // localStorage 可能因 base64 图片超限而失败，静默忽略
  }
}
