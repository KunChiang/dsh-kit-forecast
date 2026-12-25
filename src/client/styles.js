/** KiT 走势预测 —— 面板样式。只使用 --dsw-alias-* 主题令牌，浅色/深色自动跟随。 */

export const STYLES = `
.kfc-root {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  overflow-y: auto;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  container-type: inline-size;
  container-name: kfc;
}
.kfc-root *, .kfc-root *::before, .kfc-root *::after { box-sizing: border-box; }

/* 头部 ------------------------------------------------------------------ */
.kfc-header {
  position: sticky;
  top: 0;
  z-index: 6;
  flex: none;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 20px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 92%, transparent);
  backdrop-filter: blur(8px);
}
.kfc-mark {
  display: grid;
  place-items: center;
  width: 34px; height: 34px;
  flex: none;
  border-radius: 10px;
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);
}
.kfc-headCopy { min-width: 0; flex: 1; }
.kfc-title {
  display: flex; align-items: baseline; gap: 8px;
  margin: 0;
  font-size: 15px; font-weight: 600; letter-spacing: .01em;
}
.kfc-title small {
  font-size: 11px; font-weight: 500;
  color: var(--dsw-alias-label-secondary);
  letter-spacing: .04em;
}
.kfc-sub {
  margin: 2px 0 0;
  font-size: 12px; line-height: 1.4;
  color: var(--dsw-alias-label-secondary);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.kfc-headActions { display: flex; align-items: center; gap: 8px; flex: none; }
.kfc-ghost.ok { color: var(--dsw-alias-state-success-primary); }
.kfc-ghost.warn { color: var(--dsw-alias-state-warn-primary); }

/* 按钮 ------------------------------------------------------------------ */
.kfc-root button { font: inherit; }
.kfc-ghost, .kfc-primary, .kfc-run, .kfc-scale, .kfc-suggestItem {
  cursor: pointer;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  transition: background .15s ease, border-color .15s ease, color .15s ease;
}
.kfc-ghost {
  padding: 5px 10px;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary);
}
.kfc-ghost:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.kfc-primary {
  padding: 7px 14px;
  font-size: 13px; font-weight: 600;
  border-color: transparent;
  background: var(--dsw-alias-brand-primary);
  color: #fff;
}
.kfc-primary:hover { filter: brightness(1.05); }
.kfc-run {
  padding: 7px 16px;
  font-size: 13px; font-weight: 600;
  border-color: transparent;
  background: var(--dsw-alias-brand-primary);
  color: #fff;
}
.kfc-run:disabled { opacity: .6; cursor: progress; }

/* 初始化 ---------------------------------------------------------------- */
.kfc-setup {
  margin: 14px 20px 0;
  padding: 14px 16px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1);
}
.kfc-setupTitle { font-size: 13px; font-weight: 600; }
.kfc-setupBody {
  margin-top: 6px;
  font-size: 12px; line-height: 1.65;
  color: var(--dsw-alias-label-secondary);
}
.kfc-setupFacts {
  display: flex; flex-wrap: wrap; gap: 6px 14px;
  margin-top: 10px;
  font-size: 11.5px;
  color: var(--dsw-alias-label-secondary);
}
.kfc-setupActions { display: flex; gap: 8px; margin-top: 12px; }
.kfc-logPane { padding: 12px 16px; }
.kfc-log {
  margin: 8px 0 0;
  max-height: 160px;
  overflow: auto;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px; line-height: 1.6;
  color: var(--dsw-alias-label-secondary);
  white-space: pre-wrap;
  word-break: break-all;
}

/* 工具条 ---------------------------------------------------------------- */
.kfc-toolbar {
  flex: none;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 20px;
  flex-wrap: wrap;
}
.kfc-searchWrap { position: relative; flex: 1 1 220px; min-width: 180px; }
.kfc-search {
  width: 100%;
  padding: 7px 11px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit; font-size: 13px;
  outline: none;
}
.kfc-search:focus { border-color: var(--dsw-alias-brand-primary); }
.kfc-suggest {
  position: absolute;
  z-index: 20;
  top: calc(100% + 4px);
  left: 0; right: 0;
  max-height: 240px; overflow: auto;
  padding: 4px;
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  box-shadow: 0 10px 28px rgba(0,0,0,.14);
}
.kfc-suggestItem {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  width: 100%;
  padding: 6px 9px;
  border: none;
  background: transparent;
  text-align: left;
  font-size: 13px;
}
.kfc-suggestItem:hover { background: var(--dsw-alias-bg-layer-2); }
.kfc-suggestCode { font-size: 11.5px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }

.kfc-scales {
  display: inline-flex;
  padding: 2px;
  border-radius: 9px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
}
.kfc-scale {
  padding: 5px 9px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.kfc-scale:hover { color: var(--dsw-alias-label-primary); }
.kfc-scale.active {
  background: var(--dsw-alias-brand-primary);
  color: #fff;
}
.kfc-selectScale { min-width: 168px; font-variant-numeric: tabular-nums; }
.kfc-select {
  padding: 6px 8px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit; font-size: 12.5px;
}
.kfc-check {
  display: inline-flex; align-items: center; gap: 5px;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  user-select: none;
}

/* 行情条 ---------------------------------------------------------------- */
.kfc-quote {
  flex: none;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 8px 20px 10px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
/* 左侧内容自己换行，主按钮永远贴在右边、不会掉到下一行 */
.kfc-quoteMain {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: baseline;
  gap: 6px 14px;
  flex-wrap: wrap;
}
.kfc-quoteSpacer { flex: 1 1 0; }
.kfc-quoteName { display: flex; align-items: baseline; gap: 8px; font-size: 14px; }
.kfc-quoteName b { font-weight: 600; }
.kfc-quoteName span { font-size: 11.5px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }
.kfc-quotePrice {
  font-size: 20px; font-weight: 650;
  font-variant-numeric: tabular-nums;
  display: flex; align-items: baseline; gap: 8px;
}
.kfc-quotePrice span { font-size: 12.5px; font-weight: 500; }
.kfc-quotePrice.up, .kfc-statValue.up { color: #e04a4a; }
.kfc-quotePrice.down, .kfc-statValue.down { color: #22a06b; }
.kfc-quoteMeta {
  display: flex; flex-wrap: wrap; gap: 4px 12px;
  font-size: 11.5px;
  color: var(--dsw-alias-label-secondary);
  font-variant-numeric: tabular-nums;
}
.kfc-quoteSpacer { flex: 1 1 0; }
.kfc-chip {
  padding: 1px 7px;
  border-radius: 999px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  font-size: 11px;
}
.kfc-chip.warn { color: var(--dsw-alias-state-warn-primary); }

/* 主体 ------------------------------------------------------------------ */
.kfc-main { flex: 1; min-height: 0; padding: 12px 20px 6px; display: flex; flex-direction: column; gap: 12px; }

.kfc-progressPane {
  padding: 16px 18px;
  border-radius: 12px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
}
.kfc-progressHead { display: flex; align-items: center; gap: 10px; font-size: 13px; }
.kfc-progressHead b { font-weight: 600; }
.kfc-elapsed { margin-left: auto; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; font-size: 12px; }
.kfc-spinner {
  width: 12px; height: 12px; flex: none;
  border-radius: 50%;
  border: 2px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 30%, transparent);
  border-top-color: var(--dsw-alias-brand-primary);
  animation: kfc-spin .8s linear infinite;
}
@keyframes kfc-spin { to { transform: rotate(360deg); } }
.kfc-bar {
  margin-top: 12px;
  height: 6px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2);
  overflow: hidden;
}
.kfc-bar i {
  display: block; height: 100%;
  border-radius: 999px;
  background: var(--dsw-alias-brand-primary);
  transition: width .25s ease;
}
.kfc-progressHint {
  margin-top: 8px;
  font-size: 11.5px; line-height: 1.6;
  color: var(--dsw-alias-label-secondary);
}

.kfc-errorPane {
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 40%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, transparent);
  font-size: 12.5px;
  display: flex; flex-direction: column; gap: 8px;
}
.kfc-errorPane b { color: var(--dsw-alias-state-error-primary); }
.kfc-errorPane button { align-self: flex-start; }

.kfc-chart {
  position: relative;
  border-radius: 12px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  padding: 6px 4px 2px;
  overflow: hidden;
}
.kfc-chart canvas { display: block; width: 100%; }
.kfc-tip {
  position: absolute;
  /* 位置由 JS 跟着鼠标算，这里只兜底 */
  top: 38px; right: 74px;
  min-width: 116px;
  padding: 7px 9px;
  z-index: 5;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 92%, transparent);
  backdrop-filter: blur(6px);
  font-size: 11px;
  pointer-events: none;
  font-variant-numeric: tabular-nums;
}
.kfc-tipLabel { margin-bottom: 3px; color: var(--dsw-alias-label-secondary); }
.kfc-tipRow { display: flex; justify-content: space-between; gap: 12px; line-height: 1.55; }
.kfc-tipRow b { font-weight: 600; }

.kfc-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(132px, 1fr));
  gap: 10px;
}
.kfc-statCard {
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
}
.kfc-statLabel { font-size: 11px; color: var(--dsw-alias-label-secondary); }
.kfc-statValue {
  margin-top: 4px;
  font-size: 16px; font-weight: 650;
  font-variant-numeric: tabular-nums;
  letter-spacing: .01em;
}
.kfc-statHint {
  margin-top: 3px;
  font-size: 11px;
  color: var(--dsw-alias-label-secondary);
  font-variant-numeric: tabular-nums;
}

.kfc-empty {
  flex: 1;
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  gap: 10px;
  padding: 40px 20px;
  text-align: center;
  color: var(--dsw-alias-label-secondary);
}
.kfc-emptyTitle { font-size: 14px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.kfc-emptyBody { max-width: 460px; font-size: 12.5px; line-height: 1.7; }

.kfc-footNote {
  padding: 4px 0 14px;
  font-size: 11px; line-height: 1.6;
  color: var(--dsw-alias-label-secondary);
}

@container kfc (max-width: 620px) {
  /* 窄容器下涨跌家数只留两行文字，把宽度让给指数 / 贵金属那一行 */
  .kfc-breadth { width: auto; }
  .kfc-breadthBar { display: none; }
  .kfc-breadthText { flex-direction: column; gap: 0; line-height: 14px; }
  .kfc-toolbar { padding: 10px 14px; }
  .kfc-header { padding: 11px 14px; }
  .kfc-main { padding: 10px 14px 6px; }
  .kfc-quote { padding: 2px 14px 8px; }
  .kfc-sub { display: none; }
  .kfc-stats { grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); }
}

/* 加载态 --------------------------------------------------------------- */
.kfc-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 100%;
  font-size: 13px;
  color: var(--dsw-alias-label-secondary);
}

/* 常用股票 chips -------------------------------------------------------- */
.kfc-chips {
  flex: none;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 20px 10px;
  flex-wrap: wrap;
}
.kfc-chipsLabel {
  font-size: 11px;
  color: var(--dsw-alias-label-secondary);
  letter-spacing: .04em;
  margin-right: 2px;
}
.kfc-chipItem {
  display: inline-flex;
  align-items: stretch;
  border-radius: 999px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  overflow: hidden;
  max-width: 230px;
}
.kfc-chipItem.active {
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 55%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent);
}
.kfc-chipMain {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px 3px 9px;
  border: none;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 11.5px;
  cursor: pointer;
  min-width: 0;
}
.kfc-chipMain b {
  font-weight: 550;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.kfc-chipMain span {
  color: var(--dsw-alias-label-secondary);
  font-variant-numeric: tabular-nums;
  font-size: 10.5px;
}
.kfc-chipMain svg { flex: none; color: var(--dsw-alias-label-secondary); }
.kfc-chipItem.active .kfc-chipMain svg { color: var(--dsw-alias-brand-primary); }
.kfc-chipItem:hover { background: var(--dsw-alias-bg-layer-2); }
.kfc-chipDrop {
  padding: 0 6px;
  border: none;
  border-left: 1px solid var(--dsw-alias-border-l1);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 1;
  cursor: pointer;
}
.kfc-chipDrop:hover { color: var(--dsw-alias-state-error-primary); }

/* 收藏按钮 ------------------------------------------------------------- */
.kfc-iconBtn {
  display: inline-grid;
  place-items: center;
  width: 30px;
  height: 28px;
  padding: 0;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  transition: color .15s ease, background .15s ease, border-color .15s ease;
}
.kfc-iconBtn:hover:not(:disabled) { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2); }
.kfc-iconBtn.on {
  color: var(--dsw-alias-brand-primary);
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent);
}
.kfc-iconBtn:disabled { opacity: .45; cursor: default; }

/* 刷新中的轻提示 -------------------------------------------------------- */
.kfc-livePill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent);
}
.kfc-spinner.sm {
  width: 9px;
  height: 9px;
  border-width: 1.5px;
}

/* 结果区：刷新时保留旧图，只加一条细进度 ------------------------------- */
.kfc-resultPane { position: relative; display: flex; flex-direction: column; gap: 12px; }
.kfc-resultPane.refreshing { opacity: .96; }
.kfc-refreshBar {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 2px;
  border-radius: 2px;
  overflow: hidden;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent);
  z-index: 3;
}
.kfc-refreshBar i {
  display: block;
  height: 100%;
  background: var(--dsw-alias-brand-primary);
  transition: width .3s ease;
}
.kfc-statCard.stale .kfc-statValue { opacity: .55; }

/* 非阻断提示条 --------------------------------------------------------- */
.kfc-notice {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 9px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 35%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, transparent);
  font-size: 12px;
  color: var(--dsw-alias-label-primary);
}
.kfc-notice span { flex: 1; min-width: 0; }

.kfc-emptyHint {
  margin-top: 4px;
  max-width: 460px;
  font-size: 11.5px;
  line-height: 1.65;
  opacity: .8;
}

/* 跟随中标记 ------------------------------------------------------------ */
.kfc-chip.live {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--dsw-alias-brand-primary);
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 32%, transparent);
}
.kfc-dot {
  width: 5px; height: 5px;
  border-radius: 50%;
  background: currentColor;
  animation: kfc-pulse 1.6s ease-in-out infinite;
}
@keyframes kfc-pulse {
  0%, 100% { opacity: .35; }
  50% { opacity: 1; }
}

/* 对比历史 ------------------------------------------------------------- */
.kfc-check.on { color: var(--dsw-alias-brand-primary); }

.kfc-compare {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  font-size: 11.5px;
}
.kfc-compareLabel {
  color: var(--dsw-alias-label-secondary);
  letter-spacing: .03em;
}
.kfc-compareItem {
  display: inline-flex;
  align-items: baseline;
  gap: 5px;
  padding: 2px 8px;
  border-radius: 999px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-2);
  font-variant-numeric: tabular-nums;
}
.kfc-compareItem i {
  font-style: normal;
  font-size: 10.5px;
  color: var(--dsw-alias-label-secondary);
}
.kfc-compareItem b { font-weight: 600; color: #f0a44a; }
.kfc-compareItem span { color: var(--dsw-alias-label-primary); }
.kfc-compareItem em {
  font-style: normal;
  font-size: 10px;
  color: var(--dsw-alias-label-secondary);
  opacity: .8;
}
.kfc-compareItem.hit { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 35%, transparent); }
.kfc-compareItem.miss { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 35%, transparent); }
.kfc-compareNote {
  margin-left: auto;
  color: var(--dsw-alias-label-secondary);
  font-size: 10.5px;
}

/* 现价标记 ------------------------------------------------------------- */
.kfc-liveDot {
  display: inline-block;
  width: 7px; height: 7px;
  margin-right: 6px;
  border-radius: 50%;
  background: #6ec1ff;
  box-shadow: 0 0 0 0 rgba(110,193,255,.7);
  animation: kfc-liveRing 1.8s ease-out infinite;
  vertical-align: middle;
}
@keyframes kfc-liveRing {
  0% { box-shadow: 0 0 0 0 rgba(110,193,255,.55); }
  70% { box-shadow: 0 0 0 7px rgba(110,193,255,0); }
  100% { box-shadow: 0 0 0 0 rgba(110,193,255,0); }
}
.kfc-tickAge { opacity: .75; }

/* 图表工具条与缩放 ----------------------------------------------------- */
.kfc-chart { cursor: crosshair; }
.kfc-chart.dragging { cursor: grabbing; }
.kfc-chartTools {
  position: absolute;
  top: 8px; right: 74px;
  z-index: 4;
  display: flex;
  gap: 4px;
}
.kfc-chartTools button {
  min-width: 24px;
  height: 22px;
  padding: 0 7px;
  border-radius: 6px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 88%, transparent);
  backdrop-filter: blur(6px);
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 11.5px;
  line-height: 1;
  cursor: pointer;
  transition: color .15s ease, border-color .15s ease;
}
.kfc-chartTools button:hover {
  color: var(--dsw-alias-label-primary);
  border-color: var(--dsw-alias-border-l2);
}
.kfc-chartTools button.wide { padding: 0 9px; }
.kfc-zoomHint {
  position: absolute;
  left: 10px;
  bottom: 24px;
  font-size: 10.5px;
  color: var(--dsw-alias-label-secondary);
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 80%, transparent);
  padding: 2px 7px;
  border-radius: 999px;
}

/* 悬停浮层：更清楚的数值面板 ------------------------------------------- */
.kfc-tip {
  min-width: 152px;
  padding: 8px 10px;
  font-size: 11.5px;
}
.kfc-tipHead {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 5px;
  padding-bottom: 5px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
.kfc-tipKind {
  padding: 0 5px;
  border-radius: 4px;
  font-size: 10px;
  line-height: 15px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
}
.kfc-tip.kind-pred .kfc-tipKind {
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent);
}
.kfc-tipLabel {
  color: var(--dsw-alias-label-secondary);
  font-variant-numeric: tabular-nums;
  margin-left: auto;
}
.kfc-tipRow { line-height: 1.7; }
.kfc-tipRow span { color: var(--dsw-alias-label-secondary); }
.kfc-tipRow b { font-weight: 600; font-variant-numeric: tabular-nums; }
.kfc-tipRow b.up { color: #e04a4a; }
.kfc-tipRow b.down { color: #22a06b; }
.kfc-tipRow b.warn { color: var(--dsw-alias-state-warn-primary); }
.kfc-tipRow span,
.kfc-tipRow b { white-space: nowrap; }
.kfc-tipSec + .kfc-tipSec {
  margin-top: 5px;
  padding-top: 5px;
  border-top: 1px dashed var(--dsw-alias-border-l1);
}
.kfc-tipSecTitle {
  margin-bottom: 1px;
  font-size: 10px;
  letter-spacing: 0.02em;
  color: var(--dsw-alias-label-secondary);
  opacity: 0.85;
}
.kfc-tip.kind-ai .kfc-tipKind {
  color: #f59e0b;
  background: color-mix(in srgb, #f59e0b 14%, transparent);
}

/* 行情预览 / 预测过期 --------------------------------------------------- */
.kfc-previewBar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px dashed var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-1);
  font-size: 12px;
  color: var(--dsw-alias-label-secondary);
}
.kfc-previewBar span { flex: 1; min-width: 0; }
.kfc-previewBar button { flex: none; padding: 5px 14px; }

.kfc-staleBar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 12px;
  border-radius: 9px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 30%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, transparent);
  font-size: 11.5px;
  color: var(--dsw-alias-label-primary);
}
.kfc-staleBar .kfc-dot { color: var(--dsw-alias-brand-primary); background: currentColor; }
.kfc-staleBar span:nth-child(2) { flex: 1; min-width: 0; }
.kfc-staleBar button { padding: 3px 10px; }

/* 预测进度覆盖层 ------------------------------------------------------- */
.kfc-canvasArea {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  /* 关键：flex 子项默认 min-height:auto 会让容器塌陷，而结果面板比容器高，
     溢出部分就压在下面的 AI 解读面板上、挡住它的按钮（点不到）。
     这里让容器高度由内容撑开。 */
  min-height: auto;
  isolation: isolate;
}
.kfc-canvasArea > .kfc-resultPane,
.kfc-canvasArea > .kfc-empty,
.kfc-canvasArea > .kfc-previewBar { flex: none; }

.kfc-overlay {
  position: absolute;
  inset: 0;
  z-index: 8;
  display: grid;
  place-items: center;
  border-radius: 12px;
  /* 只轻微压暗，让图表仍然清晰可读（之前 42% 太黑，图像糊成一片） */
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 18%, transparent);
  animation: kfc-fadeIn .18s ease;
}
@keyframes kfc-fadeIn { from { opacity: 0 } to { opacity: 1 } }

.kfc-overlayCard {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 20px;
  min-width: 320px;
  border-radius: 14px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 96%, transparent);
  box-shadow: 0 12px 34px rgba(0, 0, 0, .28);
}

.kfc-ring {
  position: relative;
  flex: none;
  width: 56px;
  height: 56px;
  display: grid;
  place-items: center;
  color: var(--dsw-alias-brand-primary);
}
.kfc-ring svg { position: absolute; inset: 0; }
.kfc-ringText {
  position: relative;
  font-size: 11.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-primary);
  letter-spacing: .01em;
}

.kfc-overlayText {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
  flex: 1;
}
.kfc-overlayText b {
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.kfc-overlayText span {
  font-size: 11.5px;
  color: var(--dsw-alias-label-secondary);
  font-variant-numeric: tabular-nums;
}

.kfc-overlayCancel { flex: none; padding: 5px 11px; }

@container kfc (max-width: 560px) {
  .kfc-overlayCard { min-width: 0; width: calc(100% - 32px); gap: 10px; padding: 12px 14px; }
  .kfc-overlayCancel { padding: 4px 8px; }
}

/* 自绘下拉框 ----------------------------------------------------------- */
.kfc-dd { position: relative; flex: none; }
.kfc-ddTrigger {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  padding: 6px 9px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12.5px;
  text-align: left;
  cursor: pointer;
  transition: border-color .15s ease, background .15s ease;
}
.kfc-ddTrigger:hover { border-color: var(--dsw-alias-border-l2); }
.kfc-dd.open .kfc-ddTrigger {
  border-color: var(--dsw-alias-brand-primary);
  background: var(--dsw-alias-bg-layer-2);
}
.kfc-ddValue {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.kfc-ddCaret {
  flex: none;
  color: var(--dsw-alias-label-secondary);
  transition: transform .16s ease;
}
.kfc-dd.open .kfc-ddCaret { transform: rotate(180deg); }

.kfc-ddList {
  position: absolute;
  z-index: 30;
  top: calc(100% + 5px);
  left: 0;
  min-width: 100%;
  max-height: 288px;
  overflow: auto;
  padding: 4px;
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  box-shadow: 0 14px 34px rgba(0, 0, 0, .3);
  animation: kfc-ddIn .12s ease;
}
.kfc-ddList.right { left: auto; right: 0; }
@keyframes kfc-ddIn {
  from { opacity: 0; transform: translateY(-3px); }
  to { opacity: 1; transform: none; }
}
.kfc-ddItem {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 7px 9px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12.5px;
  text-align: left;
  cursor: pointer;
}
.kfc-ddItem.active { background: var(--dsw-alias-bg-layer-2); }
.kfc-ddItem.selected { color: var(--dsw-alias-brand-primary); }
.kfc-ddItemLabel { flex: 1; min-width: 0; white-space: nowrap; }
.kfc-ddItemHint {
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}
.kfc-ddCheck { flex: none; }

/* 行情条里的主按钮 ----------------------------------------------------- */
.kfc-quote.empty .kfc-quoteName b { color: var(--dsw-alias-label-secondary); font-weight: 500; }
.kfc-runInline {
  flex: none;
  margin-left: 4px;
  padding: 7px 18px;
  box-shadow: 0 2px 10px color-mix(in srgb, var(--dsw-alias-brand-primary) 26%, transparent);
}
.kfc-runInline:disabled { box-shadow: none; }

/* 工具栏里去掉主按钮后，让它自然收尾 */
.kfc-toolbar { padding-bottom: 10px; }

/* 公告 / 新闻 ---------------------------------------------------------- */
.kfc-news {
  display: flex;
  flex-direction: column;
  min-width: 0;
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  overflow: hidden;
}
.kfc-newsBar {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: none;
  height: 46px;
  padding: 0 10px 0 14px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
.kfc-newsTitle {
  font-size: 12px;
  color: var(--dsw-alias-label-secondary);
  letter-spacing: .04em;
  margin-right: 4px;
}
.kfc-newsTab {
  padding: 3px 9px;
  border-radius: 999px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 11.5px;
  cursor: pointer;
  transition: color .15s ease, background .15s ease;
}
.kfc-newsTab:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2); }
.kfc-newsTab.active {
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);
}
.kfc-newsRefresh { padding: 2px 9px; font-size: 11px; }
.kfc-newsRefresh:disabled { opacity: .55; cursor: default; }
.kfc-newsLoading, .kfc-newsError {
  margin-left: auto;
  font-size: 11px;
  color: var(--dsw-alias-label-secondary);
}
.kfc-newsError { color: var(--dsw-alias-state-warn-primary); }

.kfc-newsList {
  flex: 1 1 auto;
  min-height: 0;
  margin: 0;
  padding: 4px 0;
  list-style: none;
  overflow: auto;
}
.kfc-newsItem {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 5px 12px;
  font-size: 12px;
  line-height: 1.5;
}
.kfc-newsItem:hover { background: var(--dsw-alias-bg-layer-2); }
.kfc-newsDate {
  flex: none;
  width: 44px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}
.kfc-newsTag {
  flex: none;
  max-width: 116px;
  padding: 0 6px;
  border-radius: 4px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 10.5px;
  line-height: 17px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.kfc-newsLink {
  flex: 1;
  min-width: 0;
  color: var(--dsw-alias-label-primary);
  text-decoration: none;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
a.kfc-newsLink:hover { color: var(--dsw-alias-brand-primary); text-decoration: underline; }
.kfc-newsEmpty {
  flex: 1 1 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px 12px;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary);
  text-align: center;
}

/* 大盘概览 ------------------------------------------------------------- */
.kfc-market {
  flex: none;
  padding: 0 10px 7px;
  /* 吸顶在 header 下方：偏移由脚本按 header 实测高度注入，避免被 header 压住 */
  position: sticky;
  top: var(--kfc-market-top, 0px);
  z-index: 5;
  background: var(--dsw-alias-bg-base);
  border-bottom: 1px solid transparent;
  transition: border-color .18s ease, box-shadow .18s ease;
}
/* 滚动后加一条分隔线，避免指数文字和下面内容糊在一起 */
.kfc-market.stuck {
  border-bottom-color: var(--dsw-alias-border-l1);
  box-shadow: 0 6px 14px -10px rgba(0, 0, 0, .5);
}
/* 一行布局：展开态「指数 + 贵金属 + 涨跌家数 + 折叠按钮」，折叠态「紧凑块 + 按钮」 */
.kfc-marketRow {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
/* 展开态：不换行；容器比内容窄时这一行横向滚动 */
.kfc-marketScroll {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 1px 0 2px;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: thin;
  scrollbar-color: var(--dsw-alias-border-l2) transparent;
}
.kfc-marketScroll::-webkit-scrollbar { height: 4px; }
.kfc-marketScroll::-webkit-scrollbar-thumb { background: var(--dsw-alias-border-l2); border-radius: 2px; }
.kfc-marketScroll::-webkit-scrollbar-track { background: transparent; }
/* 指数/贵金属各自成组，组内也不再换行；组与组之间靠标题上的左边线分隔 */
.kfc-marketGroup {
  flex: none;
  display: flex;
  flex-wrap: nowrap;
  align-items: stretch;
  gap: 3px;
}
.kfc-marketGroupTitle {
  align-self: center;
  display: inline-flex;
  align-items: center;
  padding: 0 2px 0 9px;
  border-left: 1px solid var(--dsw-alias-border-l1);
  font-size: 10.5px;
  line-height: 26px;
  color: var(--dsw-alias-label-secondary);
  white-space: nowrap;
}
.kfc-index {
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1px;
  padding: 4px 7px;
  border-radius: 8px;
  border: 1px solid transparent;
  background: transparent;
  font: inherit;
  cursor: pointer;
  transition: background .15s ease, border-color .15s ease;
}
.kfc-index:hover { background: var(--dsw-alias-bg-layer-1); }
.kfc-index.active {
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, transparent);
}
.kfc-indexName {
  font-size: 10.5px;
  color: var(--dsw-alias-label-secondary);
  line-height: 14px;
  white-space: nowrap;
}
.kfc-indexPrice {
  font-size: 12.5px;
  font-weight: 600;
  line-height: 17px;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-primary);
}
.kfc-indexChg {
  font-size: 10.5px;
  line-height: 14px;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-secondary);
}
.kfc-index.up .kfc-indexPrice, .kfc-index.up .kfc-indexChg { color: #e04a4a; }
.kfc-index.down .kfc-indexPrice, .kfc-index.down .kfc-indexChg { color: var(--dsw-alias-state-success-primary); }
.kfc-marketLoading {
  flex: none;
  align-self: center;
  font-size: 11.5px;
  color: var(--dsw-alias-label-secondary);
  padding: 0 8px;
}
/* 折叠态：只留「名称 + 涨跌%」的紧凑块，flex 均分整行，永不换行 */
.kfc-marketCompact {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: stretch;
  gap: 2px;
  padding: 1px 0;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: thin;
  scrollbar-color: var(--dsw-alias-border-l2) transparent;
}
.kfc-marketCompact::-webkit-scrollbar { height: 3px; }
.kfc-marketCompact::-webkit-scrollbar-thumb { background: var(--dsw-alias-border-l2); border-radius: 2px; }
.kfc-mchip {
  flex: 1 0 52px;
  min-width: 52px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3px 4px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: transparent;
  font: inherit;
  cursor: pointer;
  transition: background .15s ease, border-color .15s ease;
}
.kfc-mchip:hover { background: var(--dsw-alias-bg-layer-1); }
.kfc-mchip.active {
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, transparent);
}
.kfc-mchipName {
  max-width: 100%;
  font-size: 10px;
  line-height: 13px;
  color: var(--dsw-alias-label-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.kfc-mchipChg {
  font-size: 10.5px;
  line-height: 13px;
  font-variant-numeric: tabular-nums;
}
.kfc-mchip.up .kfc-mchipChg { color: #e04a4a; }
.kfc-mchip.down .kfc-mchipChg { color: var(--dsw-alias-state-success-primary); }
/* 折叠 / 展开箭头 */
.kfc-marketToggle {
  flex: none;
  align-self: center;
  width: 24px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  transition: background .15s ease, color .15s ease;
}
.kfc-marketToggle:hover { background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); }
.kfc-marketToggle svg { transition: transform .18s ease; }
.kfc-marketToggle[aria-expanded="true"] svg { transform: rotate(180deg); }

.kfc-breadth {
  flex: none;
  width: 148px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.kfc-breadthBar {
  display: flex;
  height: 5px;
  border-radius: 3px;
  overflow: hidden;
  background: var(--dsw-alias-bg-layer-2);
}
.kfc-breadthBar i { display: block; height: 100%; }
.kfc-breadthBar .up { background: #e04a4a; }
.kfc-breadthBar .down { background: var(--dsw-alias-state-success-primary); }
.kfc-breadthBar .flat { background: var(--dsw-alias-label-secondary); opacity: .4; }
.kfc-breadthText {
  display: flex;
  justify-content: space-between;
  font-size: 10.5px;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-secondary);
}
.kfc-breadthText .up { color: #e04a4a; }
.kfc-breadthText .down { color: var(--dsw-alias-state-success-primary); }

.kfc-metalsNote {
  padding: 11px 13px;
  border: 1px dashed var(--dsw-alias-border-l1);
  border-radius: 10px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
  line-height: 18px;
  background: var(--dsw-alias-bg-layer-1);
}

/* AI 解读 -------------------------------------------------------------- */
.kfc-insight {
  display: flex;
  flex-direction: column;
  min-width: 0;
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  overflow: hidden;
}
.kfc-insight.running { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 40%, transparent); }
.kfc-insightBar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
  height: 46px;
  padding: 0 10px 0 14px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
.kfc-insightTitle {
  font-size: 12px;
  color: var(--dsw-alias-label-secondary);
  letter-spacing: .04em;
}
.kfc-insightModel {
  max-width: 220px;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 10.5px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.kfc-insightSpacer { flex: 1; }
.kfc-insightBar button {
  padding: 5px 12px;
  font-size: 12px;
  line-height: 18px;
  border-radius: 7px;
}
.kfc-insightBar .kfc-insightRun { padding: 5px 14px; }
.kfc-insightText {
  flex: 1 1 auto;
  min-height: 0;
  padding: 12px 14px;
  font-size: 12.5px;
  line-height: 1.72;
  word-break: break-word;
  overflow: auto;
  color: var(--dsw-alias-label-primary);
}
.kfc-insightHint {
  /* 与消息面并排时未生成解读的卡片会被拉到同高，
     这里撑满并垂直居中，避免上方一大片空白像加载失败 */
  flex: 1 1 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 14px 20px;
  font-size: 12px;
  line-height: 1.65;
  color: var(--dsw-alias-label-secondary);
}
.kfc-insightError {
  margin: 10px 12px 0;
  padding: 8px 10px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 12%, transparent);
  color: var(--dsw-alias-state-warn-primary);
  font-size: 11.5px;
}
.kfc-caret {
  display: inline-block;
  width: 6px;
  height: 14px;
  margin-left: 2px;
  vertical-align: text-bottom;
  background: var(--dsw-alias-brand-primary);
  animation: kfc-blink 1s steps(2) infinite;
}
@keyframes kfc-blink { 50% { opacity: 0 } }

/* AI 修正结果 --------------------------------------------------------- */
.kfc-refineBox {
  margin: 10px 12px 12px;
  padding: 10px 12px;
  border-radius: 9px;
  border: 1px dashed color-mix(in srgb, #f59e0b 42%, transparent);
  background: color-mix(in srgb, #f59e0b 7%, transparent);
}
.kfc-refineHead {
  display: flex;
  align-items: baseline;
  gap: 8px;
  flex-wrap: wrap;
}
.kfc-refineLabel { font-size: 11.5px; color: var(--dsw-alias-label-secondary); }
.kfc-refineDelta {
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-primary);
}
.kfc-refineDelta b { color: #f59e0b; }
.kfc-refineConf { font-size: 11px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }
.kfc-refineReasons {
  margin: 7px 0 0;
  padding-left: 16px;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--dsw-alias-label-primary);
}
.kfc-refineNote {
  margin-top: 7px;
  font-size: 10.5px;
  color: var(--dsw-alias-label-secondary);
}

/* 融合研判 ------------------------------------------------------------- */
.kfc-fusionWorking {
  font-size: 11.5px;
  color: var(--dsw-alias-label-secondary);
  animation: kfc-pulse 1.4s ease-in-out infinite;
}
@keyframes kfc-pulse { 50% { opacity: 0.55 } }
.kfc-fusionSummary {
  margin-top: 7px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--dsw-alias-label-primary);
}
.kfc-fusionDrivers {
  margin: 7px 0 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.kfc-fusionDriver {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 11.5px;
  line-height: 1.55;
  color: var(--dsw-alias-label-primary);
}
.kfc-fusionDriver .kfc-chip {
  flex: none;
  color: var(--dsw-alias-label-secondary);
}
.kfc-fusionView {
  flex: none;
  font-size: 11px;
  font-weight: 600;
  color: #f59e0b;
}
.kfc-fusionView.bear { color: var(--dsw-alias-state-success-primary); }
.kfc-fusionView.bull { color: #e04a4a; }
.kfc-fusionText { flex: 1 1 180px; min-width: 0; }
.kfc-fusionRisks {
  margin-top: 7px;
  font-size: 11px;
  line-height: 1.5;
  color: var(--dsw-alias-state-warn-primary);
}
.kfc-fusionFoot {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  margin-top: 7px;
}
.kfc-fusionFoot .kfc-refineNote { margin-top: 0; flex: 1 1 auto; min-width: 0; }
.kfc-fusionAgain { flex: none; font-size: 11px; padding: 2px 8px; }
.kfc-fusionFailed {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.kfc-fusionFailedText {
  flex: 1 1 160px;
  min-width: 0;
  font-size: 11.5px;
  line-height: 1.5;
  color: var(--dsw-alias-state-warn-primary);
}

/* AI 修正 K 线视图切换（图表上方） ------------------------------------- */
.kfc-viewBar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin: 2px 0 6px;
}
.kfc-seg {
  display: inline-flex;
  flex: none;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 7px;
  overflow: hidden;
  background: var(--dsw-alias-bg-layer-1);
}
.kfc-seg button {
  border: none;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 11px;
  line-height: 1.5;
  padding: 3px 9px;
  cursor: pointer;
}
.kfc-seg button + button { border-left: 1px solid var(--dsw-alias-border-l1); }
.kfc-seg button:hover { color: var(--dsw-alias-label-primary); }
.kfc-seg button.active {
  color: #1f1300;
  background: #f59e0b;
  font-weight: 600;
}
.kfc-seg button.active:hover { color: #1f1300; }
.kfc-viewNote {
  flex: 1 1 180px;
  min-width: 0;
  font-size: 10.5px;
  line-height: 1.45;
  color: var(--dsw-alias-label-secondary);
}
.kfc-fusionDetail {
  margin-top: 6px;
  font-size: 11.5px;
}
.kfc-fusionDetail > summary {
  cursor: pointer;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  user-select: none;
  width: fit-content;
}
.kfc-fusionDetail > summary:hover { color: var(--dsw-alias-label-primary); }
.kfc-fusionDetail[open] > summary { margin-bottom: 2px; }

/* 大盘吸顶 ------------------------------------------------------------- */
.kfc-marketSticky {
  position: sticky;
  top: 0;
  z-index: 20;
  background: var(--dsw-alias-bg-base);
  padding-top: 4px;
  margin-bottom: 2px;
}

/* 设置按钮与弹窗 -------------------------------------------------------- */
.kfc-iconBtn {
  flex: none;
  display: grid;
  place-items: center;
  width: 30px; height: 30px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  transition: color .15s ease, border-color .15s ease;
}
.kfc-iconBtn:hover { color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-border-l2); }
.kfc-iconBtn.on { color: var(--dsw-alias-brand-primary); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 40%, transparent); }

.kfc-modalMask {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  place-items: center;
  padding: 24px;
  background: rgba(0, 0, 0, .42);
  animation: kfc-fadeIn .14s ease;
}
.kfc-modal {
  width: min(460px, 100%);
  max-height: 82vh;
  display: flex;
  flex-direction: column;
  border-radius: 14px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  box-shadow: 0 22px 56px rgba(0, 0, 0, .34);
  overflow: hidden;
}
.kfc-modalHead {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px 16px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
.kfc-modalHead b { flex: 1; font-size: 13.5px; }
.kfc-modalClose { padding: 2px 8px; }
.kfc-modalBody { padding: 14px 16px 16px; overflow: auto; }

.kfc-field { display: flex; flex-direction: column; gap: 5px; }
.kfc-fieldLabel { font-size: 12.5px; font-weight: 600; }
.kfc-fieldHint { font-size: 11.5px; line-height: 1.55; color: var(--dsw-alias-label-secondary); }
.kfc-modalHint, .kfc-modalEmpty {
  margin-top: 10px;
  padding: 12px;
  border-radius: 9px;
  background: var(--dsw-alias-bg-layer-2);
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--dsw-alias-label-secondary);
}
.kfc-modalError {
  margin-top: 10px;
  font-size: 11.5px;
  color: var(--dsw-alias-state-warn-primary);
}

.kfc-modelList {
  margin-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 3px;
  max-height: 300px;
  overflow: auto;
}
.kfc-modelItem {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 7px 10px;
  border-radius: 8px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  text-align: left;
  cursor: pointer;
}
.kfc-modelItem:hover { background: var(--dsw-alias-bg-layer-2); }
.kfc-modelItem.active {
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, transparent);
}
.kfc-modelName { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.kfc-modelHint { font-size: 10.5px; color: var(--dsw-alias-label-secondary); }
.kfc-modelCheck { color: var(--dsw-alias-brand-primary); font-size: 12px; }

.kfc-modalActions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
}

/* Markdown 排版（AI 解读）--------------------------------------------- */
.kfc-md > *:first-child { margin-top: 0; }
.kfc-md > *:last-child { margin-bottom: 0; }

.kfc-mdP {
  margin: 0 0 8px;
  white-space: normal;
}
.kfc-mdHeading {
  margin: 14px 0 7px;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
}
.kfc-mdList {
  margin: 0 0 8px;
  padding-left: 20px;
}
.kfc-mdList li { margin: 3px 0; }
.kfc-mdList li::marker { color: var(--dsw-alias-label-secondary); }

.kfc-mdCode {
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--dsw-alias-bg-layer-2);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11.5px;
}
.kfc-mdPre {
  margin: 0 0 8px;
  padding: 9px 11px;
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2);
  overflow: auto;
}
.kfc-mdPre code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11.5px;
  line-height: 1.6;
  white-space: pre;
}

.kfc-mdQuote {
  margin: 0 0 8px;
  padding: 2px 0 2px 10px;
  border-left: 2px solid var(--dsw-alias-border-l2);
  color: var(--dsw-alias-label-secondary);
}
.kfc-mdHr {
  margin: 12px 0;
  border: none;
  border-top: 1px solid var(--dsw-alias-border-l1);
}

.kfc-md a {
  color: var(--dsw-alias-brand-primary);
  text-decoration: none;
}
.kfc-md a:hover { text-decoration: underline; }

.kfc-mdTableWrap { margin: 0 0 8px; overflow-x: auto; }
.kfc-mdTable {
  border-collapse: collapse;
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
}
.kfc-mdTable th, .kfc-mdTable td {
  padding: 4px 9px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  text-align: left;
  white-space: nowrap;
}
.kfc-mdTable th {
  color: var(--dsw-alias-label-secondary);
  font-weight: 600;
}

/* 涨跌幅配色（仅 Markdown 内） */
.kfc-mdUp { color: #e04a4a; }
.kfc-mdDown { color: var(--dsw-alias-state-success-primary); }

/* 解读 + 消息面 并排 --------------------------------------------------- */
.kfc-infoGrid {
  flex: none;
  display: grid;
  /* 解读内容更长，给多一点宽度；消息面条目短，窄一点够用 */
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 12px;
  align-items: stretch;
  /* 两栏同高，避免一长一短看起来松散 */
  max-height: 460px;
  min-height: 168px;
}
.kfc-infoGrid > * { min-height: 0; }

/* 只显示了其中一栏时（未选股票），让它占满整行 */
.kfc-infoGrid > :only-child { grid-column: 1 / -1; max-height: 320px; }

/* 980 左右的容器宽度：把每格左右留白和涨跌家数栏再收一点，刚好一行放下 12 格 */
@container kfc (min-width: 621px) and (max-width: 1000px) {
  .kfc-index { padding: 4px 6px; }
  .kfc-marketScroll { gap: 8px; }
  .kfc-breadth { width: 112px; }
}

@container kfc (max-width: 900px) {
  .kfc-breadth { width: 128px; }
  .kfc-infoGrid {
    grid-template-columns: minmax(0, 1fr);
    max-height: none;
  }
  .kfc-infoGrid > .kfc-insight { max-height: 320px; }
  .kfc-infoGrid > .kfc-news { max-height: 300px; }
}
`
