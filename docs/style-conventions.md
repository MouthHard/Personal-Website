# 样式挂载规范

> 本文是强制规范，由 `npm run check:styles` 在 pre-commit 和 CI 双端校验。
> 违反 R1 / R2（error 级）的提交会被直接拦下。

## 为什么要有这份规范

2026-12 曾出现一次整页样式丢失的故障：Guides 页面全部卡片变黑底、图标撑爆。
根因不是 CSS 写错，而是挂载方式踩在了工具链没人维护的分支上——

`<style scoped lang="scss" src="./index.scss" />` 这种外链写法，在
`@vitejs/plugin-vue`（v6.0.8）的 `getSrcDescriptor` 里以 `文件名?src=<id>` 作 key
缓存 descriptor。HMR 更新外部 scss 时 cache miss，`descriptor.id` 变为空，
最终编译出 `[data-v-]` 这样的空 scopeId：**规则全部存在，但选择器永远匹配不上**。

它只影响 dev 的 HMR，生产构建正常，所以更危险——你在本地改一次样式就整页崩，
重启也未必复现（取决于缓存状态）。

规范的目标不是审美，是让样式走**每天被几十万人走过、有 CI 覆盖的那条分支**。

---

## R1 · 挂载唯一

组件的**非 scoped 全局样式**只能经一个入口进入：`<style scoped lang="scss">` 块内的 `@use`。

```vue
<!-- ✅ 唯一合法写法 -->
<style scoped lang="scss">
  @use './index.scss';
</style>

<!-- ❌ 禁止：src 外链（HMR 空 scopeId） -->
<style scoped lang="scss" src="./index.scss" />

<!-- ❌ 禁止：script 里 import（全局生效、无隔离） -->
<script setup lang="ts">
  import './index.scss';
</script>

<!-- ❌ 禁止：空 style 块 -->
<style scoped lang="scss"></style>
```

`index.scss` 本身保持独立文件，一个字节都不用搬回 `.vue`——规范约束的只是**挂载方式**。

## R2 · 作用域唯一

所有组件样式必须 `scoped`。确实需要全局的（如 `body`、`#app` 级、或给 teleport 到
`body` 的元素设样式），必须在样式块**首行**用注释写明理由：

```vue
<!-- ✅ 允许的例外，理由写清楚 -->
<style lang="scss">
  // 全局例外：Toast 通过 teleport 挂到 body，scoped 无法命中
  @use './toast.scss';
</style>
```

## R3 · 归属唯一

一份 `.scss` 只能有一个宿主组件 `@use`。多个组件需要同一段样式时，抽成
**mixin 或 `@use ... as`**，不要各自全局引入。

```scss
// ✅ styles/_module-base.scss
@mixin card-base {
  display: flex;
  border-radius: 4px;
}

// DailyPick.vue
<style scoped lang="scss">
  @use '../styles/module-base' as base;

  .daily-pick {
    @include base.card-base;
  }
</style>
```

判断标准很简单：**同一份 CSS 在构建产物里只应出现一次**。

## R4 · 穿透显式

父组件要改子组件**内部**元素时用 `:deep()`，并且必须在上方一行写注释说明原因。
没有注释的 `:deep()` 会被标为告警——它通常意味着样式放错了地方。

```scss
// ✅
// 穿透原因：日期选择器来自第三方组件，内部结构不可控
.date-picker {
  :deep(.el-input__inner) {
    border-radius: 0;
  }
}

// ❌ 裸用 :deep()，无从判断是否必要
.date-picker :deep(.el-input__inner) {
}
```

注意 scoped 的一条硬边界：**父组件 scoped 样式只能命中子组件的根节点**，
子组件内部元素必须有 `:deep()`。

## R5 · 引用完整

- 没有空的 `<style>` 块（纯死代码）
- 没有无人引用的 `.scss`（孤儿文件）
- 没有悬空 `@use`（指向不存在的文件）

## R6 · 双防线

| 时机         | 命令                                                  | 行为                     |
| ------------ | ----------------------------------------------------- | ------------------------ |
| `git commit` | `.husky/pre-commit` → `node scripts/check-styles.mjs` | 全量扫描，error 阻止提交 |
| PR / push    | `.github/workflows/ci.yml` → `npm run check:styles`   | 同上                     |

本地手动：

```bash
npm run check:styles                 # 全量
node scripts/check-styles.mjs src/App.vue   # 指定文件
```

---

## 常见问题

**Q：`.scss` 放在组件目录外不行吗？**
可以。规范只要求经 `@use` 从 style 块引入，路径随意（相对路径或 `@/` 别名）。

**Q：子组件的样式该放哪儿？**
跟组件放一块：`components/Xxx/index.vue` + `components/Xxx/index.scss`，由该组件的 style 块
`@use './index.scss'` 引入（本项目 248 个组件目录已是这个形态）。只有**多个兄弟组件共用**的
样式才提到上层 `styles/_xxx.scss` 作共享 partial。注意 scoped 下每个组件各 `@use` 一次会各自
编译一份副本，这是必需的（每份都要拼上自己的 scopeId），不算「重复注入」——重复注入指的是
同一个组件把同一份样式编译两遍。

**Q：为什么不用 `<style src>`？Vue 官方文档里明明有。**
官方 SFC 规范确实支持 `src`，但它属于「规范里几乎没人走的分支」，工具链不为它做回归测试。
本项目已经因此出过一次整页样式丢失，所以禁用。这不是「你写错了」，是「这条路的维护成本落在使用者身上」。

**Q：父组件需要给一堆子组件摆位置（grid-area / flex 顺序），必须全局吗？**
不必。scoped 下子组件的**根节点**会带上父组件的 scopeId，所以父组件的
`.book-container { .book-section { grid-area: book; } }` 在 scoped 里依然生效。

**Q：改完 scoped，CSS 体积会不会涨？**
每条选择器会多一个 `[data-v-xxxxxxxx]`（约 12 字节）。但因为消除了重复注入
（同一份样式编译两遍），总体通常是**净减少**。

**Q：`data-v-xxx` 哈希变了正常吗？**
正常。scopeId 由组件文件路径 + 内容派生，改挂载方式就会变；`@keyframes` 名同理。
DOM 与 CSS 成对变化，内部自洽。项目里不允许硬编码 `data-v-`。
