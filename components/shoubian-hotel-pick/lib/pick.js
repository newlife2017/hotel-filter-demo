// 一间一晚。同一条报价要满足全部条件。金额用分，距离用米。
export const defaults = Object.freeze({
  bed: 'any', doubleBreakfast: false, under: null, near: false, sort: 'distance'
})
export const filters = [
  { key: 'bed', title: '床型', options: [['any', '不限'], ['twin', '双床'], ['king', '大床']] },
  { key: 'doubleBreakfast', title: '早餐', options: [[false, '不限'], [true, '含双早']] },
  { key: 'under', title: '每晚', options: [[null, '不限'], [25000, '低于250'], [30000, '低于300'], [35000, '低于350']] },
  { key: 'near', title: '距离', options: [[false, '不限'], [true, '1 公里内']] },
  { key: 'sort', title: '排序', options: [['distance', '距离优先'], ['price', '低价优先']] }
]

export function normalize(input = {}) {
  const result = {}
  for (const group of filters) {
    const value = input && input[group.key]
    result[group.key] = group.options.some(pair => pair[0] === value) ? value : defaults[group.key]
  }
  return result
}
export function fields(input) {
  const q = normalize(input)
  return filters.map(g => ({
    title: g.title, key: g.key,
    options: g.options.map(([value, label], index) =>
      ({ value, label, index, active: value === q[g.key] }))
  }))
}

const integer = value => Number.isSafeInteger(value) && value >= 0
const label = value => typeof value === 'string' && value.trim().length > 0
const beds = { twin: '双床', king: '大床' }
export function money(n) {
  if (!integer(n)) return '待核价'
  const fraction = n % 100
  return '¥' + Math.floor(n / 100) + (fraction ? '.' + String(fraction).padStart(2, '0') : '')
}
function assess(row, q) {
  const reasons = []
  const bed = ['twin', 'king'].includes(row.bed) ? beds[row.bed] : ''
  if (!bed) reasons.push('床型待核')
  else if (q.bed !== 'any' && row.bed !== q.bed) reasons.push('是' + bed + '房')
  if (!integer(row.breakfast)) reasons.push('早餐待核')
  else if (q.doubleBreakfast && row.breakfast < 2) reasons.push(row.breakfast ? '只含单早' : '不含早餐')
  if (!integer(row.cents)) reasons.push('价格待核')
  else if (q.under !== null && row.cents >= q.under) reasons.push('未低于' + money(q.under))
  if (!integer(row.stock)) reasons.push('库存待核')
  else if (!row.stock) reasons.push('已售罄')
  const meal = !integer(row.breakfast) ? '早餐待核' : ['无早', '单早', '双早'][row.breakfast] || row.breakfast + '份早'
  return {
    id: row.id, cents: row.cents, price: money(row.cents), name: (bed || '床型待核') + ' · ' + meal,
    reasons, eligible: !reasons.length
  }
}
function distinct(list, name) {
  if (!Array.isArray(list)) throw new TypeError(name + '必须是数组')
  const seen = new Set()
  for (const item of list) {
    if (!item || !label(item.id) || seen.has(item.id)) throw new TypeError(name + '的 id 须为不重复的非空字符串')
    seen.add(item.id)
  }
}

// 每家保留一条最便宜的合格报价。其余报价附原因，方便接口联调。
export function pickHotels(hotels, input) {
  const q = normalize(input)
  const matched = [], excluded = []
  distinct(hotels, '酒店')
  hotels.forEach((hotel, index) => {
    distinct(hotel.offers, '店内报价')
    if (!label(hotel.name)) throw new TypeError('酒店名称不能为空')
    const metres = integer(hotel.metres) ? hotel.metres : null
    const distance = metres == null ? '距离待核' : metres < 1000 ? metres + ' 米' : (metres / 1000) + ' 公里'
    const outside = q.near && (metres == null || metres > 1000)
    const offers = hotel.offers.map(o => assess(o, q))
    const best = offers.filter(o => o.eligible).reduce((prev, o) => !prev || o.cents < prev.cents ? o : prev, null)
    const winner = outside ? null : best
    const reason = outside ? (metres == null ? '距离待核' : '超过 1 公里')
      : !offers.length ? '暂无报价' : offers.length === 1 ? offers[0].reasons.join('、')
      : !best ? '没有一条报价同时满足条件' : ''
    const entry = { id: hotel.id, name: hotel.name, metres, distance, offers, winner, reason, index }
    if (winner) matched.push(entry)
    else excluded.push(entry)
  })
  matched.sort((a, b) => {
    const d = (a.metres ?? Infinity) - (b.metres ?? Infinity)
    const p = a.winner.cents - b.winner.cents
    return (q.sort === 'price' ? p || d : d || p) || a.index - b.index
  })
  return { matched, excluded }
}
