import { useDispatch, useSelector } from 'react-redux'
import { STORE_NAME } from '../data/config'
import { cartCount } from '../store/selectors'
import { logout, ui } from '../store/slices'
import { BagIcon, BoxIcon, HeartIcon, LogoutIcon, LogoX, MoonIcon, SearchIcon, SunIcon, UserIcon } from './Icons'

export default function Header() {
  const dispatch = useDispatch()
  const search = useSelector((s) => s.ui.search)
  const theme = useSelector((s) => s.ui.theme)
  const count = useSelector(cartCount)
  const favs = useSelector((s) => s.favorites.length)
  const token = useSelector((s) => s.auth.token)
  const user = useSelector((s) => s.auth.user)

  const doLogout = () => {
    dispatch(logout())
    dispatch(ui.closePanels())
    dispatch(ui.showToast('You are logged out'))
  }

  return (
    <>
      <p className="topbar">Brand new tech only. Pay on delivery across the 69 wilayas.</p>
      <header className="site-header">
      <div className="wrap header-row">
        <label className="search">
          <SearchIcon />
          <input type="search" placeholder="Search phones, laptops, tablets" value={search}
            onChange={(e) => { dispatch(ui.setSearch(e.target.value)); if (e.target.value) document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' }) }} />
        </label>
        <a className="wordmark" href="#top" aria-label={`${STORE_NAME} home`}><LogoX size={38} /><span>PHONE X</span></a>
        <div className="actions">
          {user && <span className="hello">Hi, {user.name.split(' ')[0]}</span>}
          <button className="icon-btn" onClick={() => dispatch(ui.toggleTheme())} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
          <button className="icon-btn" onClick={() => dispatch(ui.openFavorites())} aria-label={`Favourites, ${favs} saved`}>
            <HeartIcon filled={favs > 0} />{favs > 0 && <b className="count">{favs}</b>}
          </button>
          <button className="icon-btn" onClick={() => dispatch(ui.openCart())} aria-label={`Cart, ${count} items`}>
            <BagIcon />{count > 0 && <b className="count">{count}</b>}
          </button>
          {token ? (
            <>
              <button className="icon-btn" onClick={() => dispatch(ui.openAdmin())} aria-label="Manage products" title="Manage products"><BoxIcon /></button>
              <button className="icon-btn" onClick={doLogout} aria-label="Log out" title="Log out"><LogoutIcon /></button>
            </>
          ) : (
            <button className="icon-btn" onClick={() => dispatch(ui.openAuth())} aria-label="Log in or register" title="Log in or register"><UserIcon /></button>
          )}
        </div>
      </div>
      </header>
    </>
  )
}
