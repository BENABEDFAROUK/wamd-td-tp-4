import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { DEPT_COLORS } from '../data/config'
import { ui } from '../store/slices'
import { discountOf, formatDzd } from '../utils/format'

const INTERVAL = 2000 // ms between offers

// Best discounts first, one per department, then the next best to fill six slots.
function pickOffers(products) {
  const pool = products.filter((p) => p.stock > 0 && discountOf(p) > 0).sort((a, b) => discountOf(b) - discountOf(a))
  const seen = new Set()
  const offers = pool.filter((p) => !seen.has(p.category) && seen.add(p.category))
  pool.forEach((p) => { if (offers.length < 6 && !offers.includes(p)) offers.push(p) })
  return offers
}

const Chevron = ({ dir }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={dir === 'left' ? 'm15 6-6 6 6 6' : 'm9 6 6 6-6 6'} />
  </svg>
)

export default function Hero() {
  const dispatch = useDispatch()
  const products = useSelector((st) => st.products.items)
  const offers = useMemo(() => pickOffers(products), [products])
  const [idx, setIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const n = offers.length
  const half = Math.floor(n / 2)
  const still = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => { if (idx >= n) setIdx(0) }, [idx, n]) // the list can get shorter after a delete

  useEffect(() => {
    if (paused || still || n < 2) return
    const t = setTimeout(() => setIdx((i) => (i + 1) % n), INTERVAL)
    return () => clearTimeout(t)
  }, [idx, paused, still, n])

  // Position of slide i relative to the visible one; far slides jump without animating.
  const offsetOf = (i) => ((i - idx + n + half) % n) - half

  return (
    <section className="hero wrap" id="top">
      <div className="hero-copy">
        <h1>Tech that moves with you.</h1>
        <p>Phones, laptops and tablets from the brands you trust, brand new and delivered to your door in Algeria. You pay when it arrives.</p>
        <div className="hero-cta">
          <a className="btn gold" href="#collection">Shop all tech</a>
          <button className="btn ghost" onClick={() => { dispatch(ui.setDept('Phones')); document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' }) }}>See phones</button>
        </div>
      </div>
      {n > 0 && (
        <div className="offers" role="region" aria-roledescription="carousel" aria-label="Top offers"
          onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
          <div className="offers-stage">
            {offers.map((p, i) => {
              const off = offsetOf(i)
              return (
                <article key={p.id} className="offer" aria-hidden={off !== 0}
                  style={{ '--dept': DEPT_COLORS[p.category], transform: `translateX(${off * 100}%)`, transition: Math.abs(off) <= 1 ? undefined : 'none' }}>
                  <div className="offer-text">
                    <p className="offer-dept"><i className="dot" style={{ background: DEPT_COLORS[p.category] }} />{p.category}</p>
                    <p className="muted">{p.brand}</p>
                    <h3>{p.title}</h3>
                    <p className="offer-price">{formatDzd(p.price)}<s>{formatDzd(p.oldPrice)}</s></p>
                    <span className="save-pill">Save {discountOf(p)}%</span>
                    <button className="btn gold small" tabIndex={off === 0 ? 0 : -1} onClick={() => dispatch(ui.openProduct(p.id))}>View offer</button>
                  </div>
                  <img src={p.thumbnail} alt="" />
                </article>
              )
            })}
          </div>
          <div className="offers-nav">
            <button className="icon-btn" onClick={() => setIdx((i) => (i - 1 + n) % n)} aria-label="Previous offer"><Chevron dir="left" /></button>
            <div className="dots">
              {offers.map((p, i) => <button key={p.id} className={i === idx ? 'on' : ''} aria-label={`Show offer ${i + 1}`} aria-current={i === idx} onClick={() => setIdx(i)} />)}
            </div>
            <button className="icon-btn" onClick={() => setIdx((i) => (i + 1) % n)} aria-label="Next offer"><Chevron dir="right" /></button>
          </div>
        </div>
      )}
    </section>
  )
}
