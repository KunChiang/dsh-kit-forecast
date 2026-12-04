/**
 * 打包前清理 Python 字节码缓存。
 *
 * npm 的 files 白名单会覆盖 .npmignore，runtime/kit_v1 整个目录被包含时
 * __pycache__ 会跟着进包，所以用 prepack 钩子物理删掉（playwright/预览/自检
 * 跑过 runtime 之后都会重新生成）。
 */
import { readdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))

function sweep(dir) {
  let removed = 0
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    const full = join(dir, entry.name)
    if (entry.name === '__pycache__') {
      rmSync(full, { recursive: true, force: true })
      removed += 1
      continue
    }
    removed += sweep(full)
  }
  return removed
}

const count = sweep(join(root, 'runtime'))
if (count > 0) console.log(`[kit-forecast] 清理 ${count} 个 __pycache__ 目录`)
