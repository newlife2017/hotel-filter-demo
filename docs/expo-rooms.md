# 展会订房要两间，为什么只剩一间的报价还会入选？

手边酒店的多酒店筛选示例按一间一晚找报价。会务组在微信里给两位同事各订一间，看到双床房还有库存，点进去却只能选一间。先核对本次要几间，再决定哪条报价有资格参与比价。

下面只试同一晚、同一酒店、同一报价订齐的情况。一个报价含双早，另一个不含早餐，两条库存不能直接加起来。

## 用两份早餐做一次回归测试

把代码存成项目根目录的 `expo-rooms.mjs`，用 Node.js 22.12 以上运行 `node expo-rooms.mjs`。

```js
import assert from 'node:assert/strict'
import { pickHotels } from './components/shoubian-hotel-pick/lib/pick.js'

const hotel = {
  id: 'expo', name: '会场店', metres: 800,
  offers: [
    { id: 'a', bed: 'twin', cents: 26800, breakfast: 2, stock: 1 },
    { id: 'b', bed: 'twin', cents: 27800, breakfast: 0, stock: 3 },
    { id: 'c', bed: 'twin', cents: 29800, breakfast: 2, stock: 2 }
  ]
}
function winner(count) {
  if (!Number.isSafeInteger(count) || count < 1) throw new RangeError('间数有误')
  const offers = hotel.offers.filter(o => Number.isSafeInteger(o.stock) && o.stock >= count)
  const options = { bed: 'twin', doubleBreakfast: true }
  return pickHotels([{ ...hotel, offers }], options).matched[0]?.winner.id
}
assert.equal(winner(1), 'a')
assert.equal(winner(2), 'c')
assert.equal(winner(3), undefined)
assert.throws(() => winner(0), RangeError)
console.log('4 项间数检查通过')
```

要两间时选中的是每间 298 元的 c。若先取最低价再检查间数，a 被淘汰后整家酒店也会消失。要三间时，库存够的 b 又没有早餐，所以没有合格报价。

这里为了演示在传参前过滤。要展示未入选原因，可以单独保留不足的报价及缺几间。涉及连住时，还得按同一房型和价计划核对每一晚。下单时由服务端再核价、扣库存。

[查看多酒店筛选示例](https://www.shoubianjiudian.com/tool/event-hotels/)
