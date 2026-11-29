import { useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { DEPARTMENTS, DEPT_COLORS, SORTS } from '../data/config'
import { filterProducts } from '../store/selectors'
import { addToCart, fetchProducts, toggleFavorite, ui } from '../store/slices'
import { discountOf, formatDzd, fullName } from '../utils/format'
import { CloseIcon, FilterIcon, HeartIcon, Stars } from './Icons'

function Card({ product: p }) {
  const dispatch = useDispatch()
  const saved = useSelector((s) => s.favorites.includes(p.id))
  const discount = discountOf(p)
  const soldOut = p.stock === 0
  return (
    <article className="card" style={{ '--dept': DEPT_COLORS[p.category] }}>
      <div className="card-media">
        <button className="card-open" onClick={() => dispatch(ui.openProduct(p.id))} aria-label={`View ${fullName(p)}`}>
          <img src={p.thumbnail} alt={fullName(p)} loading="lazy" />
        </button>
        {discount > 0 && <span className="tag">-{discount}%</span>}
        <button className={saved ? 'save saved' : 'save'} aria-pressed={saved} aria-label={saved ? 'Remove from favourites' : 'Save to favourites'}
          onClick={() => { dispatch(toggleFavorite(p.id)); dispatch(ui.showToast(saved ? 'Removed from favourites' : 'Saved to favourites')) }}>
          <HeartIcon filled={saved} />
        </button>
      </div>
      <div className="card-body">
        <p className="muted">{p.brand}</p>
        <h3>{p.title}</h3>
        <Stars rating={p.rating} reviews={p.reviews} />
        <div className="card-foot">
          <span className="price">{formatDzd(p.price)}{p.oldPrice && <s>{formatDzd(p.oldPrice)}</s>}</span>
          <button className="btn small" disabled={soldOut}
            onClick={() => { dispatch(addToCart({ product: p })); dispatch(ui.showToast(`${fullName(p)} added to your cart`)) }}>
            {soldOut ? 'Sold out' : 'Add to cart'}
          </button>
        </div>
      </div>
    </article>
  )
}

// Grey placeholder cards shown while the products are loading
const Skeleton = () => (
  <div className="grid" aria-busy="true" aria-label="Loading products">
    {Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton" />)}
  </div>
)

export default function Shop() {
  const dispatch = useDispatch()
  const state = useSelector((s) => s.ui)
  const products = useSelector((s) => s.products.items)
  const status = useSelector((s) => s.products.status)
  const loadError = useSelector((s) => s.products.error)
  const { search, dept, priceMin, priceMax, sort, filtersOpen } = state
  const list = useMemo(() => filterProducts(products, { search, dept, priceMin, priceMax, sort }), [products, search, dept, priceMin, priceMax, sort])
  const counts = useMemo(() => Object.fromEntries(DEPARTMENTS.map((d) => [d, products.filter((p) => p.category === d).length])), [products])
  const maxPrice = useMemo(() => Math.max(0, ...products.map((p) => p.price)), [products])
  const active = (dept !== 'All' ? 1 : 0) + (priceMin !== '' || priceMax !== '' ? 1 : 0)
  const noData = products.length === 0
  const loading = noData && status !== 'failed'

  // If the window grows back to desktop width, drop the slide-in panel state.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 961px)')
    const onChange = () => { if (mq.matches) dispatch(ui.closeFilters()) }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [dispatch])

  let body
  if (loading) body = <Skeleton />
  else if (noData && status === 'failed') {
    body = (
      <div className="empty" role="alert">
        <h3>We could not load the products</h3>
        <p>{loadError}</p>
        <button className="btn gold" onClick={() => dispatch(fetchProducts())}>Try again</button>
      </div>
    )
  } else if (noData) {
    body = (
      <div className="empty">
        <h3>No products yet</h3>
        <p>The store is empty. Log in and use "Manage products" to add the first one.</p>
      </div>
    )
  } else if (list.length === 0) {
    body = (
      <div className="empty">
        <h3>Nothing matches these filters</h3>
        <p>Try another department or a wider price range.</p>
        <button className="btn gold" onClick={() => dispatch(ui.resetFilters())}>Clear filters</button>
      </div>
    )
  } else body = <div className="grid">{list.map((p) => <Card key={p.id} product={p} />)}</div>

  return (
    <section className="wrap shop" id="collection">
      {filtersOpen && <div className="scrim" onClick={() => dispatch(ui.closeFilters())} />}
      <aside className={filtersOpen ? 'filters open' : 'filters'} id="filters" aria-label="Filters">
        <div className="filters-head">
          <h2>Filters</h2>
          <button className="icon-btn" onClick={() => dispatch(ui.closeFilters())} aria-label="Close filters"><CloseIcon /></button>
        </div>
        <h2>Departments</h2>
        <ul className="dept-list">
          {['All', ...DEPARTMENTS].map((d) => (
            <li key={d}>
              <button className={dept === d ? 'on' : ''} aria-pressed={dept === d} onClick={() => { dispatch(ui.setDept(d)); dispatch(ui.closeFilters()) }}>
                <em className="dname">{d !== 'All' && <i className="dot" style={{ background: DEPT_COLORS[d] }} />}{d}</em><span>{d === 'All' ? products.length : counts[d]}</span>
              </button>
            </li>
          ))}
        </ul>
        <h2>Price</h2>
        <div className="range">
          <label>Min<input inputMode="numeric" placeholder="0" value={priceMin} onChange={(e) => dispatch(ui.setPriceMin(e.target.value))} /></label>
          <label>Max<input inputMode="numeric" placeholder={String(maxPrice)} value={priceMax} onChange={(e) => dispatch(ui.setPriceMax(e.target.value))} /></label>
        </div>
        <p className="muted">Amounts in dinars (DA)</p>
        <button className="btn gold filters-done" onClick={() => dispatch(ui.closeFilters())}>Show {list.length} {list.length === 1 ? 'product' : 'products'}</button>
      </aside>

      <div className="results">
        <div className="results-bar">
          <div className="bar-left">
            <button className="filters-btn" onClick={() => dispatch(ui.openFilters())} aria-expanded={filtersOpen} aria-controls="filters">
              <FilterIcon /><span>Filters</span>{active > 0 && <b className="count inline">{active}</b>}
            </button>
            <p>{loading ? 'Loading products…' : <>{list.length} {list.length === 1 ? 'product' : 'products'}{dept !== 'All' && <> in {dept}</>}</>}</p>
          </div>
          <label className="sort">Sort
            <select value={sort} onChange={(e) => dispatch(ui.setSort(e.target.value))}>
              {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
        </div>
        {body}
      </div>
    </section>
  )
}
