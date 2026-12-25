/**
 * 资金面（东方财富公开接口）：
 *   - 资金流日线解析与 5 日汇总
 *   - 个股 / 大盘 / 行业快照结构
 *   - 60 秒缓存与失败降级
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'

import { FundFlow, parseFlowKlines, summarizeFlow } from '../lib/fundflow.js'

const quiet = { info() {}, warn() {}, error() {} }

const klines = [
  '2026-12-22,120000000,1000,2000,3000,4000',
  '2026-12-23,80000000,1500,2500,3500,4500',
  '2026-12-24,-40000000,2000,3000,4000,5000',
  '2026-12-25,60000000,2500,3500,4500,5500',
  '2026-12-26,30000000,3000,4000,5000,6000',
]

test('parseFlowKlines 解析日期与五项资金', () => {
  const days = parseFlowKlines(klines)
  assert.equal(days.length, 5)
  assert.deepEqual(days[0], { date: '2026-12-22', main: 120000000, small: 1000, medium: 2000, big: 3000, super: 4000 })
  assert.equal(days[2].main, -40000000)
})

test('parseFlowKlines 跳过坏数据', () => {
  const days = parseFlowKlines(['bad', '2026-12-22,abc,1,2,3,4', '2026-12-23,1,2,3,4,5'])
  assert.equal(days.length, 1)
  assert.equal(parseFlowKlines(null).length, 0)
})

test('summarizeFlow 取最新一天 + 近 5 日合计', () => {
  const res = summarizeFlow(parseFlowKlines(klines))
  assert.equal(res.date, '2026-12-26')
  assert.equal(res.main, 30000000)
  assert.equal(res.main5, 120000000 + 80000000 - 40000000 + 60000000 + 30000000)
  assert.equal(res.super5, 4000 + 4500 + 5000 + 5500 + 6000)
  assert.equal(res.days, 5)
  assert.equal(summarizeFlow([]), null)
})

test('stock：取个股资金流与所属行业，并在 TTL 内复用缓存', async () => {
  const calls = []
  const flow = new FundFlow({
    logger: quiet,
    fetchJson: async (url) => {
      calls.push(url)
      if (url.includes('fflow')) return { data: { name: '贵州茅台', klines } }
      return { data: { f57: '600519', f58: '贵州茅台', f127: '酿酒行业' } }
    },
  })
  const res = await flow.stock('600519')
  assert.equal(res.code, '600519.SH')
  assert.equal(res.name, '贵州茅台')
  assert.equal(res.industry, '酿酒行业')
  assert.equal(res.secid, '1.600519')
  assert.equal(res.main, 30000000)
  assert.equal(calls.filter((u) => u.includes('fflow')).length, 1)
  assert.ok(calls.some((u) => u.includes('secid=1.600519')), '沪市个股 secid 用 1.')

  await flow.stock('600519')
  assert.equal(calls.length, 2, '第二次命中缓存，不应再请求')
})

test('cached：TTL 过期后重新加载，失败时降级为旧值', async () => {
  let failing = false
  let count = 0
  const flow = new FundFlow({
    logger: quiet,
    ttl: 0,
    fetchJson: async () => {
      count += 1
      if (failing) throw new Error('网络断了')
      return { data: { f58: '贵州茅台', f127: '酿酒行业', klines } }
    },
  })
  const first = await flow.stock('600519')
  assert.equal(first.name, '贵州茅台')
  const callsAfterFirst = count
  failing = true
  const second = await flow.stock('600519')
  assert.equal(count > callsAfterFirst, true, 'TTL 过期后确实重新请求了')
  assert.deepEqual(second, first, '失败时回落到旧值，而不是 null')
})

test('industries / industry：行业排行与去掉 Ⅱ/Ⅲ 后缀的匹配', async () => {
  const flow = new FundFlow({
    logger: quiet,
    fetchJson: async () => ({
      data: {
        total: 2,
        diff: [
          { f12: 'BK1', f14: '半导体Ⅱ', f62: 800000000, f184: 2.5, f66: 500000000, f69: 100000000 },
          { f12: 'BK2', f14: '银行', f62: -300000000, f184: -1.2, f66: -100000000, f69: 100000000 },
        ],
      },
    }),
  })
  const board = await flow.industries()
  assert.equal(board.total, 2)
  assert.equal(board.items[0].name, '半导体Ⅱ')
  assert.equal(board.items[0].rank, 1)
  assert.equal(board.items[1].main, -300000000)
  assert.equal(board.top.length, 2)
  assert.equal(board.bottom[0].name, '银行', 'bottom 按净流出从少到多反向排列')

  const matched = await flow.industry('半导体')
  assert.equal(matched.matched?.name, '半导体Ⅱ')
  const exact = await flow.industry('银行')
  assert.equal(exact.matched?.name, '银行')
  const none = await flow.industry('不存在的行业')
  assert.equal(none.matched, null)
})

test('snapshot：个股或大盘至少一路成功即 ok，并带 fetchedAt', async () => {
  const flow = new FundFlow({
    logger: quiet,
    fetchJson: async (url) => {
      if (url.includes('fflow')) {
        return { data: { name: '贵州茅台', klines: url.includes('1.000001') || url.includes('0.399001') ? klines.slice(-2) : klines } }
      }
      if (url.includes('clist')) return { data: { total: 1, diff: [{ f12: 'BK1', f14: '酿酒行业', f62: 100, f184: 1, f66: 50, f69: 20 }] } }
      return { data: { f58: '贵州茅台', f127: '酿酒行业' } }
    },
  })
  const snap = await flow.snapshot('600519')
  assert.equal(snap.ok, true)
  assert.equal(snap.stock.name, '贵州茅台')
  assert.ok(snap.market?.total, '应带大盘资金流合计')
  assert.equal(snap.industry?.matched?.name, '酿酒行业')
  assert.ok(snap.fetchedAt)
})