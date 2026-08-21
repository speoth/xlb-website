/**
 * 解析 Google Sheets / Excel 复制出来的 TSV（Tab 分隔）文本
 * 返回二维字符串数组：行 x 列
 */
export function parseTSV(text: string): string[][] {
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n')
  // 去掉末尾空行
  while (lines.length && lines[lines.length - 1] === '') lines.pop()
  return lines.map((line) => line.split('\t'))
}

/** 解析后的单元格：文本 + 可选图片 */
export interface PasteCell {
  text: string
  img?: string
}

/**
 * 解析剪贴板中的 HTML 表格（腾讯文档 / Google Sheets 复制时图片仅存在于 HTML 格式中）
 * 返回行 x 列 的单元格数组，单元格内 <img> 的 src 提取到 img 字段
 */
export function parseHtmlTable(html: string): PasteCell[][] {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const table = doc.querySelector('table')
  if (!table) return []

  return Array.from(table.querySelectorAll('tr')).map((tr) =>
    Array.from(tr.querySelectorAll('td, th')).map((td) => {
      const img = td.querySelector('img')
      let src = img?.getAttribute('src') || ''
      // 部分平台懒加载：图片地址在 data-src / data-original
      if (!src && img) {
        src =
          img.getAttribute('data-src') ||
          img.getAttribute('data-original') ||
          img.getAttribute('data-lazy-src') ||
          ''
      }
      return {
        text: (td.textContent || '').replace(/[\t\r\n]+/g, ' ').trim(),
        img: src || undefined,
      }
    }),
  )
}

/** 一行数据是否全空 */
export function isRowEmpty(row: object): boolean {
  return Object.values(row).every((v) => !v || (typeof v === 'string' && v.trim() === ''))
}
