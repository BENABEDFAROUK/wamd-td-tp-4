export const formatDzd = (n) => new Intl.NumberFormat('fr-FR').format(n).replace(/[\u202f\u00a0]/g, ' ') + ' DA'
export const fullName = (p) => [p.brand, p.title].filter(Boolean).join(' ')
export const discountOf = (p) => (p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0)
