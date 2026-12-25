/**
 * 融合预测：
 *   - 模型研判 JSON 的解析与数值校验（夹回 KiT 区间、信心夹到 [0,1]）
 *   - 确定性融合：权重 = 0.5 × 信心、结果夹在 q05~q95、分布带宽不变、成交量不动
 *   - 技术面指标 / 上涨概率估计 / 融合提示词只写已有数据
 *   - /fusion 路由与 judge 方法（假模型）
 */
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

import {
  MAX_LLM_WEIGHT, buildFusionPrompt, deriveTechnicals, estimateUpProb, evidenceSections,
  fuseForecast, parseJudgment,
} from '../lib/fusion.js'
import { InsightService } from '../lib/insight.js'
import { createServer, normalizeConfig, resolvePaths } from '../lib/index.js'

const quiet = { info() {}, warn() {}, error() {} }

function forecastFixture() {
  const anchor = 100
  const n = 5
  const times = ['t1', 't2', 't3', 't4', 't5']
  const stats = {
    retMedian: 0.01, retQ05: -0.05, retQ25: -0.01, retQ75: 0.03, retQ95: 0.07,
    targetMedian: 101.005, targetQ05: 95.1229, targetQ95: 107.2508,
    upProb: 0.58, volMedian: 0.01, maxDdMedian: -0.02,
  }
  const median = times.map((t, i) => {
    const c = Number((anchor * Math.exp(0.01 * ((i + 1) / n))).toFixed(3))
    return { t, o: Number((c * 0.995).toFixed(3)), h: Number((c * 1.005).toFixed(3)), l: Number((c * 0.99).toFixed(3)), c, v: 1000 + i }
  })
  const bands = { close: {}, high: {}, low: {}, volume: { q05: [10, 20, 30, 40, 50], q50: [11, 21, 31, 41, 51], q95: [12, 22, 32, 42, 52] } }
  for (const key of ['close', 'high', 'low']) {
    const spread = { close: [0.93, 0.97, 1.03, 1.07], high: [0.95, 0.98, 1.04, 1.08], low: [0.91, 0.96, 1.02, 1.06] }[key]
    const qs = ['q05', 'q25', 'q75', 'q95']
    bands[key] = {}
    qs.forEach((q, k) => { bands[key][q] = median.map((bar) => Number((bar.c * spread[k]).toFixed(3))) })
  }
  return {
    code: '600519', name: '贵州茅台', scale: '1d', asOf: '2026-12-24 15:00:00', Lh: 5,
    lastClose: anchor, futureTimestamps: times, stats, pathMedian: median, bands,
    history: Array.from({ length: 8 }, (_, i) => ({ t: `h${i}`, o: 95 + i, h: 96 + i, l: 94 + i, c: 95 + i, v: 100 })),
  }
}

test('deriveTechnicals 用最近 K 线计算基础指标', () => {
  const tech = deriveTechnicals(Array.from({ length: 21 }, (_, i) => ({ h: 100 + i, l: 99 + i, c: 100 + i })))
  assert.equal(tech.bars, 21)
  assert.equal(tech.last, 120)
  assert.ok(Math.abs(tech.ret1 - (120 / 119 - 1)) < 1e-12)
  assert.ok(Math.abs(tech.ret5 - (120 / 115 - 1)) < 1e-12)
  assert.ok(Math.abs(tech.ret20 - (120 / 100 - 1)) < 1e-12)
  assert.equal(tech.ma5, 118)
  assert.equal(tech.ma20, 110.5)
  assert.equal(tech.pos20, 1)
  assert.equal(deriveTechnicals([{ c: 1 }, { c: 2 }]), null, '不足 6 根不给指标')
})

test('parseJudgment 容忍代码块 / 前后废话，并夹回 q05~q95', () => {
  const text = '分析如下：\n```json\n{"ret": 0.25, "confidence": 1.8, "drivers": [{"dim":"资金面","view":"利多","text":"主力净流入"}], "risks": ["风险A", "风险B", "风险C"], "summary": "偏多"}\n```'
  const parsed = parseJudgment(text, { q05: -0.05, q95: 0.07 })
  assert.ok(parsed)
  assert.equal(parsed.rawRet, 0.25)
  assert.equal(parsed.ret, 0.07, 'ret 必须夹到 q95')
  assert.equal(parsed.clampedRet, 0.07)
  assert.equal(parsed.outOfBand, true)
  assert.equal(parsed.confidence, 1, '信心夹到 1')
  assert.equal(parsed.drivers[0].dim, '资金面')
  assert.equal(parsed.risks.length, 2, '最多保留 2 条风险')
  assert.equal(parsed.summary, '偏多')
  assert.equal(parseJudgment('没有 JSON', { q05: -0.05, q95: 0.07 }), null)
  assert.equal(parseJudgment('{"ret":"abc"}', {}), null)
})

test('parseJudgment 缺省信心为 0，且区间外仍原样保留原始值', () => {
  const parsed = parseJudgment('{"ret": -0.02}', { q05: -0.05, q95: 0.07 })
  assert.equal(parsed.ret, -0.02)
  assert.equal(parsed.outOfBand, false)
  assert.equal(parsed.confidence, 0)
})

test('estimateUpProb 在分位点之间线性插值', () => {
  const stats = { retQ05: -0.05, retQ25: -0.01, retMedian: 0.01, retQ75: 0.03, retQ95: 0.07 }
  assert.ok(Math.abs(estimateUpProb(stats, 0) - 0.625) < 1e-9)
  assert.ok(Math.abs(estimateUpProb(stats, 0.02) - 0.8) < 1e-9)
  assert.equal(estimateUpProb({ retQ05: 0.01, retQ25: -0.01, retMedian: 0.01, retQ75: 0.03, retQ95: 0.07 }, 0), null)
  assert.equal(estimateUpProb({}, 0), null)
})

test('fuseForecast：权重 = 0.5 × 信心，结果夹在 q05~q95', () => {
  const forecast = forecastFixture()
  const judgment = { rawRet: 0.03, confidence: 0.8, drivers: [], risks: [], summary: '' }
  const fused = fuseForecast(forecast, judgment)
  assert.ok(fused)
  assert.equal(MAX_LLM_WEIGHT, 0.5)
  assert.ok(Math.abs(fused.weight - 0.4) < 1e-12)
  assert.equal(fused.kitRet, 0.01)
  assert.ok(Math.abs(fused.ret - (0.01 + 0.4 * (0.03 - 0.01))) < 1e-12)
  assert.equal(fused.outOfBand, false)
  assert.equal(fused.adjusted, true)

  // 越界：模型说 50%，夹到 q95=0.07；权重 0.5（信心 1）→ 0.01 + 0.5*(0.07-0.01) = 0.04
  const extreme = fuseForecast(forecast, { rawRet: 0.5, confidence: 1 })
  assert.equal(extreme.clampedRet, 0.07)
  assert.equal(extreme.outOfBand, true)
  assert.ok(Math.abs(extreme.ret - 0.04) < 1e-12)
  assert.ok(extreme.ret <= 0.07 && extreme.ret >= -0.05)
})

test('fuseForecast：分布带宽不变、成交量不平移、末端落到融合收益', () => {
  const forecast = forecastFixture()
  const fused = fuseForecast(forecast, { rawRet: 0.03, confidence: 0.8 })
  assert.equal(fused.path.length, 5)
  // 末端价应等于 anchor * exp(ret)（允许四舍五入误差）
  const anchor = forecast.lastClose
  assert.ok(Math.abs(fused.path.at(-1).c - anchor * Math.exp(fused.ret)) < 0.01)
  // 按对数收益整体平移：分位带的对数宽度（区间形状）保持不变
  for (let i = 0; i < 5; i += 1) {
    const before = Math.log(forecast.bands.close.q95[i]) - Math.log(forecast.bands.close.q05[i])
    const after = Math.log(fused.bands.close.q95[i]) - Math.log(fused.bands.close.q05[i])
    assert.ok(Math.abs(after - before) < 0.002, `第 ${i} 根对数带宽应保持不变`)
  }
  assert.deepEqual(fused.bands.volume, forecast.bands.volume, '成交量不分位平移')
  // 统计量跟着平移
  assert.equal(fused.stats.retMedian, fused.ret)
  assert.equal(fused.stats.retQ95, forecast.stats.retQ95 + fused.shift)
  assert.equal(fused.stats.retQ05, forecast.stats.retQ05 + fused.shift)
  assert.ok(Math.abs(fused.stats.targetMedian - anchor * Math.exp(fused.ret)) < 0.01)
  assert.equal(fused.stats.upProbEstimated, true)
  assert.ok(fused.stats.upProb > 0 && fused.stats.upProb <= 1)
  assert.ok(fused.stats.upProb > forecast.stats.upProb, '上调收益后上涨概率应上升')
})

test('fuseForecast：信心为 0 时不调整；坏输入返回 null', () => {
  const forecast = forecastFixture()
  const fused = fuseForecast(forecast, { rawRet: 0.03, confidence: 0 })
  assert.equal(fused.weight, 0)
  assert.equal(fused.ret, 0.01)
  assert.equal(fused.adjusted, false)
  assert.equal(fuseForecast(null, { rawRet: 0 }), null)
  assert.equal(fuseForecast({ stats: {} }, { rawRet: 0 }), null)
  assert.equal(fuseForecast(forecast, null), null)
})

test('buildFusionPrompt 汇总 KiT 分布、大盘、资金面、消息面，不出现 undefined', () => {
  const forecast = forecastFixture()
  const prompt = buildFusionPrompt({
    market: {
      indices: [{ name: '上证指数', price: 3533.79, changePercent: -1.23, amount: 4.5e11 }],
      breadth: { up: 301, down: 4961, flat: 31 },
    },
    stock: { code: '600519', name: '贵州茅台', price: 1485.75, changePercent: 1.75, open: 1450, high: 1489, low: 1423 },
    forecast,
    news: {
      announcements: [{ date: '2026-11-03', category: '其他', title: '关于召开业绩说明会的公告' }],
      news: [{ time: '2026-11-20 08:01:52', title: '茅台集团召开战略研讨会' }],
    },
    marketNews: { items: [{ time: '2026-12-25 10:20:00', title: '央行开展逆回购操作' }] },
    fundflow: {
      ok: true,
      stock: { date: '2026-12-24', main: 1.2e8, super: 4e7, big: 2e7, medium: 3e7, small: 3e7, main5: 3.4e8, super5: 1e8, big5: 5e7 },
      market: { date: '2026-12-24', total: { main: -2e10, super: -1e10, big: -5e9, medium: 1e10, small: 1e10, main5: 5e10 }, sh: { main: -1e10 }, sz: { main: -1e10 } },
      industry: { name: '酿酒行业', total: 86, matched: { rank: 12, name: '酿酒行业', main: 2e8, ratio: 1.8 } },
    },
    scale: '1d',
  })
  assert.ok(prompt)
  for (const piece of ['KiT', '上证指数', '贵州茅台', '资金面', '市场快讯', '央行开展逆回购操作', '关于召开业绩说明会的公告', '贵州茅台'.length ? '近 5 根 K 线涨跌' : '']) {
    assert.ok(prompt.includes(piece), `提示词缺少：${piece}`)
  }
  assert.equal(/undefined|NaN/.test(prompt), false, '不能出现 undefined / NaN')
  assert.equal(buildFusionPrompt({}), null)
})

test('evidenceSections 缺数据时返回空数组，不编造', () => {
  assert.deepEqual(evidenceSections({}), [])
  const sections = evidenceSections({ forecast: forecastFixture() })
  assert.ok(sections.some((text) => text.includes('技术面')))
  assert.equal(sections.some((text) => text.includes('资金面')), false, '没有资金面数据就不写')
})

/* ---------------------------- judge（假模型） ---------------------------- */

function fakeCtx(reply, models = [{ id: 'chat-a', name: 'Chat A' }]) {
  const calls = []
  return {
    calls,
    get: () => undefined,
    llm: {
      listProviders: () => [{ id: 'p1' }],
      listModels: async () => models,
      stream: (req) => {
        calls.push(req)
        return (async function* gen() {
          yield { type: 'text-delta', text: reply.slice(0, 10) }
          yield { type: 'text-delta', text: reply.slice(10) }
          yield { type: 'finish', reason: { kind: 'stop' } }
        })()
      },
    },
  }
}

test('judge 解析模型 JSON 并带上模型标识', async () => {
  const ctx = fakeCtx('{"ret": 0.02, "confidence": 0.6, "drivers": [{"dim":"大盘","view":"利多","text":"指数走强"}], "risks": ["数据滞后"], "summary": "略偏多"}')
  const service = new InsightService(ctx, quiet)
  const forecast = forecastFixture()
  const result = await service.judge({ forecast, scale: '1d' })
  assert.equal(result.ret, 0.02)
  assert.equal(result.confidence, 0.6)
  assert.equal(result.model, 'p1/chat-a')
  assert.equal(result.modelName, 'Chat A')
  assert.equal(result.drivers[0].view, '利多')
  assert.equal(ctx.calls.length, 1)
  assert.equal(ctx.calls[0].system.includes('只输出最终的一个 JSON 对象'), true)
  assert.equal(ctx.calls[0].maxTokens, 800)
})

test('judge：缺少预测数据或模型返回非 JSON 时报明确错误', async () => {
  const ctx = fakeCtx('我觉得会涨')
  const service = new InsightService(ctx, quiet)
  await assert.rejects(() => service.judge({}), /缺少可研判的预测数据/)
  await assert.rejects(() => service.judge({ forecast: forecastFixture() }), /没有返回可解析的研判结果/)
})

test('judge：没有可用对话模型时报错', async () => {
  const ctx = fakeCtx('{}', [])
  const service = new InsightService(ctx, quiet)
  await assert.rejects(() => service.judge({ forecast: forecastFixture() }), /没有可用的对话模型/)
})

/* --------------------------- /fusion 路由集成 --------------------------- */

test('/fusion 路由：服务端现取数据、调用 judge、做确定性融合并返回', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'kit-fusion-'))
  try {
    const seen = []
    const forecast = forecastFixture()
    const server = createServer({ logger: quiet }, normalizeConfig({}), resolvePaths({ dataDir: dir }), {
      market: {
        quotes: async () => [],
        breadth: async () => null,
        quote: async () => ({ code: '600519.SH', name: '贵州茅台', price: 1485.75, changePercent: 1.75, open: 1450, high: 1489, low: 1423 }),
        bars: async () => ({ bars: [] }),
      },
      feed: {
        digest: async () => ({ announcements: [], news: [] }),
        market: async () => ({ items: [{ time: '2026-12-25 10:20:00', title: '快讯' }] }),
      },
      fundflow: { snapshot: async () => ({ ok: true, stock: null, market: null, industry: null }) },
      insight: {
        judge: async (payload, model) => {
          seen.push({ payload, model })
          return { ret: 0.03, rawRet: 0.03, clampedRet: 0.03, outOfBand: false, confidence: 0.8, drivers: [{ dim: '大盘', view: '利多', text: 'x' }], risks: [], summary: '偏多', model: 'p1/chat-a', modelName: 'Chat A' }
        },
      },
    })
    const response = await server.handleFusion(new Request('http://x/api/kit-forecast/fusion', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code: '600519', forecast, overlays: [] }),
    }))
    const data = await response.json()
    assert.equal(data.ok, true)
    assert.equal(data.kitRet, 0.01)
    assert.ok(Math.abs(data.ret - 0.018) < 1e-12)
    assert.equal(data.weight, 0.4)
    assert.equal(data.model, 'p1/chat-a')
    assert.equal(data.modelName, 'Chat A')
    assert.equal(data.path.length, 5)
    assert.equal(seen.length, 1)
    assert.equal(seen[0].payload.stock.name, '贵州茅台')
    assert.equal(seen[0].payload.marketNews.items[0].title, '快讯')
    assert.deepEqual(seen[0].payload.forecast, JSON.parse(JSON.stringify(forecast)))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('/fusion 路由：缺少预测数据 / 金属给出明确错误，指数可以融合', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'kit-fusion-'))
  try {
    const server = createServer({ logger: quiet }, normalizeConfig({}), resolvePaths({ dataDir: dir }), {
      market: { quotes: async () => [], breadth: async () => null, quote: async () => null, bars: async () => ({ bars: [] }) },
      feed: { digest: async () => null, market: async () => null },
      fundflow: { snapshot: async () => null },
      insight: { judge: async () => ({ ret: 0, confidence: 0.5 }) },
    })
    const call = (body) => server.handleFusion(new Request('http://x/api/kit-forecast/fusion', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
    })).then((r) => r.json())
    const missing = await call({})
    assert.equal(missing.ok, false)
    assert.match(missing.error.message, /缺少预测数据/)
    const metal = await call({ forecast: { ...forecastFixture(), code: 'XAU' } })
    assert.match(metal.error.message, /贵金属/)
    const index = await call({ forecast: { ...forecastFixture(), code: '000001.SH' } })
    assert.equal(index.ok, true, '指数也能预测，所以也能融合研判')
    const bad = await call({ forecast: { ...forecastFixture(), code: 'abc' } })
    assert.match(bad.error.message, /无法识别的股票代码/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})