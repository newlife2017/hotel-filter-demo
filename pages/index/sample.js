// 一场虚构的滨河半马。metres 为示例酒店到起点的距离，不使用设备定位。
export const opening = { bed: 'twin', doubleBreakfast: true, under: 30000, near: false, sort: 'distance' }
export const hotels = [
  { id: 'river', name: '河畔小筑', metres: 350, offers: [
    { id: 'r1', bed: 'twin', breakfast: 0, cents: 26800, stock: 3 },
    { id: 'r2', bed: 'king', breakfast: 2, cents: 28800, stock: 5 }
  ] },
  { id: 'lake', name: '湖堤酒店', metres: 650, offers: [
    { id: 'l1', bed: 'twin', breakfast: 2, cents: 29800, stock: 2 },
    { id: 'l2', bed: 'king', breakfast: 1, cents: 22800, stock: 1 }
  ] },
  { id: 'bay', name: '江湾公寓', metres: 900, offers: [
    { id: 'b1', bed: 'twin', breakfast: 2, cents: 30000, stock: 2 }
  ] },
  { id: 'bridge', name: '桥北旅店', metres: 1200, offers: [
    { id: 'n1', bed: 'twin', breakfast: 2, cents: 23800, stock: 0 }
  ] },
  { id: 'trees', name: '林荫里酒店', metres: 1600, offers: [
    { id: 't1', bed: 'twin', breakfast: 2, cents: 27800, stock: 4 }
  ] },
  { id: 'tower', name: '望塔客栈', metres: 2300, offers: [
    { id: 'w1', bed: 'king', breakfast: 2, cents: 25800, stock: 1 }
  ] }
]
