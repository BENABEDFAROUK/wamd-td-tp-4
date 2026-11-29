import { useMemo, useState } from 'react'
import { distribution, makeReviews } from '../data/reviews'
import { Stars } from './Icons'

const FILTERS = { all: 'All reviews', good: 'Positive', bad: 'Critical' }

export default function Reviews({ product: p }) {
  const [filter, setFilter] = useState('all')
  const [shown, setShown] = useState(4)
  const all = useMemo(() => makeReviews(p), [p])
  const dist = useMemo(() => distribution(p), [p])
  const list = all.filter((r) => filter === 'all' || (filter === 'good' ? r.stars >= 4 : r.stars <= 3))

  return (
    <section className="reviews" aria-label="Customer reviews">
      <h3>Customer reviews</h3>
      <div className="summary">
        <div className="avg"><strong>{Number(p.rating).toFixed(1)}</strong><Stars rating={p.rating} /><p className="muted">{p.reviews} reviews</p></div>
        <div className="bars">
          {dist.map((d) => (
            <div className="bar" key={d.stars}><span>{d.stars} ★</span><i><b style={{ width: `${d.pct}%` }} /></i><span>{d.count}</span></div>
          ))}
        </div>
      </div>
      <div className="chips">
        {Object.entries(FILTERS).map(([k, label]) => (
          <button key={k} className={filter === k ? 'on' : ''} aria-pressed={filter === k} onClick={() => { setFilter(k); setShown(4) }}>{label}</button>
        ))}
      </div>
      <ul>
        {list.slice(0, shown).map((r) => (
          <li className="review" key={r.id}>
            <span className="avatar" aria-hidden="true">{r.name[0]}</span>
            <div>
              <div className="who"><strong>{r.name}</strong>{r.verified && <span className="verified">Verified purchase</span>}<small>{r.city} · {r.date}</small></div>
              <Stars rating={r.stars} />
              <h4>{r.title}</h4>
              <p>{r.body}</p>
              <small>{r.helpful} people found this helpful</small>
            </div>
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="muted">No reviews in this group.</p>}
      {shown < list.length && <button className="btn small more" onClick={() => setShown((n) => n + 4)}>Show more reviews</button>}
    </section>
  )
}
