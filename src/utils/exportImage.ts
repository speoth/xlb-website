import { snapdom } from '@zumer/snapdom'


/**
 * 将指定 DOM 节点导出为 PNG 图片下载
 * 1. 外部 http(s) 图片先 fetch 转 data URL，规避 canvas 跨域污染
 * 2. snapdom 以 2x 高清渲染（scale=2 + dpr=1，精确对应原 html2canvas scale:2）
 * 3. embedFonts 内联实际用到的 @font-face 子集，保证思源黑体在导出图里不变形
 */
export async function exportAsImage(el: HTMLElement, fileName: string): Promise<void> {
  const imgs = Array.from(el.querySelectorAll('img'))
  const originals = imgs.map((img) => img.src)

  // 外部图片转 data URL
  await Promise.all(
    imgs.map(async (img, i) => {
      if (!/^https?:/i.test(img.src)) return
      try {
        const resp = await fetch(img.src, { mode: 'cors' })
        if (!resp.ok) return
        const blob = await resp.blob()
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const fr = new FileReader()
          fr.onload = () => resolve(fr.result as string)
          fr.onerror = () => reject(new Error('read failed'))
          fr.readAsDataURL(blob)
        })
        img.src = dataUrl
      } catch {
        // 保持原样，snapdom 内置按 dataURL 内联失败时走 fallback
      }
    }),
  )

  try {
    const result = await snapdom(el, {
      scale: 2,
      dpr: 1,
      backgroundColor: '#0f1117',
      embedFonts: true,
    })
    const canvas = await result.toCanvas()
    const a = document.createElement('a')
    a.download = `${fileName || 'export'}.png`
    a.href = canvas.toDataURL('image/png')
    a.click()
  } finally {
    imgs.forEach((img, i) => {
      img.src = originals[i]
    })
  }
}
