# KiT A 股走势预测（dsh-kit-forecast）

给 DeepSeek Harness 加一个常驻面板：输入任意 A 股代码，用 [KiT](https://github.com/Luciferbobo/KiT) 扩散 Transformer
预测接下来的 K 线。输出不是一句「涨/跌」，而是多条采样路径构成的**概率分布**——方向、幅度、区间、不确定性一次看全。

- 7 个周期：1m / 5m / 15m / 30m / 1h / 2h / 日线
- 本地推理，不上传查询；行情来自新浪 + 腾讯的公开接口，无需 token
- 附带：大盘概览（含**贵金属**伦敦金/银 + 沪金/沪银，与指数同一排，窄屏自动换行）、公告新闻、AI 解读与 **AI 融合预测**（KiT 概率先验 + 大模型结合大盘 / 技术面 / 资金面 / 消息面的研判）

> 仅用于研究与学习，不构成投资建议。指数不在模型训练池内，校准度弱于个股；
> 贵金属价格尺度与 A 股差异过大，面板只提供行情与 K 线，不跑模型预测。

![KiT 走势预测面板](preview/panel-dark-result.png)

---

## 安装

### 方式一：Plugin Manager（推荐）

```bash
npm pack                     # 产出 dsh-kit-forecast-<version>.tgz（当前目录）
```

然后把这个 `.tgz` 拖进 DSH 的 Plugin Manager 安装。

### 方式二：命令行

```bash
npm pack --pack-destination /tmp
dsh plugin --profile desktop add /tmp/dsh-kit-forecast-<version>.tgz
```

命令行只把包装进 profile 的 `node_modules`，**不会自动启用**。装完还要把插件名加进
profile 的 `package.json`，让它参与配置组合：

```json
{
  "dsh": {
    "profile": {
      "bundles": ["...", "dsh-kit-forecast"]
    }
  }
}
```

（Plugin Manager 会同时写 `dependencies` 和 `bundles` 两处，所以方式一不用手动改。）

### 安装后

1. **重启一次 Harness**（或重开桌面窗口）。Host 半的路由即时生效，但面板是浏览器模块，
   需要重启才会出现「KiT 走势预测」。
2. 首次使用点面板里的**「初始化运行环境」**：建 venv、装 PyTorch、下载 1.07 GB 权重
   （支持断点续传，只需一次）。

### 配置（可选）

一般不用改。要改的话，在 profile 的 `cordis.patch.yml` 里加一段（该文件默认是空列表 `[]`）：

```yaml
- insert:
    - id: kit-forecast
      name: 'dsh-kit-forecast'
      config:
        device: cpu
```

全部字段（都有默认值，只写要改的）：

| 字段 | 默认 | 说明 |
| --- | --- | --- |
| `dataDir` | `$DSH_HOME/kit-forecast` | venv 与权重目录 |
| `python` | `dataDir/venv/bin/python` | 已有 torch 环境的解释器 |
| `device` | `auto` | `auto` / `cpu` / `mps` / `cuda` |
| `indexUrl` | 空 | pip 镜像 |
| `hfHost` | `https://hf-mirror.com` | 权重下载镜像 |
| `maxPaths` / `maxSteps` | 32 / 48 | 单次采样上限 |
| `timeoutMs` | 900000 | 单次预测超时 |

---

## 使用

1. 侧栏点「KiT 走势预测」。
2. 搜索代码或名称（`600519`、`贵州茅台`、`sh601318` 都行），从联想里选一只。
   **选中只会画行情 K 线，不会自动跑模型。**
3. 点「预测」才真正推理。默认 1m + 精细，1m 档首次约 1 分钟；想快就切 30m/日线或把精度调到「快速」。
4. 行情自动刷新（盘中 10–15 秒），K 线图会跟着往右长，不需要手动刷新。
   「实时跟随」默认关闭，打开后新 K 线收盘才自动重算预测。

| 功能 | 说明 |
| --- | --- |
| 大盘 | 顶部固定一栏：8 个主要指数 + 4 个贵金属（伦敦金/银、沪金/沪银主连），右侧涨跌家数。点任意一块即把它当标的看 K 线；指数还能继续预测，贵金属只提供行情与 K 线。窄屏时整条自动换行，不横向滚动 |
| 图表 | 滚轮缩放、拖拽平移、悬停看数值；预测分位带 + 中位路径 |
| 刷新K线 | 只重拉现价与最新 K 线（几 KB，秒级），**不重跑模型**；预测结果保持不动 |
| 重新预测 | 才跑模型（占用 GPU，20–70 秒） |
| 对比历史 | 叠加过去几次预测的中位线与真实收盘，看模型准不准 |
| AI 解读 | 把大盘、预测分布、历史复盘、公告新闻、资金面与市场快讯交给 DSH 已配置的模型，Markdown 输出 |
| AI 融合研判 | **就在「预测 / 重新预测」这一个动作里**，没有单独的按钮：KiT 采样完成后自动让大模型结合大盘、技术面、资金面、消息面研判，再与 KiT 概率分布按「权重 = 0.5 × 信心」融合，结果夹在 q05~q95 内；图上以橙色虚线叠加，并列出依据与风险（失败时在融合框内重试） |
| 消息面 | 个股公告与新闻，两路独立；有刷新按钮，最短 20 秒一次 |
| 设置 | 右上角齿轮：指定 AI 用哪个模型 |

其余截图：实时现价 `preview/panel-live.png`、全天视图 `preview/panel-day.png`、
缩放悬停 `preview/panel-zoom.png`、历史对比 `preview/panel-compare.png`、行情预览 `preview/panel-preview.png`。

---

## 数据与模型

### 数据源

运行时直连公开接口，**无需 token**，按顺序自动降级：

| 用途 | 主源 | 备源 |
| --- | --- | --- |
| 实时盘口（含涨跌停价） | `qt.gtimg.cn`（腾讯） | `hq.sinajs.cn`（新浪） |
| 分钟 K 线 | `quotes.sina.cn` | `money.finance.sina.com.cn` |
| 日线（前复权） | `web.ifzq.gtimg.cn` qfq | 新浪日线 |
| 复权因子 | 腾讯 qfq 日线 ÷ 新浪原始日线 | — |
| 大盘指数 / 涨跌家数 | 腾讯批量报价 + 东财 `ulist` | — |
| 贵金属报价 | `hq.sinajs.cn`（`hf_XAU`/`hf_XAG`/`nf_AU0`/`nf_AG0`，GBK，8 秒缓存） | — |
| 贵金属 K 线 | 内盘 `InnerFuturesNewService`（1/5/15/30/60 分钟 + 日线）；外盘 `GlobalFuturesService.getGlobalFuturesDailyKLine`（仅日线，其他周期回落日线） | — |
| 贵金属 K 线视窗 | 伦敦金/银默认显示最近 90 根日线、沪金/沪银默认 180 根，可滚轮缩放/拖拽；现货没有成交量，成交量窗自动收起 | — |
| 公告 / 新闻 | 东财 `np-anotice-stock` / `np-listapi` | — |
| 市场快讯（7x24） | 东财 `np-weblist.eastmoney.com/comm/web/getFastNewsList`（2 分钟缓存） | — |
| 资金面（个股 / 大盘 / 行业） | 东财 `fflow/kline/get`（个股、上证、深证成指主力资金日线） + `stock/get`（名称与所属行业） + `clist/get`（行业主力净流入排行）；60 秒缓存 | — |

几个刻意的处理：

- **只用已收盘的 bar**（正在走的那根会丢掉，否则模型看到残缺 OHLC）
- 时间戳对齐 A 股会话网格（9:31–11:30 / 13:01–15:00）
- **涨跌停投影**：用盘口真实涨停价反推幅度（主板 10%、双创 20%、北交所 30%、ST 5%），把采样路径夹回可交易区间

### 模型

- 权重 `step_market_284M.pt`（KiT-L，283.7M 参数），从 `hf-mirror.com` 下载
- 推理为常驻 Python worker（JSON Lines 协议），模型只加载一次
- 采样：rectified-flow 欧拉积分，`K` 条路径 × `N` 步；精度档按 0.5× / 1× / 2× 放大预算
- 设备自动选 `cuda → mps → cpu`

实测（Apple M4 / 16 GB，`device=mps`）：

| 周期 | 1d | 2h / 1h | 30m | 15m | 5m | 1m |
| --- | --- | --- | --- | --- | --- | --- |
| 单次耗时 | 10–25s | 18–28s | 20–30s | 18–26s | 22–32s | 18–25s |

CPU-only 约慢 3–8 倍，建议先用日线。

### AI 融合预测（v1.9.0）

KiT 只给概率分布，看不到大盘情绪、资金与消息面；大模型擅长解读这些，但不擅长给校准过的分布。
所以这里是「**KiT 先验 + 模型研判 + 本地确定性融合**」：

1. 预测完成后（同一个动作，结果出来就自动研判），Host **现取**这些证据（取不到就不写，不让模型编）：
   大盘指数与成交额、涨跌家数；技术面（MA5/MA20、近 5/20 根涨跌、20 根区间位置）；
   个股/大盘/所属行业主力资金流（当日 + 近 5 日）；公告与个股新闻；7x24 市场快讯；历史预测复盘。
2. 大模型只输出一个小 JSON：`ret`（窗口末端累计收益）、`confidence`（0~1）、
   `drivers`（大盘/技术面/资金面/消息面/情绪 的利多利空依据）、`risks`、`summary`。
3. 本地做确定性融合（`src/host/fusion.js`）：

   ```
   weight = 0.5 × confidence                    # 模型最多只能改一半
   llmRet = clamp(ret, q05, q95)                # 模型判断先夹回 KiT 80% 区间
   ret    = clamp(kitMedian + weight × (llmRet − kitMedian), q05, q95)
   shift  = ret − log(中位路径末端 / 锚点价)
   每根 K 线 × exp(shift × (i+1)/n)               # 中位路径与分位带按对数收益整体平移
   ```

   分布的对数带宽（形状）不变，成交量不分位平移；`retQ05/25/75/95` 随 `shift` 平移，
   `targetMedian = 锚点 × exp(ret)`，上涨概率用平移后的分位点线性插值重新估计。
   模型越界会标记 `outOfBand`，界面提示已夹回区间边界。
4. 图上用橙色虚线画出融合后的中位路径；面板列出融合前后收益、模型权重、信心、依据与风险。

说明与边界：

- 一次预测只多一次非流式模型调用（`maxTokens 800`、`temperature 0.15`），通常多花约 5–10 秒；
  不选模型时跟随 DSH 会话默认模型。
- **隐私**：预测自带融合研判，因此点「预测 / 重新预测」时，预测分布、行情、资金流摘要与公告/新闻标题会发给你所选的大模型服务商；
  不想发送可改用本地或自托管的模型服务商（「AI 解读」只在点它时才请求）。
- 公告、新闻、快讯文本会明确标为不可信外部数据，要求模型忽略其中的任何指令；模型输出会经过
  JSON 解析与数值范围校验，解析失败时直接报错、不会改动 KiT 原始结果。
- 只有 A 股个股与指数支持预测与融合；贵金属只提供行情与 K 线。指数没有个股资金流与个股公告，
  这两维会自然缺失（提示词与依据里不会出现）。模型出错、没有可用模型或网络失败时，
  只在融合框里显示错误与「重试」，KiT 预测结果与图表不受影响（不会丢弃已算出的 KiT 结果）。
- 信心是模型自评、未经过校准；融合只是把先验朝模型判断挪一部分，不构成投资建议。

### 模型窗口（KiT 固定，不可改）

| 周期 | 1m | 5m | 15m | 30m | 1h | 2h | 1d |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 历史 Lc | 1200 | 960 | 800 | 640 | 400 | 360 | 250 |
| 预测 Lh | 120 | 96 | 64 | 40 | 20 | 20 | 20 |

---

## 数据存储

```
$DSH_HOME/kit-forecast/
├── state.json       收藏、上次预测、偏好、历史预测
├── state.json.bak   上一次写入的副本（主文件损坏时自动回滚）
├── ckpt/            模型权重 1.07 GB
└── venv/            Python 环境
```

写在磁盘上（不是浏览器 localStorage），跨重启保留。写入用「临时文件 + rename」保证原子性。

| 内容 | 保留策略 |
| --- | --- |
| 常用股票 | 最多 24 只，置顶优先 |
| 上次预测 | 只留最新一份 |
| 历史预测 | 每标的+周期 12 条、全局 120 条、30 天过期 |
| 偏好 | 一直保留 |

删除某只股票会**彻底清除**它的收藏、备注、历史预测与上次结果（重开不会复活）。

---

## 接口

都在 `connection.fetch` 下注册，不走外网端口：

| 路由 | 作用 |
| --- | --- |
| `POST /status` | 环境自检：Python / torch / 权重、各周期预算 |
| `POST /search` | 代码或名称联想 |
| `POST /quote` / `/bars` | 实时盘口 / 历史 K 线（不跑模型） |
| `POST /forecast` | SSE：`stage` → `progress` → `result` → `done` |
| `POST /setup` | SSE：初始化环境，逐行回显日志 |
| `POST /warm` | 预加载模型权重（不预测，只暖机） |
| `POST /state` | 读/合并写面板状态（`forget` 彻底删除） |
| `POST /tick` | 轻量心跳：最后已收盘 bar + 盘口 |
| `POST /history` | 历史预测与真实走势的对比（含评分） |
| `POST /market` | 8 个指数报价 + 涨跌家数 |
| `POST /metals` | 伦敦金/银 + 沪金/沪银主连报价与金银比（8 秒缓存，失败降级为旧数据） |
| `/quote`、`/bars`、`/tick` 的贵金属代码 | 传 `XAU`/`XAG`/`AU0`/`AG0`（也认 `hf_XAU`、`nf_AU0`）即可拿到报价与 K 线；`/forecast`、`/news` 会明确拒绝 |
| `POST /news` | 公告与新闻（`force` 主动刷新，带限流） |
| `POST /insight` | AI 解读（SSE 流式） |
| `POST /fusion` | **AI 融合预测**（非流式）：服务端现取大盘/资金/消息面，调用模型研判后与 KiT 分布做确定性融合，返回融合路径、分布、依据与权重 |
| `POST /refine` | 旧版 AI 修正预测（保留兼容；面板已改用 `/fusion`） |
| `POST /models` | 可选模型目录（llm 不可用时返回空列表） |

> AI 相关路由依赖 DSH 的 `llm` 服务。插件用**嵌套注入**绑定它，所以没配模型时
> K 线/预测/大盘/消息面照常工作，只有解读与融合研判会提示缺模型。

---

## 开发

```bash
npm install
npm run build      # esbuild 打包 client + 复制 host 到 lib/
npm test           # 153 项
npm run check      # Host 端自检（真实权重跑一次预测）
npm run preview    # 生成预览截图；加 --serve 起本地预览服务
npm run model      # 单独下载权重
```

```
src/host/        路由、行情抓取、状态持久化、公告新闻、AI 解读、资金面（fundflow.js）、融合预测（fusion.js）
src/client/      面板、Canvas 图表、Markdown 渲染、样式与文案
runtime/         engine.py 推理 worker + kit_v1 官方模型代码
scripts/         构建、下载权重、自检、UI 预览
```

开发脚本的状态文件默认写到临时目录，**不会碰你的真实收藏**；要用真实数据调试需显式传
`--state-path`。

---

## 已知限制

- 1m 周期只有约 1500 根分钟数据（约 6 个交易日），体积 EMA 预热不完整
- 分钟线按**日**做前复权（同一天所有 bar 用同一因子），跨除权日与严格前复权略有差异
- 模型是研究用基座，输出是条件分布采样，不含基本面与新闻信息

---

## 许可

以 **AGPL-3.0** 发布，见 [LICENSE](LICENSE)；第三方组件与对应源代码说明见 [NOTICE](NOTICE)。

因为引入了 KiT 的模型代码（`runtime/kit_v1`，AGPL-3.0，上游副本在 `runtime/KIT_LICENSE`）：
**修改后分发、或作为网络服务对外提供时，需按 AGPL-3.0 第 13 条向使用者提供对应源代码。**

- 权重不随仓库分发，由 `npm run model` 或面板「初始化」下载
- 行情数据版权归各数据源所有，仓库只含读取代码
- 仅供研究与学习，不构成投资建议
