import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pickHotels, normalize, fields, defaults, filters, money } from '../components/shoubian-hotel-pick/lib/pick.js'
import { opening, hotels } from '../pages/index/sample.js'

const ids = q => pickHotels(hotels, { ...opening, ...q }).matched.map(x => x.id)
const row = { id: '1', bed: 'twin', breakfast: 2, stock: 1, cents: 27000 }
const shop = { id: 'a', name: '甲', metres: 1000, offers: [row] }
const run = (o, h = {}, q = {}) => pickHotels([{...shop, offers: [{ ...row, ...o }], ...h}], { ...opening, ...q })

test('只显示符合条件的报价，不拿酒店起价代替', () => {
  assert.deepEqual(pickHotels(hotels, opening).matched.map(h => [h.id,h.winner.id,h.winner.cents]),
    [['lake','l1',29800], ['trees','t1',27800]])
})
test('两条各满足一半的报价不能拼成双床双早', () => {
  const r = pickHotels([hotels[0]], opening)
  assert.equal(r.matched.length, 0)
  assert.deepEqual(r.excluded[0].offers.map(o => o.reasons), [['不含早餐'], ['是大床房']])
})
test('放宽早餐后 268 元双床入选，保持双早换大床选中 288 元', () => {
  assert.deepEqual(ids({ doubleBreakfast: false }), ['river', 'lake', 'trees'])
  assert.deepEqual(ids({ bed: 'king' }), ['river', 'tower'])
  assert.equal(pickHotels(hotels,{...opening,bed:'king'}).matched[0].winner.cents,28800)
})
test('低于300不含整300，差一分可选', () => {
  assert.equal(run({cents:29999}).matched.length, 1)
  assert.equal(run({cents:30000}).matched.length, 0)
  assert.deepEqual(ids({under:35000}),['lake','bay','trees'])
})
test('库存为零与待核库存分开，未报价不能按零元处理', () => {
  assert.deepEqual(run({stock:0}).excluded[0].offers[0].reasons,['已售罄'])
  for (const invalid of [null,undefined,'',-1,NaN,Infinity,0.2,'2']) {
    assert.equal(run({stock:invalid}).excluded[0].reason,'库存待核')
    assert.equal(run({cents:invalid}).excluded[0].reason,'价格待核')
  }
  assert.equal(run({cents:0}).matched[0].winner.price,'¥0')
})
test('距离筛选含 1000 米，未知距离不入选，未启用时排末尾', () => {
  for (const d of [0,1000]) assert.equal(run({},{metres:d},{near:true}).matched.length,1)
  for (const d of [1001,null,-1,'250']) assert.equal(run({},{metres:d},{near:true}).matched.length,0)
  assert.equal(pickHotels([{...shop,metres:null},...hotels], opening).matched.at(-1).id, 'a')
  assert.deepEqual(ids({near:true}), ['lake'])
})
test('低价优先，等价等距保留输入顺序', () => {
  assert.deepEqual(ids({sort:'price'}),['trees','lake'])
  assert.deepEqual(pickHotels([shop,{...shop,id:'b'}],opening).matched.map(h=>h.id),['a','b'])
})
test('低价售罄不能盖住同店可选报价', () => {
  const offers = [{...row,id:'sell',stock:0,cents:13000}, row, {...row,id:'other',cents:28900}]
  assert.equal(run({}, {offers}).matched[0].winner.id,'1')
})
test('清空条件仍过滤售罄，无报价单列', () => {
  assert.equal(pickHotels(hotels).matched.length,5)
  assert.equal(run({},{offers:[]}).excluded[0].reason,'暂无报价')
  assert.deepEqual(pickHotels([]),{matched:[],excluded:[]})
  assert.deepEqual(ids({under:25000}),[])
})
test('拒绝重复标识和缺失店名', () => {
  for (const bad of [[shop,shop],[{...shop,offers:[row,row]}],[{...shop,name:''}],[{...shop,id:''}]]) {
    assert.throws(()=>pickHotels(bad),TypeError)
  }
})
test('早餐份数、金额格式、默认条件、选项状态', () => {
  assert.equal(run({breakfast:3}).matched.length,1)
  assert.equal(run({breakfast:1}).matched.length,0)
  assert.equal(run({breakfast:null}).matched.length,0)
  assert.equal(run({bed:'toString'}).matched.length,0)
  assert.deepEqual([0,20,27999,null].map(money),['¥0','¥0.20','¥279.99','待核价'])
  assert.deepEqual(normalize({bed:'other',under:300}),defaults)
  for(const f of fields(opening)) assert.equal(f.options.filter(o=>o.active).length,1)
})
test('遍历全部 96 种选法，逐店独立核对，保留原始数据', () => {
  const copy = JSON.stringify(hotels)
  const all = filters.reduce((prev,g)=>prev.flatMap(q=>g.options.map(o=>({...q,[g.key]:o[0]}))),[{}])
  assert.equal(all.length,96)
  for (const q of all) {
    const {matched,excluded} = pickHotels(hotels,q)
    assert.equal(new Set([...matched,...excluded].map(h=>h.id)).size,hotels.length)
    for(const h of hotels) {
      const rows = h.offers.filter(o=>(!q.near || h.metres<=1000) && (q.bed==='any' || q.bed===o.bed)
        && (q.under===null || o.cents<q.under) && o.stock>0 && (!q.doubleBreakfast || o.breakfast>=2))
      const got = matched.find(x=>x.id===h.id)
      assert.equal(got?.winner.cents,rows.length ? Math.min(...rows.map(x=>x.cents)) : undefined)
    }
  }
  assert.equal(JSON.stringify(hotels),copy)
})
