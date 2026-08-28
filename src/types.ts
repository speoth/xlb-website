/** 表格一行数据 */
export interface GameRow {
  name: string // 游戏名称
  cover: string // 游戏封面（URL 或 base64）
  release: string // 发售时间
  price: string // 国区价格
  reviews: string // ST评论
  studio: string // 制作工作室
  publisher: string // 发行公司
  sales: string // 销量区间
}

/** 月度即将发售热门游戏一行数据 */
export interface UpcomingGameRow {
  name: string // 游戏名称
  cover: string // 游戏封面（URL 或 base64）
  release: string // 发售时间
  developer: string // 开发商
  publisher: string // 发行商
  genre: string // 游戏类型
  wishlist: string // 愿望单排名（重点强调）
}

export const emptyUpcomingRow = (): UpcomingGameRow => ({
  name: '',
  cover: '',
  release: '',
  developer: '',
  publisher: '',
  genre: '',
  wishlist: '',
})

/** 即将发售列元信息（顺序即表头顺序） */
export const UPCOMING_COLUMNS_META: { key: keyof UpcomingGameRow; label: string }[] = [
  { key: 'name', label: '游戏名称' },
  { key: 'cover', label: '游戏封面' },
  { key: 'release', label: '发售时间' },
  { key: 'developer', label: '开发商' },
  { key: 'publisher', label: '发行商' },
  { key: 'genre', label: '游戏类型' },
  { key: 'wishlist', label: '愿望单排名' },
]

/** 基础信息 */
export interface BasicInfo {
  title: string // 图片标题
  period: string // 统计时段
}

export const emptyRow = (): GameRow => ({
  name: '',
  cover: '',
  release: '',
  price: '',
  reviews: '',
  studio: '',
  publisher: '',
  sales: '',
})

/** 列元信息（顺序即表头顺序） */
export const COLUMNS_META: { key: keyof GameRow; label: string }[] = [
  { key: 'name', label: '游戏名称' },
  { key: 'cover', label: '游戏封面' },
  { key: 'release', label: '发售时间' },
  { key: 'price', label: '国区价格' },
  { key: 'reviews', label: 'ST评论' },
  { key: 'studio', label: '制作工作室' },
  { key: 'publisher', label: '发行公司' },
  { key: 'sales', label: '销量区间' },
]

/* ---------- 页签（tab） ---------- */

/** 页签 ID */
export type TabId = 'sales' | 'upcoming'

/** 销量盘点页签状态 */
export interface SalesTabState {
  basic: BasicInfo
  rows: GameRow[]
}

/** 月度即将发售页签状态 */
export interface UpcomingTabState {
  basic: BasicInfo
  rows: UpcomingGameRow[]
}

/** 页签默认值（数据相互独立） */
export const emptySalesTab = (): SalesTabState => ({
  basic: { title: '7月热门国产游戏销量盘点', period: '7月1日-8月15日' },
  rows: [emptyRow()],
})

export const emptyUpcomingTab = (): UpcomingTabState => ({
  basic: { title: '月度即将发售热门游戏', period: '本月' },
  rows: [emptyUpcomingRow()],
})
