import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { DEPARTMENTS, DEPT_COLORS } from '../data/config'
import { createProduct, deleteProduct, updateProduct, ui } from '../store/slices'
import { formatDzd } from '../utils/format'
import { CloseIcon, EditIcon, PlusIcon, TrashIcon } from './Icons'

const EMPTY = { name: '', brand: '', description: '', price: '', oldPrice: '', category: DEPARTMENTS[0], imageUrl: '', stock: '' }
const toForm = (p) => ({ name: p.name, brand: p.brand || '', description: p.description, price: String(p.price), oldPrice: p.oldPrice ? String(p.oldPrice) : '', category: p.category, imageUrl: p.imageUrl, stock: String(p.stock) })

function ProductForm({ product, onDone }) {
  const dispatch = useDispatch()
  const isNew = !product
  const [form, setForm] = useState(product ? toForm(product) : EMPTY)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const field = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) })

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const r = await dispatch(isNew ? createProduct(form) : updateProduct({ id: product.id, data: form }))
    setBusy(false)
    const ok = isNew ? createProduct.fulfilled.match(r) : updateProduct.fulfilled.match(r)
    if (ok) {
      dispatch(ui.showToast(isNew ? 'Product created' : 'Product updated'))
      onDone()
    } else setError(r.payload || { message: r.error?.message || 'Something went wrong' })
  }

  return (
    <form className="form" onSubmit={submit}>
      <label>Name<input required maxLength={120} {...field('name')} /></label>
      <div className="form-row">
        <label>Brand<input {...field('brand')} /></label>
        <label>Department
          <select {...field('category')}>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}</select>
        </label>
      </div>
      <div className="form-row three">
        <label>Price (DA)<input type="number" required min="0" step="1" inputMode="numeric" {...field('price')} /></label>
        <label>Old price (optional)<input type="number" min="0" step="1" inputMode="numeric" {...field('oldPrice')} /></label>
        <label>Stock<input type="number" required min="0" step="1" inputMode="numeric" {...field('stock')} /></label>
      </div>
      <label>Image link<input type="url" required placeholder="https://..." {...field('imageUrl')} /></label>
      <label>Description<textarea required rows={4} maxLength={2000} {...field('description')} /></label>
      {error && (
        <div className="form-error" role="alert">
          <strong>{error.message}</strong>
          {error.details?.length > 0 && <ul>{error.details.map((d) => <li key={d}>{d}</li>)}</ul>}
        </div>
      )}
      <div className="form-actions">
        <button className="btn gold" type="submit" disabled={busy}>{busy ? 'Saving…' : isNew ? 'Create product' : 'Save changes'}</button>
        <button className="btn" type="button" onClick={onDone} disabled={busy}>Cancel</button>
      </div>
    </form>
  )
}

export default function AdminPanel() {
  const dispatch = useDispatch()
  const open = useSelector((s) => s.ui.adminOpen)
  const token = useSelector((s) => s.auth.token)
  const user = useSelector((s) => s.auth.user)
  const products = useSelector((s) => s.products.items)
  const [editing, setEditing] = useState(null) // null = the list, 'new' = add form, or a product = edit form
  const [confirmId, setConfirmId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  // Only logged-in users can manage products. If the token goes away (log out, expired), close the panel.
  useEffect(() => { if (open && !token) dispatch(ui.closeAdmin()) }, [open, token, dispatch])
  useEffect(() => { if (!open) { setEditing(null); setConfirmId(null) } }, [open])
  if (!open || !token) return null

  const remove = async (p) => {
    setDeletingId(p.id)
    const r = await dispatch(deleteProduct(p.id))
    setDeletingId(null)
    setConfirmId(null)
    dispatch(ui.showToast(deleteProduct.fulfilled.match(r) ? `${p.name} deleted` : r.payload?.message || 'Could not delete the product'))
  }

  const title = editing === null ? `Manage products (${products.length})` : editing === 'new' ? 'Add a product' : 'Edit product'

  return (
    <div className="overlay center" onClick={() => dispatch(ui.closePanels())}>
      <div className="panel-card admin-card" role="dialog" aria-modal="true" aria-label="Manage products" onClick={(e) => e.stopPropagation()}>
        <header className="panel-head">
          <div>
            <h2>{title}</h2>
            <p className="muted">Signed in as {user?.email}</p>
          </div>
          <button className="icon-btn" onClick={() => dispatch(ui.closePanels())} aria-label="Close"><CloseIcon /></button>
        </header>
        <div className="panel-body">
          {editing !== null ? (
            <ProductForm key={editing === 'new' ? 'new' : editing.id} product={editing === 'new' ? null : editing} onDone={() => setEditing(null)} />
          ) : (
            <>
              <button className="btn gold small add-btn" onClick={() => setEditing('new')}><PlusIcon /> Add product</button>
              {products.length === 0 && <p className="muted">There are no products yet.</p>}
              <ul className="admin-list">
                {products.map((p) => (
                  <li key={p.id} className="admin-row" style={{ '--dept': DEPT_COLORS[p.category] }}>
                    <img src={p.thumbnail} alt="" />
                    <div className="admin-info">
                      <strong>{p.brand ? `${p.brand} ${p.title}` : p.title}</strong>
                      <p className="muted"><i className="dot" style={{ background: DEPT_COLORS[p.category] }} /> {p.category} · {formatDzd(p.price)} · {p.stock} in stock</p>
                    </div>
                    <div className="admin-actions">
                      <button className="icon-btn" onClick={() => setEditing(p)} aria-label={`Edit ${p.title}`} title="Edit"><EditIcon /></button>
                      {confirmId === p.id ? (
                        <>
                          <button className="btn small danger" disabled={deletingId === p.id} onClick={() => remove(p)}>{deletingId === p.id ? 'Deleting…' : 'Confirm delete'}</button>
                          <button className="link" onClick={() => setConfirmId(null)} disabled={deletingId === p.id}>Cancel</button>
                        </>
                      ) : (
                        <button className="icon-btn" onClick={() => setConfirmId(p.id)} aria-label={`Delete ${p.title}`} title="Delete"><TrashIcon /></button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
