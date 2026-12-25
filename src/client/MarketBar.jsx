/**
 * 大盘概览条。
 *
 * 顶部固定一栏：8 个主要指数 + 4 个贵金属，每个都是同一个可点小块：点它就切到
 * 「用它当标的」看 K 线，指数还能继续跑预测（贵金属只看行情）。
 * 展开态在一行内排下全部指数 + 贵金属 + 涨跌家数；容器比内容窄时这一行横向滚动，
 * 不再换到第二行。折叠态只保留「名称 + 涨跌%」的紧凑小块（同一行、不换行），
 * 把高度压到最小；右侧的箭头按钮负责切换，状态会被记住。数据 20 秒轮询。
 */
import React from 'react'

const h = React.createElement

function fmtIndex(value) {
  if (!Number.isFinite(value)) return '—'
  return value >= 10000 ? value.toFixed(0) : value.toFixed(2)
}

function fmtMetal(item) {
  if (!Number.isFinite(item.price)) return '—'
  const digits = Number.isInteger(item.digits) ? item.digits : 2
  return item.price.toFixed(digits)
}

function chgStr(changePercent) {
  if (!Number.isFinite(changePercent)) return '—'
  return `${changePercent >= 0 ? '+' : ''}${changePercent.toFixed(2)}%`
}

/** 涨跌家数比例条：红涨 / 绿跌 / 灰平。 */
function BreadthBar({ up, down, flat, t }) {
  const total = Math.max(1, up + down + flat)
  const ratio = (value) => `${(value / total) * 100}%`
  return h('div', { className: 'kfc-breadth' },
    h('div', { className: 'kfc-breadthBar', title: `${t('breadthUp')} ${up} / ${t('breadthDown')} ${down} / ${t('breadthFlat')} ${flat}` },
      h('i', { className: 'up', style: { width: ratio(up) } }),
      h('i', { className: 'flat', style: { width: ratio(flat) } }),
      h('i', { className: 'down', style: { width: ratio(down) } })),
    h('div', { className: 'kfc-breadthText' },
      h('span', { className: 'up' }, `${t('breadthUp')} ${up}`),
      h('span', { className: 'down' }, `${t('breadthDown')} ${down}`)))
}

/** 展开态的指数 / 贵金属块：名称、点位、涨跌%。 */
function Tile({ item, active, onPick, t }) {
  const up = (item.changePercent ?? 0) >= 0
  const metal = Boolean(item.metal)
  return h('button', {
    type: 'button',
    className: `kfc-index ${metal ? 'kfc-indexMetal' : ''} ${active ? 'active' : ''} ${up ? 'up' : 'down'}`,
    title: metal
      ? `${item.name} ${item.unit ?? ''} · ${t('metalsHint')}`
      : `${item.name} · ${t('indexHint')}`,
    onClick: () => onPick(metal ? { code: item.code, name: item.name, metal: true } : item),
  },
  h('span', { className: 'kfc-indexName' }, item.short ?? item.name),
  h('span', { className: 'kfc-indexPrice' }, metal ? fmtMetal(item) : fmtIndex(item.price)),
  h('span', { className: 'kfc-indexChg' }, chgStr(item.changePercent)))
}

/** 折叠态的紧凑块：只留名称与涨跌%，完整点位放进 title 悬浮提示。 */
function Chip({ item, active, onPick, t }) {
  const up = (item.changePercent ?? 0) >= 0
  const metal = Boolean(item.metal)
  const price = metal ? fmtMetal(item) : fmtIndex(item.price)
  return h('button', {
    type: 'button',
    className: `kfc-mchip ${active ? 'active' : ''} ${up ? 'up' : 'down'}`,
    title: `${item.name} ${price} ${chgStr(item.changePercent)} · ${metal ? t('metalsHint') : t('indexHint')}`,
    onClick: () => onPick(metal ? { code: item.code, name: item.name, metal: true } : item),
  },
  h('span', { className: 'kfc-mchipName' }, item.short ?? item.name),
  h('span', { className: 'kfc-mchipChg' }, chgStr(item.changePercent)))
}

function Chevron() {
  return h('svg', { width: 12, height: 12, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true' },
    h('path', { d: 'M6 9l6 6 6-6', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }))
}

export function MarketBar({ data, metals, loading, activeCode, onPick, t, collapsed = false, onToggle }) {
  const indices = (data?.indices ?? []).map((item) => ({ ...item, metal: false }))
  const metalItems = (metals?.items ?? [])
    .filter((item) => item.price !== null && item.price !== undefined)
    .map((item) => ({ ...item, metal: true }))
  const items = [...indices, ...metalItems]

  // 滚动到 header 之下时给吸顶条加分隔线
  const ref = React.useRef(null)
  const [stuck, setStuck] = React.useState(false)
  React.useEffect(() => {
    const node = ref.current
    const root = node?.closest('.kfc-root')
    if (!root || !node) return undefined

    // 吸顶偏移必须按 header 实测高度算：写死 55px 会被 header 压住
    // （header 高度随字体/缩放/是否显示副标题变化）。
    const sync = () => {
      const header = root.querySelector('.kfc-header')
      const offset = header ? Math.round(header.getBoundingClientRect().height) : 0
      node.style.setProperty('--kfc-market-top', `${offset}px`)
      setStuck(root.scrollTop > offset - 12)
    }
    const onScroll = () => setStuck(root.scrollTop > (ref.current?.offsetTop ?? 0) - 12)

    sync()
    root.addEventListener('scroll', onScroll, { passive: true })
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(sync) : null
    const header = root.querySelector('.kfc-header')
    if (observer && header) observer.observe(header)
    return () => {
      root.removeEventListener('scroll', onScroll)
      observer?.disconnect()
    }
  }, [])

  return h('section', { className: `kfc-market ${stuck ? 'stuck' : ''} ${collapsed ? 'isCollapsed' : ''}`, ref },
    h('div', { className: 'kfc-marketRow' },
      collapsed
        ? h('div', { className: 'kfc-marketCompact', id: 'kfc-market-list' },
          items.map((item) => h(Chip, {
            key: item.code,
            item,
            active: item.code === activeCode,
            onPick,
            t,
          })))
        : h('div', { className: 'kfc-marketScroll', id: 'kfc-market-list' },
          h('div', { className: 'kfc-marketGroup' },
            indices.map((item) => h(Tile, {
              key: item.code,
              item,
              active: item.code === activeCode,
              onPick,
              t,
            }))),
          metalItems.length > 0
            ? h('div', { className: 'kfc-marketGroup' },
              h('span', { className: 'kfc-marketGroupTitle' }, t('metalsGroup')),
              metalItems.map((item) => h(Tile, {
                key: item.code,
                item,
                active: item.code === activeCode,
                onPick,
                t,
              })))
            : null),
      loading && indices.length === 0
        ? h('span', { className: 'kfc-marketLoading' }, t('loadingShort'))
        : null,
      !collapsed && data?.breadth
        ? h(BreadthBar, { ...data.breadth, t })
        : null,
      h('button', {
        type: 'button',
        className: 'kfc-marketToggle',
        'aria-expanded': !collapsed,
        'aria-controls': 'kfc-market-list',
        'aria-label': collapsed ? t('marketExpand') : t('marketCollapse'),
        title: collapsed ? `${t('marketExpand')} · ${t('marketCollapsedHint')}` : t('marketCollapse'),
        onClick: onToggle,
      }, h(Chevron))))
}
