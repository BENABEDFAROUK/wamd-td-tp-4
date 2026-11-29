const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
export const SearchIcon = () => <svg {...base}><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4-4" /></svg>
export const HeartIcon = ({ filled }) => <svg {...base} fill={filled ? 'currentColor' : 'none'}><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.600-7 10-7 10Z" /></svg>
export const BagIcon = () => <svg {...base}><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
export const SunIcon = () => <svg {...base}><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400" /></svg>
export const MoonIcon = () => <svg {...base}><path d="M20 14.500A8 8 0 0 1 9.500 4 8 8 0 1 0 20 14.500Z" /></svg>
export const FilterIcon = () => <svg {...base}><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></svg>
export const CloseIcon = () => <svg {...base}><path d="M6 6l12 12M18 6 6 18" /></svg>
export const PlusIcon = () => <svg {...base} width={16} height={16}><path d="M12 5v14M5 12h14" /></svg>
export const MinusIcon = () => <svg {...base} width={16} height={16}><path d="M5 12h14" /></svg>
export const LogoX = ({ size = 34 }) => (
  <svg className="logo-o" width={Math.round(size * 0.74)} height={size} viewBox="6 1 28 38" aria-hidden="true">
    <defs>
      <linearGradient id="nanoX" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#7dd3fc" /><stop offset=".55" stopColor="#3b82f6" /><stop offset="1" stopColor="#6366f1" />
      </linearGradient>
    </defs>
    <rect x="9" y="3" width="22" height="34" rx="6" fill="none" stroke="url(#nanoX)" strokeWidth="3" />
    <path d="M15.500 14.500l9 11M24.500 14.500l-9 11" fill="none" stroke="url(#nanoX)" strokeWidth="3.200" strokeLinecap="round" />
    <path d="M17 6.500h6" stroke="url(#nanoX)" strokeWidth="1.600" strokeLinecap="round" />
  </svg>
)
export const Mark = () => <svg width="26" height="26" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M7 27V15a9 9 0 0 1 18 0v12" /><path d="M12 27V16a4 4 0 0 1 8 0v11" /></svg>
export const Stars = ({ rating, reviews }) => (
  <span className="stars" aria-label={`${rating} out of 5, ${reviews} reviews`}>
    <span aria-hidden="true">{'★'.repeat(Math.round(rating))}<i>{'★'.repeat(5 - Math.round(rating))}</i></span>
    {reviews !== undefined && <small>({reviews})</small>}
  </span>
)
export const UserIcon = () => <svg {...base}><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 4-6 8-6s8 2 8 6" /></svg>
export const LogoutIcon = () => <svg {...base}><path d="M9 4H5v16h4" /><path d="m16 8 4 4-4 4M20 12H10" /></svg>
export const BoxIcon = () => <svg {...base}><path d="m3 7 9-4 9 4-9 4-9-4Z" /><path d="M3 7v10l9 4 9-4V7M12 11v10" /></svg>
export const EditIcon = () => <svg {...base}><path d="M4 20h4L19 9l-4-4L4 16v4Z" /><path d="m13.5 6.5 4 4" /></svg>
export const TrashIcon = () => <svg {...base}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
