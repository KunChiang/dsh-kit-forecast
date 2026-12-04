/**
 * 贵金属：伦敦金/伦敦银（现货，美元/盎司）+ 沪金/沪银主连（上期所，元/克、元/千克）。
 * 报价来自 hq.sinajs.cn；K 线走新浪期货接口（内盘分钟/日线，外盘仅日线）。
 *
 * 上游是新浪 hq.sinajs.cn：一次 list 请求就能拿到四条报价，返回 GBK 编码，
 * 用 TextDecoder('gb18030') 解码后按 `var hq_str_xxx="..."` 的文本格式解析。
 * 面板大约 10 秒轮询一次，这里再缓存 8 秒，避免多个窗口把上游打爆。
 *
 * 两个市场的字段不一样（都以逗号分隔）：
 *   hf_*（外盘现货）：0 最新价, 1 昨收, 2 买价, 3 卖价, 4 最高, 5 最低,
 *                     6 时间 HH:MM:SS, 7 昨结, 8 开盘, 12 日期, 13 名称
 *   nf_*（内盘期货）：0 名称, 1 时间 HHMMSS, 2 开, 3 高, 4 低, 5 收盘(0), 6 买, 7 卖,
 *                     8 最新价, 9 结算, 10 昨结, 11 买量, 12 卖量, 13 持仓,
 *                     14 成交, 15 交易所, 16 品种, 17 日期
 */

const SINA_LIST = 'https://hq.sinajs.cn/list='
const FUTURES_JSONP = 'https://stock2.finance.sina.com.cn/futures/api/jsonp.php/var%20_k=/'
const REFERER = 'https://finance.sina.com.cn'
const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'

/** 展示顺序即数组顺序：先国际现货，再国内期货。 */
export const METALS = Object.freeze([
  Object.freeze({ key: 'xau', code: 'XAU', symbol: 'hf_XAU', name: '伦敦金', short: 'XAU', unit: '美元/盎司', digits: 2, group: 'spot', kind: 'hf' }),
  Object.freeze({ key: 'xag', code: 'XAG', symbol: 'hf_XAG', name: '伦敦银', short: 'XAG', unit: '美元/盎司', digits: 2, group: 'spot', kind: 'hf' }),
  Object.freeze({ key: 'au0', code: 'AU0', symbol: 'nf_AU0', name: '沪金主连', short: 'AU0', unit: '元/克', digits: 2, group: 'futures', kind: 'nf' }),
  Object.freeze({ key: 'ag0', code: 'AG0', symbol: 'nf_AG0', name: '沪银主连', short: 'AG0', unit: '元/千克', digits: 0, group: 'futures', kind: 'nf' }),
])

const METAL_CODES = new Set(METALS.map((item) => item.code))

/** 'XAU' / 'hf_XAU' / 'nf_AU0' 都认；不是贵金属返回 false。 */
export function isMetalCode(code) {
  const key = String(code ?? '').trim().toUpperCase().replace(/^(HF_|NF_)/, '')
  return METAL_CODES.has(key)
}

/** 贵金属代码 -> 元信息（含 code/symbol/kind）。 */
export function metalMeta(code) {
  const key = String(code ?? '').trim().toUpperCase().replace(/^(HF_|NF_)/, '')
  return METALS.find((item) => item.code === key) ?? null
}

/**
 * 解析新浪返回的整段文本。缺失或停牌的品种保留结构、价格置 null，
 * 这样客户端永远拿到固定四条，不会因为某个品种没报价就整块空掉。
 */
export function parseMetals(text) {
  const source = typeof text === 'string' ? text : ''
  const rawBySymbol = new Map()
  const pattern = /var\s+hq_str_([A-Za-z0-9_]+)\s*=\s*"([^"]*)"/g
  let match = pattern.exec(source)
  while (match) {
    const [, symbol, raw] = match
    if (raw.trim() !== '') rawBySymbol.set(symbol, raw)
    match = pattern.exec(source)
  }
  return METALS.map((meta) => parseOne(meta, rawBySymbol.get(meta.symbol)))
}

function parseOne(meta, raw) {
  const empty = {
    key: meta.key,
    code: meta.code,
    name: meta.name,
    short: meta.short,
    unit: meta.unit,
    digits: meta.digits,
    group: meta.group,
    price: null,
    prevClose: null,
    open: null,
    high: null,
    low: null,
    change: null,
    changePercent: null,
    time: null,
    date: null,
    volume: null,
    openInterest: null,
  }
  if (!raw) return empty

  const fields = raw.split(',')
  const number = (index) => {
    const value = Number.parseFloat(fields[index])
    return Number.isFinite(value) ? value : null
  }

  let price
  let prevClose
  let open
  let high
  let low
  let time
  let date
  let volume = null
  let openInterest = null

  if (meta.kind === 'hf') {
    price = number(0)
    prevClose = number(1)
    open = number(8)
    high = number(4)
    low = number(5)
    time = clockOf(fields[6])
    date = textOf(fields[12])
  } else {
    price = number(8)
    prevClose = number(10)
    open = number(2)
    high = number(3)
    low = number(4)
    time = clockOf(fields[1], true)
    date = textOf(fields[17])
    volume = number(14)
    openInterest = number(13)
  }

  if (price === null) return { ...empty, time, date }
  // 没有昨收就没法算涨跌，宁可为 null 也不编一个 0%
  const change = prevClose === null ? null : round(price - prevClose, 4)
  const changePercent = prevClose === null || prevClose === 0 ? null : round((price / prevClose - 1) * 100, 4)

  return {
    ...empty,
    price,
    prevClose,
    open,
    high,
    low,
    change,
    changePercent,
    time,
    date,
    volume,
    openInterest,
  }
}

/** "10:32:00" / "103242" 统一成 "10:32"。 */
function clockOf(value, compact = false) {
  const text = textOf(value)
  if (!text) return null
  if (compact) {
    const digits = text.replace(/\D/g, '')
    return digits.length >= 4 ? `${digits.slice(0, 2)}:${digits.slice(2, 4)}` : null
  }
  const match = /^(\d{1,2}):(\d{2})/.exec(text)
  return match ? `${match[1].padStart(2, '0')}:${match[2]}` : null
}

function textOf(value) {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

function round(value, digits) {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

/** 从四条报价里算金银比（伦敦金 ÷ 伦敦银），少一边就返回 null。 */
export function goldSilverRatio(items) {
  const gold = (items ?? []).find((item) => item.key === 'xau')
  const silver = (items ?? []).find((item) => item.key === 'xag')
  if (!gold?.price || !silver?.price) return null
  return round(gold.price / silver.price, 2)
}

/**
 * 带短缓存与降级的取数器。
 * - 命中 `cacheMs` 内的缓存不发请求；
 * - 上游失败但手里有不超过 `staleMs` 的旧数据时，带 `degraded: true` 返回旧数据；
 * - 完全没有数据才抛错，由接口层兜底成空列表。
 */
export class MetalsFeed {
  constructor({ logger, fetchText = fetchSina, fetchKline = fetchFuturesText, cacheMs = 8000, staleMs = 120000, now = () => Date.now() } = {}) {
    this.logger = logger
    this.fetchText = fetchText
    this.fetchKline = fetchKline
    this.cacheMs = Math.max(0, cacheMs)
    this.staleMs = Math.max(this.cacheMs, staleMs)
    this.now = now
    this.cache = null
    this.pending = null
    this.klineCache = new Map()
  }

  async quotes({ force = false } = {}) {
    const now = this.now()
    if (!force && this.cache && now - this.cache.at < this.cacheMs) {
      return { ...this.cache.value, cached: true }
    }
    // 多个面板同时轮询时只打一次上游
    if (!force && this.pending) return this.pending
    const task = this.refresh(now)
    if (force) return task
    this.pending = task.finally(() => {
      this.pending = null
    })
    return this.pending
  }

  /** 单条报价，形状和 A 股行情一致，方便 K 线页复用同一套渲染。 */
  async quote(code) {
    const meta = metalMeta(code)
    if (!meta) throw new Error(`不是贵金属代码：${code}`)
    const { items } = await this.quotes()
    const item = items.find((entry) => entry.code === meta.code && entry.price !== null)
    if (!item) throw new Error(`${meta.name} 行情不可用`)
    const time = item.date ? `${item.date} ${item.time ?? ''}`.trim() : item.time
    return {
      code: item.code,
      name: item.name,
      price: item.price,
      open: item.open,
      high: item.high,
      low: item.low,
      prevClose: item.prevClose,
      volume: item.volume,
      amount: null,
      changePercent: item.changePercent,
      time,
      limitUp: null,
      limitDown: null,
      source: 'sina-metals',
    }
  }

  /**
   * 历史 K 线，返回 { code, name, scale, source, bars }。
   *
   * 外盘（伦敦金/银）的新浪分钟接口只有成交价折线、没有 OHLC，喂不了蜡烛图，
   * 所以非日线周期统一回落到日线；沪金/沪银走内盘期货接口，分钟和日线都有。
   */
  async bars(code, scale = '1d') {
    const meta = metalMeta(code)
    if (!meta) throw new Error(`不是贵金属代码：${code}`)
    const key = `${meta.code}|${scale}`
    const now = this.now()
    const hit = this.klineCache.get(key)
    if (hit && now - hit.at < 20000) return hit.value

    let value
    if (meta.kind === 'hf') {
      const bars = parseFuturesKline(await this.fetchKline(GLOBAL_DAILY(futuresSymbol(meta))), 'global')
      value = { code: meta.code, name: meta.name, scale: '1d', source: 'sina:day(仅日线)', bars }
    } else if (scale === '1d') {
      const bars = parseFuturesKline(await this.fetchKline(INNER_DAILY(futuresSymbol(meta))), 'inner')
      value = { code: meta.code, name: meta.name, scale: '1d', source: 'sina:day', bars }
    } else {
      const minutes = SCALE_MINUTES[scale] ?? 60
      let bars = parseFuturesKline(await this.fetchKline(INNER_MINUTE(futuresSymbol(meta), minutes)), 'inner')
      if (scale === '2h') bars = aggregateTwo(bars)
      value = {
        code: meta.code, name: meta.name, scale,
        source: `sina:${minutes}m${scale === '2h' ? '→2h' : ''}`, bars,
      }
    }
    this.klineCache.set(key, { at: now, value })
    return value
  }

  async refresh(now) {
    try {
      const items = parseMetals(await this.fetchText())
      if (!items.some((item) => item.price !== null)) throw new Error('贵金属报价为空')
      const value = { items, fetchedAt: now, error: null, degraded: false }
      this.cache = { at: now, value }
      return { ...value, cached: false }
    } catch (error) {
      const message = errorText(error)
      if (this.cache && now - this.cache.at <= this.staleMs) {
        const age = Math.round((now - this.cache.at) / 1000)
        this.logger?.warn?.(`[kit-forecast] 贵金属行情失败，沿用 ${age} 秒前的缓存：${message}`)
        return { ...this.cache.value, cached: true, degraded: true, error: message }
      }
      throw error
    }
  }
}

const INNER_DAILY = (symbol) => `${FUTURES_JSONP}InnerFuturesNewService.getDailyKLine?symbol=${symbol}`
const INNER_MINUTE = (symbol, minutes) => `${FUTURES_JSONP}InnerFuturesNewService.getFewMinLine?symbol=${symbol}&type=${minutes}`
const GLOBAL_DAILY = (symbol) => `${FUTURES_JSONP}GlobalFuturesService.getGlobalFuturesDailyKLine?symbol=${symbol}`

/** 各周期对应的内盘分钟粒度。 */
const SCALE_MINUTES = { '1m': 1, '5m': 5, '15m': 15, '30m': 30, '1h': 60 }

/** 'hf_XAU' -> 'XAU'，'nf_AU0' -> 'AU0'（新浪期货接口只认裸代码）。 */
function futuresSymbol(meta) {
  return meta.symbol.slice(3)
}

async function fetchFuturesText(url) {
  const response = await fetch(url, {
    headers: { referer: REFERER, 'user-agent': USER_AGENT },
    signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) throw new Error(`新浪期货 K 线 HTTP ${response.status}`)
  return response.text()
}

/**
 * 把新浪 JSONP 包一层的结果解出来：`/*<script>...*\/ var _X=([...]);`。
 * 有的接口返回数组，有的返回对象（外盘分钟线就是对象），这里只认数组。
 */
export function parseFuturesKline(text, kind = 'inner') {
  const start = String(text ?? '').search(/[\[{]/)
  const end = Math.max(String(text ?? '').lastIndexOf(']'), String(text ?? '').lastIndexOf('}'))
  if (start < 0 || end <= start) throw new Error('期货 K 线返回格式异常')
  const value = JSON.parse(String(text).slice(start, end + 1))
  if (!Array.isArray(value)) throw new Error('期货 K 线返回不是数组')
  return value
    .map((row) => toBar(row, kind))
    .filter((bar) => bar !== null && bar.o > 0 && bar.c > 0)
}

function toBar(row, kind) {
  const inner = kind === 'inner'
  const num = (value) => {
    const parsed = Number.parseFloat(value)
    return Number.isFinite(parsed) ? parsed : null
  }
  const o = num(inner ? row.o : row.open)
  const h = num(inner ? row.h : row.high)
  const l = num(inner ? row.l : row.low)
  const c = num(inner ? row.c : row.close)
  const v = num(inner ? row.v : row.volume) ?? 0
  if (o === null || h === null || l === null || c === null) return null
  const raw = String((inner ? row.d : row.date) ?? '')
  if (raw.length < 10) return null
  const date = raw.slice(0, 10)
  const time = raw.length > 10 ? raw.slice(11, 19) : '15:00:00'
  return { date, time, t: `${date} ${time}`, o, h, l, c, v }
}

/** 把 60 分钟线两两合并成 120 分钟。 */
function aggregateTwo(rows) {
  const out = []
  for (let index = 0; index + 1 < rows.length; index += 2) {
    const a = rows[index]
    const b = rows[index + 1]
    out.push({
      date: b.date,
      time: b.time,
      t: b.t,
      o: a.o,
      h: Math.max(a.h, b.h),
      l: Math.min(a.l, b.l),
      c: b.c,
      v: a.v + b.v,
    })
  }
  return out
}

async function fetchSina() {
  const url = `${SINA_LIST}${METALS.map((item) => item.symbol).join(',')}`
  const response = await fetch(url, {
    headers: { referer: REFERER, 'user-agent': USER_AGENT },
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error(`新浪贵金属行情 HTTP ${response.status}`)
  const buffer = await response.arrayBuffer()
  return new TextDecoder('gb18030').decode(buffer)
}

function errorText(error) {
  if (error instanceof Error) return error.message || error.name
  return String(error)
}
