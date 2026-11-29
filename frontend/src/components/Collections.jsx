import { useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { DEPARTMENTS, DEPT_COLORS } from '../data/config'
import { ui } from '../store/slices'

export default function Collections() {
  const dispatch = useDispatch()
  const products = useSelector((st) => st.products.items)
  const tiles = useMemo(() => DEPARTMENTS.map((name) => {
    const list = products.filter((p) => p.category === name)
    const best = [...list].sort((a, b) => b.rating - a.rating)[0]
    return { name, count: list.length, img: best?.thumbnail }
  }), [products])
  if (products.length === 0) return null
  return (
    <section className="wrap collections" aria-label="Departments">
      <h2>Find your device</h2>
      <div className="tiles">
        {tiles.map((t) => (
          <button key={t.name} className="tile" style={{ '--dept': DEPT_COLORS[t.name] }}
            onClick={() => { dispatch(ui.setDept(t.name)); document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' }) }}>
            {t.img && <img src={t.img} alt="" loading="lazy" />}
            <h3>{t.name}</h3>
            <span>{t.count} products</span>
          </button>
        ))}
      </div>
    </section>
  )
}
