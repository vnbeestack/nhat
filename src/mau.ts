// Tự gom mọi thư mục trong /templates. Thêm một thư mục là có thêm một mẫu, không phải sửa file này.
export type Mau = {
  slug: string
  ten: string
  tomtat: string
  nganh: string[]
  kieu: string[]
  nguon: string
  kythuat: string[]
  hop: string
  mau: string
  thutu?: number
  anh?: string
  tai: () => Promise<string>
}

const metas = import.meta.glob<Omit<Mau, 'slug' | 'anh' | 'tai'>>('/templates/*/meta.json', { eager: true, import: 'default' })
const htmls = import.meta.glob<string>('/templates/*/index.html', { query: '?raw', import: 'default' })
const anhs = import.meta.glob<string>('/templates/*/anh.webp', { eager: true, query: '?url', import: 'default' })

export const MAU: Mau[] = Object.entries(metas)
  .map(([p, m]) => {
    const goc = p.replace('meta.json', '')
    return { ...m, slug: p.split('/')[2], anh: anhs[goc + 'anh.webp'], tai: htmls[goc + 'index.html'] }
  })
  .filter((m) => m.tai)
  .sort((a, b) => (a.thutu ?? 999) - (b.thutu ?? 999) || a.ten.localeCompare(b.ten, 'vi'))

const gom = (k: 'nganh' | 'kieu') => [...new Set(MAU.flatMap((m) => m[k]))].sort((a, b) => a.localeCompare(b, 'vi'))
export const NGANH = gom('nganh')
export const KIEU = gom('kieu')

// Trong iframe srcdoc, liên kết "#muc" sẽ nhảy ra trang cha. Đoạn này giữ nó cuộn bên trong mẫu.
const NEO = `<script>addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented)return;e.preventDefault();const t=document.getElementById(a.getAttribute('href').slice(1));t&&t.scrollIntoView({behavior:'smooth'})})</` + `script>`
export const nhung = (html: string) => (html.includes('</body>') ? html.replace('</body>', NEO + '</body>') : html + NEO)
