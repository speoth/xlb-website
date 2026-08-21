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

/** 基础信息 */
export interface BasicInfo {
  title: string // 图片标题
  period: string // 销量统计时段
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
