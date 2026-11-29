import { useDispatch } from 'react-redux'
import { DEPARTMENTS, STORE_NAME } from '../data/config'
import { ui } from '../store/slices'
import { LogoX } from './Icons'

export default function Footer() {
  const dispatch = useDispatch()
  return (
    <footer className="site-footer">
      <div className="wrap foot-row">
        <div><p className="wordmark sm" aria-label={STORE_NAME}><LogoX size={30} /><span>PHONE X</span></p><p className="muted">Phones, laptops and tablets from the brands you trust, delivered across Algeria. You pay when it arrives.</p><p className="muted">Every product we sell is brand new. We never sell used items.</p></div>
        <nav aria-label="Departments">
          {DEPARTMENTS.map((d) => (
            <a key={d} href="#collection" onClick={() => dispatch(ui.setDept(d))}>{d}</a>
          ))}
        </nav>
      </div>
      <p className="wrap legal">© 2026 {STORE_NAME}.</p>
    </footer>
  )
}
