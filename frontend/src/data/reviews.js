// Sample reviews: generated deterministically from the product id, so each
// product always shows the same mix of praise and criticism. Not real customers.
const NAMES = ['Yacine B.', 'Amina K.', 'Rachid M.', 'Lynda S.', 'Karim T.', 'Nadia H.', 'Mehdi A.', 'Sarah Z.', 'Walid O.', 'Imane R.', 'Anis D.', 'Meriem L.', 'Sofiane G.', 'Katia N.']
const CITIES = ['Alger', 'Oran', 'Constantine', 'Annaba', 'Blida', 'Sétif', 'Tizi Ouzou', 'Béjaïa', 'Batna', 'Tlemcen']
const BANK = {
  5: [['Exactly what I hoped for', 'Works perfectly and arrived well packed in its original box. Delivery to {city} took two days.'], ['Worth every dinar', 'Great build quality and the screen is flawless. I have already recommended it to friends.'], ['Perfect gift', 'Bought it for a family member and they loved it. Arrived on time and sealed.'], ['Impressive', 'Better than I expected for this price. The photos are accurate.']],
  4: [['Very good, one small detail', 'Great product overall. The box was slightly dented but the item itself is perfect.'], ['Happy with it', 'Does everything it should. Five stars if delivery had been a day faster.'], ['Solid choice', 'Good quality at a fair price. Support answered my questions quickly.']],
  3: [['Okay, not amazing', 'Fine for the price but a bit different from the photos. It does the job.'], ['Average', 'Nothing wrong with it, nothing special either. Delivery was slower than promised.']],
  2: [['Below expectations', 'Performance is not what I expected for this price. Support replied, but it took several days.'], ['Not as described', 'The colour differs from the photos and there was a small scratch on the back on arrival.']],
  1: [['Disappointed', 'Arrived late and the box had already been opened. I would not order again.'], ['Not worth it', 'Started freezing after a week and I had to chase the seller for a reply.']],
}
const GOOD = { Phones: 'Fast, smooth and the battery lasts well.', Laptops: 'Quick to boot, great screen and the keyboard feels good.', Tablets: 'Bright display and it handles streaming and notes with ease.' }
const BAD = { Phones: 'It gets hot and the battery drains quickly.', Laptops: 'The fan gets loud under load and the battery is average.', Tablets: 'Apps can lag and the charging is slow.' }

const hash = (str) => { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } return h >>> 0 }
const rng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }

const weights = (rating) => [5, 4, 3, 2, 1].map((s) => Math.max(0.05, Math.exp(-((s - (Math.min(5, rating) + 0.4)) ** 2) / 1.1)))

export const viewsThisWeek = (p) => 60 + (hash(p.id) % 540)

export function distribution(p) {
  const w = weights(p.rating)
  const total = w.reduce((a, b) => a + b, 0)
  return [5, 4, 3, 2, 1].map((stars, i) => ({ stars, pct: Math.round((w[i] / total) * 100), count: Math.round((w[i] / total) * p.reviews) }))
}

export function makeReviews(p) {
  const rand = rng(hash(p.id))
  const w = weights(p.rating)
  const total = w.reduce((a, b) => a + b, 0)
  const pick = () => { let r = rand() * total; for (let i = 0; i < 5; i++) { r -= w[i]; if (r <= 0) return 5 - i } return 3 }
  const stars = Array.from({ length: 10 }, pick)
  if (p.rating >= 3 && !stars.some((s) => s <= 2)) stars[3] = 2
  if (p.rating >= 3 && !stars.some((s) => s === 5)) stars[0] = 5
  let offset = 2
  return stars.map((s, i) => {
    const [title, body] = BANK[s][Math.floor(rand() * BANK[s].length)]
    const city = CITIES[Math.floor(rand() * CITIES.length)]
    const extra = s >= 4 ? GOOD[p.category] : s <= 2 ? BAD[p.category] : ''
    offset += 3 + Math.floor(rand() * 18)
    const date = new Date(Date.UTC(2026, 10, 5) - offset * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
    return { id: `${p.id}-${i}`, name: NAMES[Math.floor(rand() * NAMES.length)], city, stars: s, title, body: `${body.replace('{city}', city)} ${extra}`.trim(), date, verified: rand() > 0.2, helpful: Math.floor(rand() * 26) }
  })
}
