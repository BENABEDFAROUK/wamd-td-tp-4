import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { clearAuthError, loginUser, registerUser, ui } from '../store/slices'
import { CloseIcon } from './Icons'

const EMPTY = { name: '', email: '', password: '' }

export default function AuthModal() {
  const dispatch = useDispatch()
  const open = useSelector((s) => s.ui.authOpen)
  const { status, error } = useSelector((s) => s.auth)
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [form, setForm] = useState(EMPTY)
  const busy = status === 'loading'

  useEffect(() => { if (open) dispatch(clearAuthError()) }, [open, dispatch])
  if (!open) return null

  const switchTo = (m) => { setMode(m); dispatch(clearAuthError()) }
  const field = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) })

  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    if (mode === 'register') {
      const r = await dispatch(registerUser(form))
      if (registerUser.fulfilled.match(r)) {
        // go to the login tab with the email already filled in
        setMode('login')
        setForm({ ...EMPTY, email: form.email })
        dispatch(ui.showToast('Account created. You can log in now.'))
      }
    } else {
      const r = await dispatch(loginUser(form))
      if (loginUser.fulfilled.match(r)) {
        setForm(EMPTY)
        dispatch(ui.closePanels())
        dispatch(ui.showToast(`Welcome, ${r.payload.user.name.split(' ')[0]}`))
      }
    }
  }

  return (
    <div className="overlay center" onClick={() => dispatch(ui.closePanels())}>
      <div className="panel-card auth-card" role="dialog" aria-modal="true" aria-label="Log in or register" onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn close" onClick={() => dispatch(ui.closePanels())} aria-label="Close"><CloseIcon /></button>
        <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
        <div className="tabs" role="tablist">
          <button role="tab" type="button" aria-selected={mode === 'login'} className={mode === 'login' ? 'on' : ''} onClick={() => switchTo('login')}>Log in</button>
          <button role="tab" type="button" aria-selected={mode === 'register'} className={mode === 'register' ? 'on' : ''} onClick={() => switchTo('register')}>Register</button>
        </div>
        <form className="form" onSubmit={submit}>
          {mode === 'register' && <label>Full name<input autoComplete="name" required {...field('name')} /></label>}
          <label>Email<input type="email" autoComplete="email" required {...field('email')} /></label>
          <label>Password<input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={mode === 'register' ? 8 : undefined} {...field('password')} /></label>
          {mode === 'register' && <p className="muted">Use at least 8 characters.</p>}
          {error && (
            <div className="form-error" role="alert">
              <strong>{error.message}</strong>
              {error.details?.length > 0 && <ul>{error.details.map((d) => <li key={d}>{d}</li>)}</ul>}
            </div>
          )}
          <button className="btn gold" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}</button>
        </form>
      </div>
    </div>
  )
}
