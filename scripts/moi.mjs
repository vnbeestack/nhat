// npm run moi -- "Tên mẫu"   →  tạo thư mục mẫu mới với file sẵn để điền
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
const ten = process.argv.slice(2).join(' ').trim()
if (!ten) { console.error('Cần tên mẫu. Ví dụ: npm run moi -- "Tiệm hoa trong hộp thư"'); process.exit(1) }
const slug = ten.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const d = `templates/${slug}`
if (existsSync(d)) { console.error(`Đã có thư mục ${d}. Hãy đặt tên khác.`); process.exit(1) }
mkdirSync(d, { recursive: true })
writeFileSync(`${d}/meta.json`, JSON.stringify({
  ten, tomtat: 'Một hai câu: khách thấy gì, làm được gì.', nganh: ['Bán hàng và thời trang'], kieu: ['Bấm vào là có chuyện'], mau: '#ffd166',
  nguon: 'Ý tưởng lấy từ đâu.', kythuat: ['Kỹ thuật chính'], hop: 'Hợp với ai.',
}, null, 2) + '\n')
writeFileSync(`${d}/index.html`, `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${ten.replace(/[<&]/g, '')}</title>
<style>body{margin:0;min-height:100dvh;display:grid;place-items:center;font:600 8vw/1.1 system-ui;background:#ffd166;color:#2b1a00}</style>
</head>
<body><h1>${ten.replace(/[<&]/g, '')}</h1></body>
</html>
`)
console.log(`Đã tạo ${d}/. Sửa index.html và meta.json, trang thư viện tự hiện mẫu này.`)
