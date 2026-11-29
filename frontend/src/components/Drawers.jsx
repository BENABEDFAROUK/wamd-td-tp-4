import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD } from '../data/config'
import { cartSubtotal } from '../store/selectors'
import { addToCart, clearCart, clearFavorites, removeFromCart, setQty, toggleFavorite, ui } from '../store/slices'
import { formatDzd, fullName } from '../utils/format'
import { CloseIcon, MinusIcon, PlusIcon } from './Icons'

function Drawer({ open, title, children }) {
  const dispatch = useDispatch()
  if (!open) return null
  return (
    <div className="overlay" onClick={() => dispatch(ui.closePanels())}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <header><h2>{title}</h2><button className="icon-btn" onClick={() => dispatch(ui.closePanels())} aria-label="Close"><CloseIcon /></button></header>
        {children}
      </aside>
    </div>
  )
}

export function CartDrawer() {
  const dispatch = useDispatch()
  const open = useSelector((s) => s.ui.cartOpen)
  const items = useSelector((s) => s.cart.items)
  const subtotal = useSelector(cartSubtotal)
  const [form, setForm] = useState({ name: '', phone: '', wilaya: '' })
  const free = subtotal >= FREE_DELIVERY_THRESHOLD
  const delivery = items.length === 0 || free ? 0 : DELIVERY_FEE
  const remaining = FREE_DELIVERY_THRESHOLD - subtotal

  const submit = (e) => {
    e.preventDefault()
    dispatch(clearCart())
    dispatch(ui.closePanels())
    dispatch(ui.showToast(`Order placed, ${form.name.split(' ')[0]}. Pay ${formatDzd(subtotal + delivery)} on delivery to ${form.wilaya}.`))
    setForm({ name: '', phone: '', wilaya: '' })
  }
  const field = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }), required: true })

  return (
    <Drawer open={open} title={`Your cart (${items.reduce((n, i) => n + i.qty, 0)})`}>
      {items.length === 0 ? (
        <div className="drawer-empty"><p>Your cart is empty.</p><button className="btn gold" onClick={() => dispatch(ui.closePanels())}>Continue shopping</button></div>
      ) : (
        <>
          <div className="free-bar">
            <p>{free ? 'Delivery is free on this order.' : `Add ${formatDzd(remaining)} more for free delivery.`}</p>
            <div className="meter"><i style={{ width: `${Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100)}%` }} /></div>
          </div>
          <ul className="lines">
            {items.map((i) => (
              <li key={i.id}>
                <img src={i.thumbnail} alt="" />
                <div>
                  <h3>{fullName(i)}</h3>
                  <p className="muted">{formatDzd(i.price)}</p>
                  <div className="stepper sm">
                    <button onClick={() => dispatch(setQty({ id: i.id, qty: i.qty - 1 }))} aria-label="Decrease"><MinusIcon /></button>
                    <span>{i.qty}</span>
                    <button onClick={() => dispatch(setQty({ id: i.id, qty: i.qty + 1 }))} aria-label="Increase" disabled={i.qty >= i.stock}><PlusIcon /></button>
                  </div>
                </div>
                <div className="line-end"><strong>{formatDzd(i.price * i.qty)}</strong><button className="link" onClick={() => dispatch(removeFromCart(i.id))}>Remove</button></div>
              </li>
            ))}
          </ul>
          <form className="checkout" onSubmit={submit}>
            <dl>
              <div><dt>Subtotal</dt><dd>{formatDzd(subtotal)}</dd></div>
              <div><dt>Delivery</dt><dd>{delivery ? formatDzd(delivery) : 'Free'}</dd></div>
              <div className="total"><dt>Total, paid on delivery</dt><dd>{formatDzd(subtotal + delivery)}</dd></div>
            </dl>
            <input placeholder="Full name" autoComplete="name" {...field('name')} />
            <input placeholder="Phone, e.g. 0555 12 34 56" inputMode="tel" autoComplete="tel" pattern="0[5-7][0-9 ]{8,12}" title="An Algerian mobile number starting with 05, 06 or 07" {...field('phone')} />
            <input placeholder="Wilaya" list="wilayas" {...field('wilaya')} />
            <datalist id="wilayas">{['Alger', 'Oran', 'Constantine', 'Annaba', 'Blida', 'Sétif', 'Tizi Ouzou', 'Béjaïa', 'Batna', 'Tlemcen', 'Ouargla', 'Ghardaïa'].map((w) => <option key={w} value={w} />)}</datalist>
            <button className="btn gold" type="submit">Place order</button>
            <button className="link" type="button" onClick={() => dispatch(clearCart())}>Empty cart</button>
          </form>
        </>
      )}
    </Drawer>
  )
}

export function FavoritesDrawer() {
  const dispatch = useDispatch()
  const open = useSelector((s) => s.ui.favoritesOpen)
  const ids = useSelector((s) => s.favorites)
  const products = useSelector((s) => s.products.items)
  const saved = products.filter((p) => ids.includes(p.id))
  const moveAll = () => {
    saved.filter((p) => p.stock > 0).forEach((product) => dispatch(addToCart({ product })))
    dispatch(clearFavorites())
    dispatch(ui.openCart())
  }
  return (
    <Drawer open={open} title={`Favourites (${saved.length})`}>
      {saved.length === 0 ? (
        <div className="drawer-empty"><p>Tap the heart on any product to keep it here.</p><button className="btn gold" onClick={() => dispatch(ui.closePanels())}>Browse the shop</button></div>
      ) : (
        <>
          <ul className="lines">
            {saved.map((p) => (
              <li key={p.id}>
                <img src={p.thumbnail} alt="" />
                <div><h3>{fullName(p)}</h3><p className="muted">{formatDzd(p.price)}</p>
                  <button className="link" onClick={() => dispatch(ui.openProduct(p.id))}>View product</button></div>
                <div className="line-end"><button className="link" onClick={() => dispatch(toggleFavorite(p.id))}>Remove</button></div>
              </li>
            ))}
          </ul>
          <div className="checkout"><button className="btn gold" onClick={moveAll}>Move all to cart</button><button className="link" onClick={() => dispatch(clearFavorites())}>Clear favourites</button></div>
        </>
      )}
    </Drawer>
  )
}
