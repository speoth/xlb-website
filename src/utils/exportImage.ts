import html2canvas from 'html2canvas'


const fixStyle = document.createElement("style");
document.head.appendChild(fixStyle);
if (fixStyle.sheet) {
  fixStyle.sheet.insertRule(
    "body > div:last-child img { display: inline-block !important; }"
  );
}


/**
 * 将指定 DOM 节点导出为 PNG 图片下载
 * 1. 外部 http(s) 图片先 fetch 转 data URL，规避 canvas 跨域污染
 * 2. html2canvas 以 2x 高清渲染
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
        // 保持原样，html2canvas 尝试 useCORS
      }
    }),
  )

  try {
    const canvas = await html2canvas(el, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#0f1117',
      logging: false,
      windowWidth: el.scrollWidth,
    })
    const a = document.createElement('a')
    a.download = `${fileName || 'export'}.png`
    a.href = canvas.toDataURL('image/png')
    a.click()

    fixStyle.remove();
  } finally {
    imgs.forEach((img, i) => {
      img.src = originals[i]
    })
  }
}
