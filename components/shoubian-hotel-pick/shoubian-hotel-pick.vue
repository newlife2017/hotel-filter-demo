<template>
  <view class="hp">
    <view class="hp-panel">
      <view v-for="group in groups" :key="group.key" class="hp-row">
        <text class="hp-label">{{ group.title }}</text>
        <view class="hp-options">
          <button v-for="o in group.options" :key="o.index" class="hp-option" :class="{ on: o.active }"
            :aria-pressed="o.active" @tap="choose(group.key, o.value)">{{ o.label }}</button>
        </view>
      </view>
    </view>
    <view class="hp-head">
      <text>符合条件 {{ results.matched.length }} / {{ hotels.length }} 家</text>
      <button class="hp-clear" @tap="clear">清空条件</button>
    </view>
    <view v-if="!results.matched.length" class="hp-empty">{{ hotels.length ? '没有合适的报价，试试放宽条件。' : '还没有酒店数据。' }}</view>
    <view v-for="item in results.matched" :key="item.id" class="hp-card">
      <view class="hp-side">
        <text class="hp-name">{{ item.name }}</text>
        <text class="hp-muted">距{{ origin }} {{ item.distance }}</text>
        <text class="hp-plan">{{ item.winner.name }}</text>
      </view>
      <view class="hp-end">
        <text class="hp-price">{{ item.winner.price }}<text class="hp-unit"> /晚</text></text>
        <button class="hp-action" @tap="selectOffer(item)">选这间</button>
      </view>
    </view>
    <view v-if="results.excluded.length" class="hp-more">
      <button class="hp-switch" @tap="expanded = !expanded">{{ expanded ? '收起' : '查看' }}未入选原因 · {{ results.excluded.length }} 家 {{ expanded ? '−' : '＋' }}</button>
      <view v-if="expanded">
        <view v-for="item in results.excluded" :key="item.id" class="hp-ex">
          <text class="hp-name">{{ item.name }}</text>
          <text class="hp-muted">{{ item.reason }}</text>
          <view v-for="o in item.offers" :key="o.id" class="hp-line">
            <text>{{ o.name }}　{{ o.price }}</text><text>{{ o.reasons.join('、') }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>
<script setup>
import { computed, ref } from 'vue'
import { defaults, fields, normalize, pickHotels } from './lib/pick.js'
const props = defineProps({
  modelValue: { type: Object, default: () => ({}) },
  hotels: { type: Array, required: true },
  origin: { type: String, default: '起点' }
})
const emit = defineEmits(['update:modelValue', 'change', 'select'])
const expanded = ref(false)
const groups = computed(() => fields(props.modelValue))
const results = computed(() => pickHotels(props.hotels, props.modelValue))
function change(q) {
  const value = normalize(q)
  emit('update:modelValue', value)
  emit('change', value)
}
function choose(key, value) {
  change({ ...props.modelValue, [key]: value })
}
function clear() { change(defaults) }
function selectOffer(item) {
  emit('select', { hotelId: item.id, offerId: item.winner.id, cents: item.winner.cents })
}
</script>
<style scoped>
.hp{color:#182e2b;font-size:14px;line-height:1.5;text-align:left}
.hp button{padding:0;margin:0;line-height:1.5;border:none;font-size:13px;background:transparent;border-radius:9px;color:inherit}
.hp button::after{border:0}
.hp-panel,.hp-card,.hp-more,.hp-empty{padding:12px;background:white;border-radius:16px}
.hp-row,.hp-options,.hp-head,.hp-card,.hp-line{display:flex;align-items:center;gap:6px}
.hp-row+.hp-row{margin-top:8px}
.hp-label{min-width:32px;color:#59706c;font-size:13px}
.hp-options{flex:1;flex-wrap:wrap;gap:4px}
.hp button.hp-option{padding:7px 8px;background:#f2f5f3;white-space:nowrap}
.hp button.on,.hp button.hp-action{background:#075e50;color:#fff}
.hp-head,.hp-card,.hp-line{justify-content:space-between}
.hp-head{padding:16px 2px 10px;font-weight:650;font-size:16px}
.hp button.hp-clear{color:#076453;font-weight:500;padding:3px}
.hp-card{margin-bottom:10px;padding:15px 16px;border:1px solid #dce6e1}
.hp-name{display:block;font-size:17px;font-weight:650;overflow-wrap:anywhere}
.hp-muted,.hp-unit{display:block;color:#5a706b;font-size:13px;font-weight:400}
.hp-unit{display:inline}
.hp-plan{display:inline-block;margin-top:10px;padding:3px 9px;background:#e3f5ed;color:#08584d;border-radius:6px;font-size:13px}
.hp-price{font-size:23px;font-weight:650;letter-spacing:-.5px;color:#b14220}
.hp-end{display:flex;flex-direction:column;align-items:flex-end;flex-shrink:0}
.hp button.hp-action{font-size:14px;padding:6px 15px;margin-top:5px}
.hp button.hp-switch{width:100%;text-align:left;font-size:14px;font-weight:600;padding:3px}
.hp-ex{margin-top:12px;border-top:1px solid #deebe7;padding:12px 2px}
.hp-line{font-size:13px;flex-wrap:wrap;margin-top:6px}
.hp-line text:last-child{color:#9c451d}
.hp-empty{margin-bottom:10px}
@media(max-width:380px){.hp button.hp-option{font-size:12px;padding:8px 6px}.hp-label{font-size:12px;min-width:26px}.hp-panel{padding:10px}}
</style>
