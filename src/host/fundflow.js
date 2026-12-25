/**
 * 资金面数据（东方财富公开接口，无需 token）：
 *   1. 个股主力资金流日线（今日 + 近 5 日）
 *   2. 大盘资金流：上证指数 + 深证成指成分股主力资金合计
 *   3. 个股所属行业板块的主力资金流与全市场排名
 *
 * 只负责取数、解析与短缓存；至于这些数字怎么进大模型提示词、怎么展示，由上层决定。
 * 任何一路失败都返回 null 或降级为旧数据，不影响预测本身。
 */

import { normalizeCode } from './datasource.js'

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
const REFERER = 'https://data.eastmoney.com/'

const FLOW_API = 'https://push2.eastmoney.com/api/qt/stock/fflow/kline/get'
const CLIST_API = 'https://push2.eastmoney.com/api/qt/clist/get'
const STOCK_API = 'https://push2.eastmoney.com/api/qt/stock/get'

/** 资金流变化没那么快，60 秒缓存足够（一次预测 + 一次解读不会重复打接口）。 */
const TTL_MS = 60 * 1000

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { 'user-agent': UA, referer: REFERER, accept: 'application/json, text/plain, */*' },
    signal: AbortSignal.timeout(12000),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return await res.json()
}

/**
 * 解析东财资金流日线 klines。
 * 每行：日期,主力净流入,小单净流入,中单净流入,大单净流入,超大单净流入（单位：元）。
 */
export function parseFlowKlines(klines) {
  const out = []
  for (const line of Array.isArray(klines) ? klines : []) {
    const cols = String(line).split(',')
    if (cols.length < 6) continue
    const item = {
      date: String(cols[0]).slice(0, 10),
      main: Number(cols[1]),
      small: Number(cols[2]),
      medium: Number(cols[3]),
      big: Number(cols[4]),
      super: Number(cols[5]),
    }
    if (!Number.isFinite(item.main) || !Number.isFinite(item.super)) continue
    out.push(item)
  }
  return out
}

/** 今日 + 近 5 日主力资金汇总；没有数据返回 null。 */
export function summarizeFlow(days) {
  const list = Array.isArray(days) ? days.filter(Boolean) : []
  if (list.length === 0) return null
  const latest = list[list.length - 1]
  const last5 = list.slice(-5)
  const sum = (key) => last5.reduce((acc, day) => acc + (Number.isFinite(day[key]) ? day[key] : 0), 0)
  return {
    date: latest.date,
    main: latest.main,
    super: latest.super,
    big: latest.big,
    medium: latest.medium,
    small: latest.small,
    main5: sum('main'),
    super5: sum('super'),
    big5: sum('big'),
    medium5: sum('medium'),
    small5: sum('small'),
    days: list.length,
  }
}

function secidOf(norm) {
  return `${norm.market === 'SH' ? 1 : 0}.${norm.digits}`
}

/** 行业名可能带 Ⅱ/Ⅲ 等后缀，匹配时统一去掉再比。 */
function cleanIndustryName(value) {
  return String(value ?? '').replace(/[ⅠⅡⅢIV]+$/i, '').trim()
}

export class FundFlow {
  constructor({ logger = console, fetchJson: fetcher = fetchJson, ttl = TTL_MS } = {}) {
    this.logger = logger
    this.fetchJson = fetcher
    this.ttl = ttl
    this.cache = new Map()
    this.pending = new Map()
  }

  /** 带 TTL、并发合并与失败降级的缓存包装。loader 失败时回落到旧值或 null。 */
  async cached(key, loader) {
    const hit = this.cache.get(key)
    if (hit && Date.now() - hit.at < this.ttl) return hit.value
    if (this.pending.has(key)) return this.pending.get(key)
    const promise = (async () => {
      try {
        const value = await loader()
        if (value !== null && value !== undefined) this.cache.set(key, { at: Date.now(), value })
        return value
      } catch (error) {
        this.logger?.warn?.(`[kit-forecast] 资金面 ${key} 获取失败：${error?.message ?? error}`)
        return hit ? hit.value : null
      } finally {
        this.pending.delete(key)
      }
    })()
    this.pending.set(key, promise)
    return promise
  }

  /** 个股资金流：今日 + 近 5 日主力/超大单/大单/中单/小单，外加所属行业名。 */
  async stock(code) {
    const norm = normalizeCode(code)
    if (!norm || norm.isIndex) return null
    const secid = secidOf(norm)
    return this.cached(`stock:${secid}`, async () => {
      const [flowRes, infoRes] = await Promise.all([
        this.fetchJson(`${FLOW_API}?lmt=6&klt=101&secid=${secid}&fields1=f1,f2,f3,f7&fields2=f51,f52,f53,f54,f55,f56`),
        this.fetchJson(`${STOCK_API}?secid=${secid}&fields=f57,f58,f127`),
      ])
      const summary = summarizeFlow(parseFlowKlines(flowRes?.data?.klines))
      if (!summary) return null
      const info = infoRes?.data ?? {}
      return {
        code: norm.code,
        name: String(info.f58 ?? flowRes?.data?.name ?? ''),
        industry: info.f127 ? String(info.f127) : null,
        secid,
        ...summary,
      }
    })
  }

  /** 大盘资金流：上证 + 深证成指口径合计。 */
  async market() {
    return this.cached('market', async () => {
      const ids = [['sh', '1.000001'], ['sz', '0.399001']]
      const res = await Promise.all(ids.map(([, secid]) => this.fetchJson(
        `${FLOW_API}?lmt=2&klt=101&secid=${secid}&fields1=f1,f2,f3,f7&fields2=f51,f52,f53,f54,f55,f56`,
      )))
      const parts = res.map((r) => summarizeFlow(parseFlowKlines(r?.data?.klines)))
      if (parts.some((p) => p === null)) return null
      const add = (key) => parts.reduce((acc, p) => acc + (Number.isFinite(p[key]) ? p[key] : 0), 0)
      return {
        date: parts[0].date,
        sh: parts[0],
        sz: parts[1],
        total: {
          main: add('main'),
          super: add('super'),
          big: add('big'),
          medium: add('medium'),
          small: add('small'),
          main5: add('main5'),
        },
      }
    })
  }

  /** 行业板块资金流排行（按主力净流入降序）。 */
  async industries() {
    return this.cached('industries', async () => {
      const res = await this.fetchJson(
        `${CLIST_API}?pn=1&pz=500&po=1&np=1&fltt=2&invt=2&fid=f62&fs=m:90+t:2&fields=f12,f14,f62,f184,f66,f69`,
      )
      const list = Array.isArray(res?.data?.diff) ? res.data.diff : []
      const items = list.map((it, index) => ({
        rank: index + 1,
        code: String(it.f12 ?? ''),
        name: String(it.f14 ?? ''),
        main: Number(it.f62),
        ratio: Number(it.f184),
        super: Number(it.f66),
      })).filter((it) => it.name && Number.isFinite(it.main))
      if (items.length === 0) return null
      return {
        total: Number(res?.data?.total) || items.length,
        items,
        top: items.slice(0, 3),
        bottom: items.slice(-3).reverse(),
      }
    })
  }

  /** 某行业当日的资金流与排名；找不到正名时退而求其次按去掉后缀的名字匹配。 */
  async industry(name) {
    if (!name) return null
    const data = await this.industries()
    if (!data) return null
    const target = cleanIndustryName(name)
    const found = data.items.find((it) => it.name === name)
      ?? data.items.find((it) => cleanIndustryName(it.name) === target)
      ?? null
    return { name, total: data.total, matched: found, top: data.top, bottom: data.bottom }
  }

  /** 一次拿齐个股 + 大盘 + 行业资金流。个股或大盘至少有一路成功即 ok。 */
  async snapshot(code) {
    const norm = normalizeCode(code)
    if (!norm || norm.isIndex) {
      return { ok: false, fetchedAt: new Date().toISOString(), stock: null, market: null, industry: null, error: '仅支持 A 股个股的资金面' }
    }
    const [marketRes, stockRes] = await Promise.all([
      this.market().catch(() => null),
      this.stock(code).catch(() => null),
    ])
    const industryRes = stockRes?.industry ? await this.industry(stockRes.industry).catch(() => null) : null
    const ok = Boolean(stockRes || marketRes)
    return {
      ok,
      fetchedAt: new Date().toISOString(),
      stock: stockRes,
      market: marketRes,
      industry: industryRes,
      error: ok ? null : '资金面数据暂时不可用',
    }
  }
}