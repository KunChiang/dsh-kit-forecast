/**
 * 贵金属：
 *   - 新浪 hf_/nf_ 两种格式的字段解析（价格/昨收/涨跌/时间/日期）
 *   - 停牌或缺失的品种保留结构，价格置 null
 *   - MetalsFeed 的短缓存、并发合并与失败降级
 *   - /metals 返回四条报价 + 金银比；上游全挂时仍然 200
 */
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

import { MetalsFeed, goldSilverRatio, parseFuturesKline, parseMetals } from '../lib/metals.js'
import { createServer, normalizeConfig, resolvePaths } from '../lib/index.js'

const quiet = { info() {}, warn() {}, error() {} }

// 2026-12-04 10:32 的真实响应（去掉换行，保持原字段顺序）
const SINA_TEXT = [
  'var hq_str_hf_XAU="3718.91,3733.270,3718.91,3719.26,3754.16,3718.10,10:32:00,3733.27,3735.00,0,0,0,2026-12-04,伦敦金（现货黄金）";',
  'var hq_str_hf_XAG="45.23,45.904,45.23,45.29,46.09,45.20,10:32:00,45.90,45.95,0,0,0,2026-12-04,伦敦银（现货白银）";',
  'var hq_str_nf_AU0="黄金连续,103242,806.500,812.320,799.080,0.000,799.380,799.400,799.400,0.000,785.500,2,3,165745.000,342069,沪,黄金,2026-12-04,1";',
  'var hq_str_nf_AG0="白银连续,103242,11088.000,11157.000,10755.000,0.000,10763.000,10764.000,10764.000,0.000,10625.000,21,1,303666.000,1007051,沪,白银,2026-12-04,2";',
].join('\n')

test('解析外盘现货：价格/昨收/涨跌/时间', () => {
  const items = parseMetals(SINA_TEXT)
  assert.equal(items.length, 4)
  const [xau, xag] = items
  assert.equal(xau.key, 'xau')
  assert.equal(xau.price, 3718.91)
  assert.equal(xau.prevClose, 3733.27)
  assert.equal(xau.open, 3735)
  assert.equal(xau.high, 3754.16)
  assert.equal(xau.low, 3718.1)
  assert.equal(xau.time, '10:32')
  assert.equal(xau.date, '2026-12-04')
  assert.equal(xau.unit, '美元/盎司')
  assert.equal(xau.digits, 2)
  assert.equal(Math.round(xau.changePercent * 100) / 100, -0.38)
  assert.equal(Math.round(xau.change * 100) / 100, -14.36)

  assert.equal(xag.price, 45.23)
  assert.equal(xag.prevClose, 45.904)
  assert.equal(xag.group, 'spot')
})

test('解析内盘期货：HHMMSS 时间与元/克、元/千克单位', () => {
  const items = parseMetals(SINA_TEXT)
  const au = items.find((item) => item.key === 'au0')
  const ag = items.find((item) => item.key === 'ag0')
  assert.equal(au.price, 799.4)
  assert.equal(au.prevClose, 785.5)
  assert.equal(au.open, 806.5)
  assert.equal(au.high, 812.32)
  assert.equal(au.low, 799.08)
  assert.equal(au.time, '10:32')
  assert.equal(au.date, '2026-12-04')
  assert.equal(au.volume, 342069)
  assert.equal(au.openInterest, 165745)
  assert.equal(au.group, 'futures')
  assert.equal(au.digits, 2)
  assert.equal(Math.round(au.changePercent * 100) / 100, 1.77)

  assert.equal(ag.price, 10764)
  assert.equal(ag.unit, '元/千克')
  assert.equal(ag.digits, 0)
})

test('停牌/缺失品种只丢价格，不丢结构', () => {
  const items = parseMetals('var hq_str_hf_XAU="";')
  assert.equal(items.length, 4)
  assert.equal(items[0].price, null)
  assert.equal(items[0].change, null)
  assert.equal(items[0].changePercent, null)
  assert.equal(goldSilverRatio(items), null)
  assert.equal(parseMetals('').length, 4)
})

test('金银比 = 伦敦金 ÷ 伦敦银', () => {
  const items = parseMetals(SINA_TEXT)
  // 3718.91 / 45.23 ≈ 82.22
  assert.equal(goldSilverRatio(items), 82.22)
})

test('MetalsFeed 在缓存窗口内不重复请求，force 会绕过缓存', async () => {
  let calls = 0
  let now = 1_000_000
  const feed = new MetalsFeed({
    fetchText: async () => { calls += 1; return SINA_TEXT },
    cacheMs: 8000,
    now: () => now,
  })
  const first = await feed.quotes()
  assert.equal(calls, 1)
  assert.equal(first.items.length, 4)
  assert.equal(first.cached, false)

  now += 2000
  const second = await feed.quotes()
  assert.equal(calls, 1, '缓存内不该再打上游')
  assert.equal(second.cached, true)

  now += 8000
  await feed.quotes()
  assert.equal(calls, 2, '缓存过期后重新请求')

  await feed.quotes({ force: true })
  assert.equal(calls, 3, 'force 必须绕过缓存')
})

test('MetalsFeed 失败时沿用旧数据并标记 degraded', async () => {
  let now = 0
  let fail = false
  const feed = new MetalsFeed({
    fetchText: async () => {
      if (fail) throw new Error('upstream down')
      return SINA_TEXT
    },
    cacheMs: 0,
    staleMs: 60_000,
    now: () => now,
  })
  const fresh = await feed.quotes()
  assert.equal(fresh.degraded, false)

  fail = true
  now += 5000
  const stale = await feed.quotes()
  assert.equal(stale.degraded, true)
  assert.equal(stale.items.length, 4, '旧数据仍然可展示')
  assert.match(stale.error, /upstream down/)
})

test('MetalsFeed 没有任何缓存时直接抛错', async () => {
  const feed = new MetalsFeed({
    fetchText: async () => { throw new Error('offline') },
    cacheMs: 0,
  })
  await assert.rejects(() => feed.quotes(), /offline/)
})

test('/metals 返回四条报价与金银比', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'kit-metals-'))
  try {
    const items = parseMetals(SINA_TEXT)
    const metals = {
      quotes: async () => ({ items, fetchedAt: 1_700_000_000_000, degraded: false, error: null }),
    }
    const server = createServer({ logger: quiet }, normalizeConfig({}), resolvePaths({ dataDir: dir }), { metals })
    const data = await (await server.handleMetals()).json()
    assert.equal(data.ok, true)
    assert.equal(data.items.length, 4)
    assert.equal(data.items[0].price, 3718.91)
    assert.equal(data.ratio, 82.22)
    assert.equal(data.fetchedAt, 1_700_000_000_000)
    assert.equal(data.degraded, false)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('/metals 上游全挂时仍然 200 且结构完整', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'kit-metals-'))
  try {
    const metals = { quotes: async () => { throw new Error('sina down') } }
    const server = createServer({ logger: quiet }, normalizeConfig({}), resolvePaths({ dataDir: dir }), { metals })
    const data = await (await server.handleMetals()).json()
    assert.equal(data.ok, true, '整体不应失败')
    assert.deepEqual(data.items, [])
    assert.equal(data.ratio, null)
    assert.match(data.error, /sina down/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
// ---------------------------------------------------------------------------
// K 线：内盘期货（分钟/日线）与外盘日线的解析
// ---------------------------------------------------------------------------

const INNER_MIN_TEXT = '/*<script>location.href=\'//sina.com\';</script>*/\n'
  + 'var _k=([{"d":"2026-12-04 11:00:00","o":"794.000","h":"795.000","l":"793.500","c":"794.800","v":"26","p":"164454"},'
  + '{"d":"2026-12-04 11:01:00","o":"794.800","h":"795.200","l":"794.600","c":"795.100","v":"31","p":"164455"}]);'

const GLOBAL_DAY_TEXT = 'var _k=([{"date":"2026-12-02","open":"3700.000","high":"3730.000","low":"3680.000","close":"3720.000","volume":"0"},'
  + '{"date":"2026-12-03","open":"3720.000","high":"3750.000","low":"3700.000","close":"3740.000","volume":"0"}]);'

test('解析内盘期货分钟线：d/o/h/l/c/v -> t 形状', () => {
  const bars = parseFuturesKline(INNER_MIN_TEXT, 'inner')
  assert.equal(bars.length, 2)
  assert.deepEqual(bars[0], {
    date: '2026-12-04', time: '11:00:00', t: '2026-12-04 11:00:00',
    o: 794, h: 795, l: 793.5, c: 794.8, v: 26,
  })
  assert.equal(bars[1].c, 795.1)
})

test('解析外盘日线：date/open/high/low/close/volume', () => {
  const bars = parseFuturesKline(GLOBAL_DAY_TEXT, 'global')
  assert.equal(bars.length, 2)
  assert.equal(bars[0].t, '2026-12-02 15:00:00')
  assert.equal(bars[1].close ?? bars[1].c, 3740)
  assert.equal(bars[1].c, 3740)
})

test('JSONP 包了非法内容时抛错', () => {
  assert.throws(() => parseFuturesKline('null', 'inner'), /格式异常/)
  assert.throws(() => parseFuturesKline('var _k=({"minLine_1d":[]});', 'inner'), /不是数组/)
})

test('MetalsFeed.bars：外盘非日线周期回落日线并缓存', async () => {
  const calls = []
  let clock = 1_000
  const feed = new MetalsFeed({
    fetchKline: async (url) => { calls.push(url); return GLOBAL_DAY_TEXT },
    now: () => clock,
  })
  const first = await feed.bars('XAU', '5m')
  assert.equal(first.code, 'XAU')
  assert.equal(first.scale, '1d')
  assert.match(first.source, /日线/)
  assert.equal(first.bars.length, 2)
  assert.match(calls[0], /GlobalFuturesDailyKLine\?symbol=XAU/)

  clock += 5_000
  await feed.bars('XAU', '5m')
  assert.equal(calls.length, 1, '20 秒内应命中缓存')
})

test('MetalsFeed.bars：内盘 2h 用 60 分钟两两合并', async () => {
  const text = 'var _k=(['
    + '{"d":"2026-12-04 09:30:00","o":"790","h":"795","l":"789","c":"794","v":"10"},'
    + '{"d":"2026-12-04 10:30:00","o":"794","h":"799","l":"793","c":"798","v":"20"},'
    + '{"d":"2026-12-04 11:30:00","o":"798","h":"801","l":"797","c":"800","v":"30"},'
    + '{"d":"2026-12-04 13:30:00","o":"800","h":"804","l":"799","c":"803","v":"40"}'
    + ']);'
  const feed = new MetalsFeed({ fetchKline: async () => text })
  const result = await feed.bars('AU0', '2h')
  assert.equal(result.scale, '2h')
  assert.equal(result.bars.length, 2)
  assert.deepEqual(result.bars[0], {
    date: '2026-12-04', time: '10:30:00', t: '2026-12-04 10:30:00',
    o: 790, h: 799, l: 789, c: 798, v: 30,
  })
  assert.equal(result.bars[1].c, 803)
})

test('/bars 与 /quote 支持贵金属代码', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'kit-metals-'))
  try {
    const metals = {
      bars: async (code, scale) => ({ code, name: '沪金主连', scale, source: 'sina:5m', bars: [
        { date: '2026-12-04', time: '11:00:00', t: '2026-12-04 11:00:00', o: 794, h: 795, l: 793, c: 794, v: 1 },
        { date: '2026-12-04', time: '11:05:00', t: '2026-12-04 11:05:00', o: 794, h: 796, l: 794, c: 795, v: 2 },
      ] }),
      quote: async () => ({ code: 'AU0', name: '沪金主连', price: 795, prevClose: 790, changePercent: 0.63 }),
    }
    const server = createServer({ logger: quiet }, normalizeConfig({}), resolvePaths({ dataDir: dir }), { metals })
    const bars = await (await server.handleBars({ json: async () => ({ code: 'AU0', scale: '5m', limit: 1 }) })).json()
    assert.equal(bars.ok, true)
    assert.equal(bars.code, 'AU0')
    assert.equal(bars.bars.length, 1, 'limit 生效')
    assert.equal(bars.bars[0].c, 795)
    assert.equal(bars.total, 2)

    const quote = await (await server.handleQuote({ json: async () => ({ code: 'XAU' }) })).json()
    assert.equal(quote.ok, true)
    assert.equal(quote.quote.code, 'AU0')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
