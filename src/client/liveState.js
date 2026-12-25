import React from 'react'

/**
 * 「本页会话内」存活的界面状态。
 *
 * DSH 的 main 插槽是 keyed 的：切到别的侧栏页（对话、插件市场…）时，插件面板会被
 * React 卸载；切回来时是一个全新的组件实例。以前所有 useState 都随卸载清空，于是
 * 每次打开插件都会先显示「正在恢复…」，重新请求 state / K 线 / 新闻，甚至把用户
 * 正看着的预测（或正跑到一半的预测）丢掉。
 *
 * 这里把这些状态放进模块级 Map：只在当前页面会话里保留（刷新页面仍走 Host 的
 * 持久化恢复），组件卸载后数据还在，重新挂载时直接作为初始值；同时绕开加载占位，
 * 让异步回来的结果继续写进同一份状态。
 */
const values = new Map()
const listeners = new Map()

export function useLiveState(key, initial) {
  const [, force] = React.useState(0)

  React.useEffect(() => {
    const listener = () => force((value) => value + 1)
    let set = listeners.get(key)
    if (!set) {
      set = new Set()
      listeners.set(key, set)
    }
    set.add(listener)
    return () => {
      set.delete(listener)
      if (set.size === 0) listeners.delete(key)
    }
  }, [key])

  // 首次进入本页会话才用初始值；之后永远读内存里的最新值（哪怕组件已卸载过）
  if (!values.has(key)) {
    values.set(key, typeof initial === 'function' ? initial() : initial)
  }
  const value = values.get(key)

  const setValue = React.useCallback((next) => {
    const prev = values.get(key)
    const resolved = typeof next === 'function' ? next(prev) : next
    if (Object.is(resolved, prev)) return
    values.set(key, resolved)
    const set = listeners.get(key)
    if (set) {
      for (const listener of set) listener()
    }
  }, [key])

  return [value, setValue]
}

/**
 * 模块级的「共享 ref」：跨挂载存活的可变小状态（计时起点、在途请求的 AbortController、
 * 已请求过的锚点……）。界面里按普通 ref 的 `.current` 读写即可。
 */
const live = {}

export function liveRef(name, initial = null) {
  if (!(name in live)) live[name] = initial
  return {
    get current() { return live[name] },
    set current(value) { live[name] = value },
  }
}