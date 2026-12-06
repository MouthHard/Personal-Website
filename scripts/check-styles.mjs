#!/usr/bin/env node
/**
 * 样式挂载规范校验
 *
 * 背景：`<style scoped lang="scss" src="./index.scss" />` 这种外链写法在
 * @vitejs/plugin-vue 的 HMR 路径上会因 descriptor 缓存丢失而生成空的
 * `[data-v-]` scopeId，导致规则存在但整页样式不生效。统一改为
 * `<style scoped lang="scss">@use './index.scss';</style>` 可规避。
 *
 * 校验项（对应 docs/style-conventions.md 的 R1–R5）：
 *  R1 挂载唯一
 *  1. [error] style 块使用 src 外链
 *  2. [error] 空 style 块（既无 src 也无内容）
 *  3. [warn]  组件样式仅经 script 里 import 引入（全局生效、无 scoped 隔离）
 *  4. [warn]  同一 .vue 既用 style 块引入 scss，又在 script 里 import 同一文件（重复注入）
 *  R2 作用域唯一
 *  5. [warn]  style 块未加 scoped 且未注明理由
 *  R4 穿透显式
 *  6. [warn]  :deep() 缺少注释说明穿透原因
 *  R5 引用完整
 *  7. [warn]  .scss 文件没有被任何地方引用（孤儿样式）
 *
 * 用法：
 *   node scripts/check-styles.mjs            # 全量扫描（pre-commit / 手动 / CI）
 *   node scripts/check-styles.mjs a.vue b.vue # 仅校验指定文件（lint-staged）
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');

const STYLE_TAG = /<style\b([^>]*)>/gi;
const USE_SPEC = /@(?:use|import|forward)\s+['"]([^'"]+)['"]/g;
const JS_CSS_IMPORT = /import\s*\(?\s*['"]([^'"]+\.(?:scss|sass|css))['"]/g;

/** 收集目录下所有文件（扩展名过滤） */
function walk(dir, exts, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules') continue;
      walk(full, exts, out);
    } else if (exts.some((e) => entry.name.endsWith(e))) {
      out.push(full);
    }
  }
  return out;
}

const rel = (p) => path.relative(ROOT, p).replace(/\\/g, '/');

/** 把 @use / import 的 spec 解析成真实文件路径，解析不到返回 null */
function resolveSpec(fromFile, spec) {
  if (spec.startsWith('sass:')) return null;
  // Sass 中裸 spec（如 @use 'part-01'）同样相对当前文件解析
  const base = spec.startsWith('@/')
    ? path.join(SRC, spec.slice(2))
    : path.resolve(path.dirname(fromFile), spec);
  const dir = path.dirname(base);
  const name = path.basename(base);
  const candidates = [
    base,
    `${base}.scss`,
    `${base}.css`,
    path.join(dir, `_${name}.scss`),
    path.join(dir, `_${name}`),
    path.join(base, 'index.scss'),
    path.join(base, '_index.scss'),
  ];
  return (
    candidates.find((c) => fs.existsSync(c) && fs.statSync(c).isFile()) || null
  );
}

const errors = [];
const warnings = [];

function checkVue(file, text) {
  const tags = [...text.matchAll(STYLE_TAG)];
  for (const m of tags) {
    const attrs = m[1];
    if (/\bsrc\s*=/.test(attrs)) {
      errors.push(
        `${rel(file)}: style 块使用了 src 外链，请改为 <style ...>@use './xxx.scss';</style>（HMR 下会丢失 scopeId）`,
      );
      continue;
    }
    const close = text.indexOf('</style>', m.index + m[0].length);
    const body = close === -1 ? '' : text.slice(m.index + m[0].length, close);
    if (!body.trim()) {
      errors.push(
        `${rel(file)}: 存在空的 <style> 块，请删除（无内容也无 src）`,
      );
      continue;
    }
    // R2：未声明 scoped 的样式块必须是刻意为之，并在块内首行注明理由
    if (!/\bscoped\b/.test(attrs)) {
      const hasReason = /^\s*(?:\/\/|\/\*)/.test(body);
      if (!hasReason) {
        warnings.push(
          `${rel(file)}: style 块未加 scoped，请在块内首行用注释说明「为何必须全局」`,
        );
      }
    }
    // R4：:deep() 必须带注释
    const startLine = text.slice(0, m.index + m[0].length).split('\n').length;
    const lines = body.split('\n');
    lines.forEach((line, i) => {
      if (!line.includes(':deep(')) return;
      const prev = i > 0 ? lines[i - 1] : '';
      const hasComment =
        /\/\/|\/\*/.test(line) || /^\s*(?:\/\/|\*|\/\*)/.test(prev);
      if (!hasComment) {
        warnings.push(
          `${rel(file)}:${startLine + i}: :deep() 缺少注释说明穿透原因`,
        );
      }
    });
  }
}

function main() {
  const argv = process.argv.slice(2);
  const targets = argv.length
    ? argv
        .map((p) => path.resolve(ROOT, p))
        .filter(
          (p) => p.startsWith(SRC) && p.endsWith('.vue') && fs.existsSync(p),
        )
    : walk(SRC, ['.vue']);

  for (const file of targets) checkVue(file, fs.readFileSync(file, 'utf8'));

  // 全量模式：额外做引用关系检查
  if (!argv.length) {
    const scssFiles = walk(SRC, ['.scss']);
    const allFiles = walk(SRC, ['.vue', '.scss', '.ts', '.js']);
    /** scss 绝对路径 -> 引用者列表 */
    const refs = new Map();
    /** vue 文件 -> 该文件引入过的 scss 集合 */
    const perVue = new Map();

    for (const file of allFiles) {
      const text = fs.readFileSync(file, 'utf8');
      const isVue = file.endsWith('.vue');
      const add = (resolved, via) => {
        if (!resolved) return;
        if (!refs.has(resolved)) refs.set(resolved, []);
        refs.get(resolved).push({ file, via });
        // 记录该 vue 通过哪些方式引入了同一 scss
        const owner = isVue ? file : null;
        if (owner) {
          if (!perVue.has(owner)) perVue.set(owner, new Map());
          const bag = perVue.get(owner);
          if (!bag.has(resolved)) bag.set(resolved, new Set());
          bag.get(resolved).add(via);
        }
      };

      // style 块内 @use / @import
      if (isVue) {
        for (const m of text.matchAll(STYLE_TAG)) {
          const close = text.indexOf('</style>', m.index + m[0].length);
          const body =
            close === -1 ? '' : text.slice(m.index + m[0].length, close);
          for (const u of body.matchAll(USE_SPEC))
            add(resolveSpec(file, u[1]), 'style');
        }
      }
      // 文件内所有 @use / @import（scss 与 vue 的 style 块都覆盖到）
      for (const u of text.matchAll(USE_SPEC))
        add(resolveSpec(file, u[1]), isVue ? 'style' : 'scss');
      // script 里的 JS 侧 import
      if (isVue || file.endsWith('.ts') || file.endsWith('.js')) {
        for (const u of text.matchAll(JS_CSS_IMPORT))
          add(resolveSpec(file, u[1]), 'script');
      }
    }

    const referenced = new Set([...refs.keys()].map((p) => path.resolve(p)));
    for (const f of scssFiles) {
      if (!referenced.has(path.resolve(f))) {
        warnings.push(
          `${rel(f)}: 未被任何 style 块 / @use / import 引用（孤儿样式）`,
        );
      }
    }
    for (const [vue, bag] of perVue) {
      for (const [scss, vias] of bag) {
        if (vias.size > 1 && vias.has('style') && vias.has('script')) {
          warnings.push(
            `${rel(vue)}: 同时通过 style 块与 script 引入 ${rel(scss)}（重复注入）`,
          );
        } else if (vias.size === 1 && vias.has('script')) {
          // R1：script 引入的样式全局生效，没有 scoped 隔离，靠类名前缀自律
          warnings.push(
            `${rel(vue)}: 样式仅经 script import 引入（全局生效、无隔离），应改为 <style scoped lang="scss">@use './xxx.scss';</style>`,
          );
        }
      }
    }
  }

  for (const w of warnings) console.warn(`\x1b[33m[warn]\x1b[0m  ${w}`);
  for (const e of errors) console.error(`\x1b[31m[error]\x1b[0m ${e}`);

  const scope = argv.length
    ? `${targets.length} 个文件`
    : `全量 ${targets.length} 个 .vue`;
  if (errors.length) {
    console.error(
      `\n样式校验失败：${errors.length} 个错误 / ${warnings.length} 个警告（${scope}）`,
    );
    process.exit(1);
  }
  console.log(`样式校验通过：0 错误 / ${warnings.length} 个警告（${scope}）`);
}

main();
