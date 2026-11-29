import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { findProduct } from '../store/selectors'
import { addToCart, toggleFavorite, ui } from '../store/slices'
import { discountOf, formatDzd, fullName } from '../utils/format'
import { DEPT_COLORS } from '../data/config'
import { viewsThisWeek } from '../data/reviews'
import Reviews from './Reviews'
import { CloseIcon, HeartIcon, MinusIcon, PlusIcon, Stars } from './Icons'

function Details({ product: p }) {
  const dispatch = useDispatch()
  const [qty, setQty] = useState(1) // local state: only this modal cares
  const [img, setImg] = useState(0)
  const inCart = useSelector((s) => s.cart.items.find((i) => i.id === p.id)?.qty || 0)
  const saved = useSelector((s) => s.favorites.includes(p.id))
  const photos = p.images?.length ? p.images : [p.thumbnail]
  const d = discountOf(p)
  const stockText = p.stock === 0 ? 'Sold out' : p.stock < 5 ? `Only ${p.stock} left` : 'In stock'

  return (
    <div className="modal-card" style={{ '--dept': DEPT_COLORS[p.category] }} role="dialog" aria-modal="true" aria-label={fullName(p)} onClick={(e) => e.stopPropagation()}>
      <button className="icon-btn close" onClick={() => dispatch(ui.closeProduct())} aria-label="Close"><CloseIcon /></button>
      <div className="gallery">
        <div className="gallery-main"><img src={photos[img]} alt={fullName(p)} /></div>
        <div className="thumbs">
          {photos.map((src, i) => (
            <button key={src} className={i === img ? 'on' : ''} onClick={() => setImg(i)} aria-label={`Photo ${i + 1}`}><img src={src} alt="" /></button>
          ))}
        </div>
      </div>
      <div className="detail">
        <p className="muted">{p.brand}, {p.category}</p>
        <h2>{p.title}</h2>
        <Stars rating={p.rating} reviews={p.reviews} />
        <p className="muted views">Viewed {viewsThisWeek(p)} times this week</p>
        <p className="price big">{formatDzd(p.price)}{p.oldPrice && <s>{formatDzd(p.oldPrice)}</s>}{d > 0 && <span className="tag inline">Save {d}%</span>}</p>
        <p className="desc">{p.description}</p>
        <p className={p.stock < 5 ? 'stock low' : 'stock'}>{stockText}{inCart > 0 && <> · {inCart} in your cart</>}</p>
        <div className="buy">
          <div className="stepper">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease"><MinusIcon /></button>
            <span>{qty}</span>
            <button onClick={() => setQty((q) => Math.min(p.stock, q + 1))} aria-label="Increase"><PlusIcon /></button>
          </div>
          <button className="btn gold grow" disabled={p.stock === 0}
            onClick={() => { dispatch(addToCart({ product: p, qty })); dispatch(ui.showToast(`${qty} × ${fullName(p)} added to your cart`)); dispatch(ui.closeProduct()) }}>
            Add to cart
          </button>
          <button className={saved ? 'icon-btn framed saved' : 'icon-btn framed'} aria-pressed={saved} aria-label={saved ? 'Remove from favourites' : 'Save to favourites'}
            onClick={() => dispatch(toggleFavorite(p.id))}><HeartIcon filled={saved} /></button>
        </div>
        <ul className="perks"><li>Brand new, never used</li><li>Pay on delivery</li><li>48h delivery in Algiers and Oran</li><li>Easy returns within 7 days</li></ul>
      </div>
      <Reviews product={p} />
    </div>
  )
}

export default function Modal() {
  const dispatch = useDispatch()
  const id = useSelector((s) => s.ui.productId)
  const product = useSelector(findProduct(id))
  if (!product) return null
  return (
    <div className="overlay center" onClick={() => dispatch(ui.closeProduct())}>
      <Details key={product.id} product={product} />
    </div>
  )
}
