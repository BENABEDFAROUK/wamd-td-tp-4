import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchProducts, ui } from './store/slices'
import Header from './components/Header'
import Hero from './components/Hero'
import Collections from './components/Collections'
import Shop from './components/Shop'
import Modal from './components/Modal'
import AuthModal from './components/AuthModal'
import AdminPanel from './components/AdminPanel'
import { CartDrawer, FavoritesDrawer } from './components/Drawers'
import Toast from './components/Toast'
import Footer from './components/Footer'

export default function App() {
  const dispatch = useDispatch()
  const theme = useSelector((s) => s.ui.theme)
  const overlay = useSelector((s) => s.ui.cartOpen || s.ui.favoritesOpen || s.ui.filtersOpen || s.ui.authOpen || s.ui.adminOpen || s.ui.productId !== null)

  useEffect(() => { dispatch(fetchProducts()) }, [dispatch]) // load the catalogue from the API once
  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  useEffect(() => { document.body.style.overflow = overlay ? 'hidden' : '' }, [overlay])
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      dispatch(ui.closePanels())
      dispatch(ui.closeProduct())
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dispatch])

  return (
    <>
      <Header />
      <main>
        <Hero />
        <Collections />
        <Shop />
      </main>
      <Footer />
      <Modal />
      <AuthModal />
      <AdminPanel />
      <CartDrawer />
      <FavoritesDrawer />
      <Toast />
    </>
  )
}
