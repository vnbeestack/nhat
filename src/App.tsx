import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { KIEU, MAU, NGANH, nhung, type Mau } from './mau'

const giam = () => matchMedia('(prefers-reduced-motion: reduce)').matches
/** Đổi giao diện kèm View Transitions; trình duyệt cũ thì đổi thẳng. */
function chuyen(lam: () => void) {
  if (!document.startViewTransition || giam()) return lam()
  document.startViewTransition(() => flushSync(lam))
}
const docLuu = (): string[] => {
  try { return JSON.parse(localStorage.getItem('nhat-luu') ?? '[]') } catch { return [] }
}
const khong = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase()
const slugTuUrl = () => location.hash.match(/^#\/mau\/(.+)$/)?.[1] ?? null

export function App() {
  const [nganh, datNganh] = useState('')
  const [kieu, datKieu] = useState('')
  const [tim, datTim] = useState('')
  const [chiLuu, datChiLuu] = useState(false)
  const [luu, datLuu] = useState<string[]>(docLuu)
  const [mo, datMo] = useState<string | null>(slugTuUrl)

  useEffect(() => {
    const f = () => chuyen(() => datMo(slugTuUrl()))
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])

  const doiLuu = useCallback((s: string) => {
    datLuu((cu) => {
      const moi = cu.includes(s) ? cu.filter((x) => x !== s) : [...cu, s]
      try { localStorage.setItem('nhat-luu', JSON.stringify(moi)) } catch { /* trình duyệt chặn lưu thì chỉ nhớ trong phiên này */ }
      return moi
    })
  }, [])

  const ds = useMemo(() => {
    const q = khong(tim.trim())
    return MAU.filter((m) =>
      (!nganh || m.nganh.includes(nganh)) && (!kieu || m.kieu.includes(kieu)) && (!chiLuu || luu.includes(m.slug)) &&
      (!q || khong([m.ten, m.tomtat, m.hop, m.nguon, ...m.nganh, ...m.kieu, ...m.kythuat].join(' ')).includes(q)))
  }, [nganh, kieu, tim, chiLuu, luu])

  const xoaLoc = () => chuyen(() => { datNganh(''); datKieu(''); datTim(''); datChiLuu(false) })
  const dangLoc = !!(nganh || kieu || tim || chiLuu)
  const mauMo = MAU.find((m) => m.slug === mo)

  return (
    <>
      <div inert={!!mauMo}>
        <header className="dau">
          <div className="hang-dau">
            <strong>Nhặt</strong>
            <label className="tim">
              <span className="an">Tìm mẫu</span>
              <input type="search" value={tim} onChange={(e) => datTim(e.target.value)} placeholder="Tìm: bánh, bảng tính, cuộn…" />
            </label>
            <button className="chu" aria-pressed={chiLuu} onClick={() => chuyen(() => datChiLuu(!chiLuu))}>Đã lưu ({luu.length})</button>
          </div>
          <h1>
            Tôi làm web cho ngành{' '}
            <Chon nhan="Ngành" giatri={nganh} dat={(v) => chuyen(() => datNganh(v))} ds={NGANH} tatca="nào cũng được" />
            , muốn một trang{' '}
            <Chon nhan="Kiểu trang" giatri={kieu} dat={(v) => chuyen(() => datKieu(v))} ds={KIEU} tatca="lạ mắt" />.
          </h1>
          <p className="kq" aria-live="polite">
            {ds.length ? `Có ${ds.length} mẫu chạy thật. Bấm để dùng thử, tải mã về nếu thích.` : 'Chưa có mẫu nào khớp.'}
            {dangLoc && <button className="chu" onClick={xoaLoc}>Xem lại tất cả</button>}
            {ds.length > 1 && <button className="chu" onClick={() => { location.hash = '/mau/' + ds[(Math.random() * ds.length) | 0].slug }}>Mở đại một mẫu</button>}
          </p>
        </header>
        <main className="luoi">
          {ds.map((m) => <The key={m.slug} m={m} luu={luu.includes(m.slug)} doiLuu={doiLuu} />)}
        </main>
        <footer className="chan">
          Mọi tên quán, công ty và số điện thoại trong các mẫu đều là bịa ra để minh hoạ.
        </footer>
      </div>
      {mauMo && <Xem key={mauMo.slug} m={mauMo} ds={ds.some((x) => x.slug === mauMo.slug) ? ds : MAU} luu={luu.includes(mauMo.slug)} doiLuu={doiLuu} />}
    </>
  )
}

function Chon(p: { nhan: string; giatri: string; dat: (v: string) => void; ds: string[]; tatca: string }) {
  return (
    <select aria-label={p.nhan} value={p.giatri} onChange={(e) => p.dat(e.target.value)}>
      <option value="">{p.tatca}</option>
      {p.ds.map((x) => <option key={x} value={x}>{x.charAt(0).toLowerCase() + x.slice(1)}</option>)}
    </select>
  )
}

function The({ m, luu, doiLuu }: { m: Mau; luu: boolean; doiLuu: (s: string) => void }) {
  return (
    <article className="the" style={{ viewTransitionName: 'the-' + m.slug }}>
      <a href={'#/mau/' + m.slug} aria-label={'Dùng thử mẫu ' + m.ten}>
        <span className="khung" style={{ background: m.mau }}>
          {m.anh ? <img src={m.anh} alt="" loading="lazy" width="1280" height="800" /> : <SongThu m={m} />}
        </span>
      </a>
      <div className="mota">
        <h2>{m.ten}</h2>
        <button className="chu" aria-pressed={luu} aria-label={(luu ? 'Bỏ lưu ' : 'Lưu ') + m.ten} onClick={() => doiLuu(m.slug)}>{luu ? 'Đã lưu' : 'Lưu'}</button>
        <p>{m.tomtat}</p>
      </div>
    </article>
  )
}

/** Mẫu mới chưa chụp ảnh: hiện luôn trang thật, thu nhỏ. */
function SongThu({ m }: { m: Mau }) {
  const o = useRef<HTMLSpanElement>(null)
  const [html, dat] = useState('')
  const [tl, datTl] = useState(0.5)
  useEffect(() => {
    const el = o.current!
    const r = new ResizeObserver(() => datTl(el.clientWidth / 1280))
    const i = new IntersectionObserver(([e]) => { if (e.isIntersecting) { m.tai().then((h) => dat(nhung(h))); i.disconnect() } }, { rootMargin: '200px' })
    r.observe(el); i.observe(el)
    return () => { r.disconnect(); i.disconnect() }
  }, [m])
  return <span ref={o} className="song">{html && <iframe title="" tabIndex={-1} sandbox="allow-scripts" srcDoc={html} style={{ transform: `scale(${tl})` }} />}</span>
}

const CO = [['Máy tính', 0], ['Máy tính bảng', 820], ['Điện thoại', 390]] as const

function Xem({ m, ds, luu, doiLuu }: { m: Mau; ds: Mau[]; luu: boolean; doiLuu: (s: string) => void }) {
  const [html, dat] = useState('')
  const [co, datCo] = useState(0)
  const [tin, datTin] = useState('')
  const hop = useRef<HTMLDialogElement>(null)
  const i = ds.findIndex((x) => x.slug === m.slug)
  const toi = (d: number) => '#/mau/' + ds[(i + d + ds.length) % ds.length].slug

  useEffect(() => { m.tai().then(dat) }, [m])
  useEffect(() => {
    const d = hop.current!
    d.showModal()
    return () => d.close()
  }, [])
  const dong = () => { location.hash = '/' }
  const taiVe = () => {
    const u = URL.createObjectURL(new Blob([html], { type: 'text/html' }))
    const a = Object.assign(document.createElement('a'), { href: u, download: m.slug + '.html' })
    a.click()
    setTimeout(() => URL.revokeObjectURL(u), 5000)
    datTin('Đã tải ' + m.slug + '.html')
  }
  const chep = async () => {
    try { await navigator.clipboard.writeText(html); datTin('Đã chép mã HTML') } catch { datTin('Trình duyệt không cho chép. Hãy dùng nút Tải HTML.') }
  }

  return (
    <dialog ref={hop} className="xem" aria-label={'Mẫu ' + m.ten} onCancel={(e) => { e.preventDefault(); dong() }}>
      <div className="san">
        <div className="may" style={{ maxWidth: co || undefined, background: m.mau }}>
          {html && <iframe title={'Mẫu ' + m.ten} sandbox="allow-scripts allow-forms allow-popups allow-modals" allow="autoplay; clipboard-write" srcDoc={nhung(html)} />}
        </div>
      </div>
      <aside>
        <div className="dk">
          <button className="chinh" onClick={dong}>Đóng</button>
          <a className="chu" href={toi(-1)}>Mẫu trước</a>
          <a className="chu" href={toi(1)}>Mẫu sau</a>
        </div>
        <div className="noi">
          <h2>{m.ten}</h2>
          <p className="lon">{m.tomtat}</p>
          <h3>Ý tưởng đến từ đâu</h3><p>{m.nguon}</p>
          <h3>Hợp với</h3><p>{m.hop}</p>
          <h3>Kỹ thuật</h3><ul>{m.kythuat.map((k) => <li key={k}>{k}</li>)}</ul>
        </div>
        <fieldset className="co">
          <legend className="an">Xem trên</legend>
          {CO.map(([t, w]) => <label key={t}><input type="radio" name="co" checked={co === w} onChange={() => datCo(w)} />{t}</label>)}
        </fieldset>
        <div className="dk">
          <button className="chinh" onClick={taiVe} disabled={!html}>Tải HTML</button>
          <button className="chu" onClick={chep}>Chép mã</button>
          <button className="chu" aria-pressed={luu} onClick={() => doiLuu(m.slug)}>{luu ? 'Đã lưu' : 'Lưu'}</button>
        </div>
        <p className="tin" role="status">{tin}</p>
      </aside>
    </dialog>
  )
}
