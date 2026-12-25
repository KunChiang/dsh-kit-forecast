/**
 * 「刷新」的职责分离（用户反馈：refresh 不该重跑模型）
 *
 *   - 「刷新K线」只拉行情（/bars + /tick），不触发 /forecast
 *   - 「重新预测」才跑模型
 *   - 界面文案不能出现未定义的 i18n key（曾经显示字面量 refreshNow）
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { en, zh } from '../src/client/i18n.js'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const panel = readFileSync(join(root, 'src', 'client', 'Panel.jsx'), 'utf8')
const chart = readFileSync(join(root, 'src', 'client', 'Chart.jsx'), 'utf8')

/** 收集 src/client 下所有 t('key') 的键名。 */
function usedKeys() {
  const files = ['Panel.jsx', 'Chart.jsx', 'NewsPanel.jsx', 'InsightPanel.jsx',
    'MarketBar.jsx', 'SettingsDialog.jsx', 'ProgressOverlay.jsx']
  const keys = new Set()
  for (const file of files) {
    const text = readFileSync(join(root, 'src', 'client', file), 'utf8')
    for (const m of text.matchAll(/\bt\('([A-Za-z0-9_]+)'\)/g)) keys.add(m[1])
    // 模板拼接的键（如 t(`quality.${key}`)）单独放行
  }
  return keys
}

test('所有 t(\'key\') 都在字典里有定义', () => {
  const missing = [...usedKeys()].filter((key) => !(key in zh) || !(key in en))
  assert.deepEqual(missing, [], `以下 key 未定义，界面上会显示字面量：${missing.join(', ')}`)
})

test('refreshNow 这个未定义键已不再使用', () => {
  assert.equal(panel.includes("t('refreshNow')"), false)
})

test('「刷新K线」只调行情，不调 run()', () => {
  const stale = /className="kfc-staleBar"[\s\S]*?<\/div>/.exec(panel)
  assert.ok(stale, '找不到 stale 提示条')
  const block = stale[0]
  // 第一个按钮：刷新行情
  assert.match(block, /onClick=\{refreshQuote\}/, '刷新K线 应调用 refreshQuote')
  // 第二个按钮：重跑模型
  assert.match(block, /onClick=\{\(\) => run\(\{ silent: true \}\)\}/, '重新预测 才调用 run()')
  // 位置：refreshQuote 必须在 run 之前
  assert.ok(block.indexOf('refreshQuote') < block.indexOf('run({ silent: true })'))
})

test('refreshQuote 只请求 bars 与 tick，不含 forecast', () => {
  const fn = /const refreshQuote = React\.useCallback\(([\s\S]*?)\n  \}, \[/.exec(panel)
  assert.ok(fn, '找不到 refreshQuote 实现')
  const body = fn[1]
  assert.match(body, /fetchTick\(/, '应拉盘口')
  assert.match(body, /loadPreview\(/, '应重载 K 线')
  assert.equal(/runForecast|run\(/.test(body), false, 'refreshQuote 不能发起预测')
})

test('刷新期间有独立的忙碌态，不复用 running', () => {
  assert.match(panel, /const \[quoteRefreshing, setQuoteRefreshing\] = (?:React\.useState\(false\)|useLiveState\('quoteRefreshing', false\))/)
  assert.match(panel, /disabled=\{quoteRefreshing\}/)
})

test('主按钮提示区分「跑模型」与「只刷行情」', () => {
  assert.match(zh.runHint, /刷新K线/, '中文提示应指向刷新K线')
  assert.match(en.runHint, /Refresh bars/i)
})
