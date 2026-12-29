// npm run anh            →  chụp ảnh bìa cho mẫu chưa có ảnh
// npm run anh -- ga-cuoi →  chụp lại đúng mẫu đó
// Lần đầu cần: npx playwright install chromium
import { existsSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
const chi = process.argv.slice(2)
const ds = readdirSync('templates').filter((s) => existsSync(`templates/${s}/index.html`) && (chi.length ? chi.includes(s) : !existsSync(`templates/${s}/anh.webp`)))
if (!ds.length) { console.log('Mẫu nào cũng có ảnh rồi.'); process.exit() }
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined })
const trang = await b.newPage({ viewport: { width: 1280, height: 800 } })
const doi = await b.newPage()
for (const s of ds) {
  await trang.goto('file://' + resolve(`templates/${s}/index.html`))
  await trang.waitForTimeout(3500)
  const png = (await trang.screenshot()).toString('base64')
  // Nhờ chính trình duyệt đổi sang WebP cho nhẹ
  const webp = await doi.evaluate(async (d) => {
    const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode()
    const c = Object.assign(document.createElement('canvas'), { width: 1280, height: 800 }); c.getContext('2d').drawImage(i, 0, 0)
    return c.toDataURL('image/webp', 0.82).split(',')[1]
  }, png)
  writeFileSync(`templates/${s}/anh.webp`, Buffer.from(webp, 'base64'))
  console.log('Đã chụp', s)
}
await b.close()
