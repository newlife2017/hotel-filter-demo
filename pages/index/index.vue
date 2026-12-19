<template>
  <view class="demo">
    <view class="banner">
      <text class="caption">滨河半马　/　模拟赛事</text>
      <view class="title">赛前一晚，住哪家？</view>
      <text class="note">6 家示例酒店 · 1 间 1 晚 · 距离以起点为准</text>
      <view class="stripe"></view>
    </view>
    <view class="demo-actions">
      <text>试试把早餐改为「不限」</text>
      <button class="restart" @tap="reset">恢复示例</button>
    </view>
    <shoubian-hotel-pick v-model="query" :hotels="hotels" @select="show" />
    <view class="foot">仅演示筛选和选中报价，不会预订或扣款。</view>
  </view>
</template>
<script setup>
import { ref } from 'vue'
import { hotels, opening } from './sample.js'
import { money } from '../../components/shoubian-hotel-pick/lib/pick.js'
const query = ref({ ...opening })
function reset() { query.value = { ...opening } }
function show({ hotelId, offerId, cents }) {
  const hotel = hotels.find(h => h.id === hotelId)
  uni.showModal({ title: hotel.name, content: '已选报价 ' + offerId + '，一晚 ' + money(cents) + '。这是模拟数据，未提交订单。', showCancel: false, confirmText: '知道了' })
}
</script>
<style>
page{background:#f1f5f3}
.demo{max-width:540px;margin:auto;padding:16px 12px 28px;font-family:-apple-system,"PingFang SC",sans-serif}
.banner{background:#064f45;color:white;padding:18px 18px 20px;border-radius:18px;position:relative;overflow:hidden}
.caption{font-size:13px;color:#ddf688;font-weight:600}
.title{font-size:25px;font-weight:700;margin:6px 0}
.note,.foot{font-size:13px;color:#d4ede6}
.stripe{height:5px;position:absolute;bottom:0;left:0;right:0;background:repeating-linear-gradient(-50deg,#d7f773 0 14px,transparent 14px 24px)}
.demo-actions{display:flex;align-items:center;justify-content:space-between;padding:12px 4px;color:#526d67;font-size:13px}
.restart{margin:0;padding:2px 4px;font-size:13px;color:#075e50;line-height:1.8;background:transparent}
.restart::after{border:none}
.foot{text-align:center;margin-top:20px;color:#536a65}
</style>
