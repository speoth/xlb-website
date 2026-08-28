import type {
  BasicInfo,
  GameRow,
  SalesTabState,
  TabId,
  UpcomingGameRow,
  UpcomingTabState,
} from '../types'
import { emptyRow, emptySalesTab, emptyUpcomingRow, emptyUpcomingTab } from '../types'

const STORAGE_KEY = 'xlb-month-state-v1'

export interface PersistState {
  activeTab: TabId
  sales: SalesTabState
  upcoming: UpcomingTabState
}

/** 旧版（v1）存档形态：{ basic, rows } 单页签 */
interface LegacyState {
  basic?: BasicInfo
  rows?: GameRow[]
}

export function loadState(): PersistState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw) as Partial<PersistState> & LegacyState

    // 旧版存档 { basic, rows } → 迁移为「销量盘点」页签
    const sales: SalesTabState = data.sales
      ? {
          basic: data.sales.basic ?? emptySalesTab().basic,
          rows: data.sales.rows?.length ? data.sales.rows : [emptyRow()],
        }
      : {
          basic: data.basic ?? emptySalesTab().basic,
          rows: data.rows?.length ? data.rows : [emptyRow()],
        }

    const upcoming: UpcomingTabState = data.upcoming
      ? {
          basic: data.upcoming.basic ?? emptyUpcomingTab().basic,
          rows: data.upcoming.rows?.length ? data.upcoming.rows : [emptyUpcomingRow()],
        }
      : emptyUpcomingTab()

    return {
      activeTab: data.activeTab === 'upcoming' ? 'upcoming' : 'sales',
      sales,
      upcoming,
    }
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
