import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { ui } from '../store/slices'

export default function Toast() {
  const dispatch = useDispatch()
  const toast = useSelector((s) => s.ui.toast)
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => dispatch(ui.hideToast()), 3200)
    return () => clearTimeout(t)
  }, [toast, dispatch])
  if (!toast) return null
  return <div className="toast" role="status" key={toast.id}>{toast.message}</div>
}
