# 多酒店筛选 · uni-app Vue 3

两个人去跑半马，想找一间低于 300 元的双床房，含两份早餐。河畔小筑的双床房 268 元，另一间 288 元含双早，为什么搜不到这家？

展开未入选原因就能看到，268 元的房间无早，含双早的是大床。手边酒店的 `shoubian-hotel-pick` 组件把床型、早餐、房价和库存放在同一条报价里核对。适合把多家酒店的当晚报价放到一个列表里，按条件选店。

![示例里的两种选法](docs/preview.png)

## 先试一遍

[在线试选赛事酒店](https://www.shoubianjiudian.com/tool/event-hotels/)，把早餐改成「不限」，看看哪一家排到了最前面。

用 HBuilderX 导入示例工程，运行到浏览器。选酒店用的是本地模拟报价，不需要登录、定位或地图密钥。试用时不用填写 AppID。要在微信开发者工具里看效果，请配置自己的小程序。

1. 默认双床、含双早、每晚低于 300 元。先看到湖堤酒店 298 元，再看到林荫里酒店 278 元。按距离排序，前者离起点更近。
2. 早餐改为「不限」，350 米外的河畔小筑排到第一，价格 268 元。点「选这间」，示例显示报价编号 `r1`。
3. 点「恢复示例」，把床型改成「大床」。河畔小筑这次显示 288 元，编号 `r2`。选中只通知父页面。
4. 再恢复示例，预算改为「低于250」。238 元的桥北旅店售罄，没有合适的酒店。清空条件能看到五家。

## 接进现有页面

把 `components/shoubian-hotel-pick` 整个目录放到项目的 `components` 下，保留内部的 `lib/pick.js`。CLI 工程放在 `src/components`。开启默认 easycom 后，把下面的示例放进页面。

```vue
<template>
  <shoubian-hotel-pick v-model="q" :hotels="hotels" origin="起点" @select="onSelect" />
</template>
<script setup>
import { ref } from 'vue'
const q = ref({ bed: 'twin', doubleBreakfast: true, under: 30000 })
const hotels = [
  { id: 'lake', name: '湖堤酒店', metres: 650, offers: [
    { id: 'l1', bed: 'twin', breakfast: 2, cents: 29800, stock: 2 },
    { id: 'l2', bed: 'king', breakfast: 1, cents: 22800, stock: 1 }
  ] }
]
function onSelect({ hotelId, offerId, cents }) {
  console.log(hotelId, offerId, cents) // lake l1 29800
}
</script>
```

## 数据与事件

| 属性或事件 | 用法 |
| --- | --- |
| `hotels` | 必填数组。一家酒店一项。用同一地区、同一晚、同一入住条件的公开报价。 |
| `origin` | 距离参照点的名称，默认「起点」。换到展馆时同时换每家店的米数。 |
| `v-model` | 筛选条件。用 `v-model` 接收更新，清空时回到不限条件、距离优先。 |
| `@change` | 点击筛选项或清空时传回完整条件。外部直接更新数据不会触发。 |
| `@select` | 传回 `{ hotelId, offerId, cents }`，同店的报价编号要与酒店编号一起使用。 |

酒店用非空字符串 `id`（列表内唯一）、`name`、距参照点的米数 `metres` 和报价数组 `offers`。每条报价用店内唯一的非空字符串 `id`、床型 `bed`（`twin` 双床或 `king` 大床）、早餐份数 `breakfast`、一间一晚的金额 `cents`（分）和剩余间数 `stock`。数值传非负安全整数，金额允许明确给出的零元。请先在自己的接口层校验并去重，缺少或重复编号会抛出 TypeError。

| 条件 | 取值 |
| --- | --- |
| `bed` | `'any'`、`'twin'`、`'king'` |
| `doubleBreakfast` | `true` 要求至少两份，默认 `false` |
| `under` | `null` 不限，可选 25000、30000、35000 分，均不含上限 |
| `near` | `true` 要求已知距离且不超过 1000 米，默认 `false` |
| `sort` | `'distance'` 或 `'price'`。先按所选项升序，相同再比另一项，仍相同保留输入顺序。 |

各条件只认表内值，没传或不支持的选项按该项默认值处理。未知距离在距离排序时放到最后。床型、早餐、金额或库存缺失的报价留在未通过的明细里。库存为零标记售罄。每家合格报价中只取最低价，同价保留第一条。

## 单独用筛选函数

```js
import { pickHotels } from './components/shoubian-hotel-pick/lib/pick.js'
import { hotels, opening } from './pages/index/sample.js'
const { matched, excluded } = pickHotels(hotels, opening)
console.log(matched.map(h => h.winner.id)) // ['l1', 't1']
console.log(excluded[0].offers.map(o => o.reasons)) // [['不含早餐'], ['是大床房']]
```

在示例根目录用 Node.js 22.23 运行 `node --test tests/*.test.mjs`。测试遍历 96 种条件组合，另查缺报价、距离边界、售罄和重复编号。H5 已在 Chrome 验证，微信小程序已编译，手机微信交互待验。

本示例只处理传入的一间一晚数据，未接真实酒店接口。库存变化时请替换列表，提交订单前由服务端重新核价、核库存。不要把内部协议价或其他用户的数据下发给前端。

本示例独立编写，MIT 许可仅覆盖包内的示例代码与配套文档，不含商业系统、商标或服务。
