/**
 * AI 解读 + 融合研判面板。
 *
 * - 解读：把大盘、当前个股行情、预测分布、公告新闻、资金面与市场快讯交给 DSH 已配置的模型，
 *   流式输出一段解读。默认收起，点「解读」才请求（不浪费 token）。
 * - 融合研判不单独占按钮：它就是「预测 / 重新预测」的一部分。每次 KiT 预测完成、
 *   结果出来后会立刻自动发起一次大模型研判。模型基于 KiT 概率分布与大盘 / 技术面 /
 *   资金面 / 消息面的证据给出末端收益研判，服务端再做确定性融合：权重 = 0.5 × 模型信心，
 *   结果夹在 KiT 的 q05~q95 之间，分布宽度保持不变。
 *   融合后的产物是一段修正后的预测 K 线（蜡烛 + 平移后的分位带 + 统计量），由 Panel 作为
 *   主预测系列交给图表；这里的小框只保留收益变化、权重/信心/模型等摘要，
 *   依据与风险收进可折叠的「研判依据与风险」，不再铺成一段正文。
 *   失败时在融合框里点「重试」，完成后可在框里「重新研判」，不再和预测按钮并列。
 */
import React from 'react'
import { Markdown } from './Markdown.jsx'

const h = React.createElement

export function InsightPanel({
  state, text, model, error, onRun, onStop, onClear, t,
  fusion, onFuse,
}) {
  const running = state === 'running'
  const hasText = text !== ''
  const fusing = fusion?.state === 'running'
  const fused = fusion?.state === 'done'
  const pct = (value) => `${(value * 100).toFixed(2)}%`

  return h('div', { className: `kfc-insight ${running ? 'running' : ''}` },
    h('div', { className: 'kfc-insightBar' },
      h('span', { className: 'kfc-insightTitle' }, t('insightTitle')),
      model ? h('span', { className: 'kfc-insightModel', title: model }, model) : null,
      h('span', { className: 'kfc-insightSpacer' }),
      running
        ? h('button', { type: 'button', className: 'kfc-ghost', onClick: onStop }, t('cancel'))
        : h('button', {
          type: 'button',
          className: hasText ? 'kfc-ghost' : 'kfc-primary kfc-insightRun',
          onClick: onRun,
        }, hasText ? t('insightRedo') : t('insightRun')),
      hasText && !running
        ? h('button', { type: 'button', className: 'kfc-ghost', onClick: onClear }, t('insightClear'))
        : null),

    // 融合研判：KiT 先验 + 大模型研判（大盘 / 技术面 / 资金面 / 消息面）→ 确定性融合
    fusion?.state === 'error'
      ? h('div', { className: 'kfc-refineBox kfc-fusionBox kfc-fusionFailed' },
        h('div', { className: 'kfc-fusionFailedText' }, `${t('fusionFailed')}${fusion.error}`),
        h('button', { type: 'button', className: 'kfc-ghost kfc-fusionAgain', onClick: onFuse }, t('fusionRetry')))
      : null,
    fusing
      ? h('div', { className: 'kfc-refineBox kfc-fusionBox' },
        h('div', { className: 'kfc-fusionWorking' }, t('fusionWorking')))
      : null,
    fused
      ? h('div', { className: 'kfc-refineBox kfc-fusionBox' },
        h('div', { className: 'kfc-refineHead' },
          h('span', { className: 'kfc-refineLabel' }, t('fusionTitle')),
          Number.isFinite(fusion.kitRet) && Number.isFinite(fusion.ret)
            ? h('span', { className: 'kfc-refineDelta' }, `${pct(fusion.kitRet)} → `, h('b', null, pct(fusion.ret)))
            : (Number.isFinite(fusion.ret)
              ? h('span', { className: 'kfc-refineDelta' }, h('b', null, pct(fusion.ret)))
              : null),
          Number.isFinite(fusion.confidence)
            ? h('span', { className: 'kfc-refineConf', title: t('fusionWeightHint') },
              `${t('fusionWeight')} ${Math.round((fusion.weight ?? 0) * 100)}% · ${t('fusionConfidence')} ${Math.round(fusion.confidence * 100)}%`)
            : null,
          fusion.model ? h('span', { className: 'kfc-insightModel' }, fusion.model) : null),
        // 文字只是注脚：依据与风险默认折叠，主产物是图上那段修正后的预测 K 线
        (fusion.summary || fusion.drivers?.length || fusion.risks?.length)
          ? h('details', { className: 'kfc-fusionDetail' },
            h('summary', null, t('fusionBasis')),
            fusion.summary
              ? h('div', { className: 'kfc-fusionSummary' }, fusion.summary)
              : null,
            fusion.drivers?.length
              ? h('ul', { className: 'kfc-fusionDrivers' },
                fusion.drivers.map((driver, index) => h('li', { key: index, className: 'kfc-fusionDriver' },
                  driver.dim ? h('span', { className: 'kfc-chip' }, driver.dim) : null,
                  driver.view ? h('span', { className: 'kfc-fusionView' }, driver.view) : null,
                  h('span', { className: 'kfc-fusionText' }, driver.text))))
              : null,
            fusion.risks?.length
              ? h('div', { className: 'kfc-fusionRisks' }, `${t('fusionRisks')}${fusion.risks.join('；')}`)
              : null)
          : null,
        h('div', { className: 'kfc-fusionFoot' },
          h('div', { className: 'kfc-refineNote' },
            fusion.outOfBand
              ? `${t('fusionClamped')}${Number.isFinite(fusion.rawRet) ? `（原始 ${pct(fusion.rawRet)}）` : ''}`
              : t('fusionNote')),
          h('button', { type: 'button', className: 'kfc-ghost kfc-fusionAgain', onClick: onFuse }, t('fusionRedo'))))
      : null,

    error
      ? h('div', { className: 'kfc-insightError' }, error)
      : null,

    hasText
      ? h('div', { className: 'kfc-insightText' },
        h(Markdown, { text }),
        running ? h('span', { className: 'kfc-caret' }) : null)
      : (running
        ? h('div', { className: 'kfc-insightHint' }, t('insightWorking'))
        : h('div', { className: 'kfc-insightHint' }, t('insightHint'))))
}
