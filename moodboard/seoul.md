# 首尔街头：菜单构建方案 — 构建提示词

为虚构的韩式街头小吃厨房 **Seoul Street** 制作一个全屏、三段式餐厅菜单页面。每个版块展示一道菜；每道菜在版块首次进入时都会**自行完成装盘**：食材逐一落入器皿，随后以火焰或蒸汽效果收尾，文字再淡入。页面不能自由滚动。鼠标滚轮、滑动手势、方向键、标签页或箭头每次都只切换一个完整版块，并以带缓动的 0.8 秒滑动完成。导航栏和标签固定不动，只有金色下划线滑到当前标签。食物场景中的所有动态都来自预渲染视频，代码只负责 UI 动画。使用单文件 HTML、CSS 和 JavaScript，不使用框架。

---

## 1. 素材（使用以下精确 URL）

每个版块包含三层，按以下顺序叠放在铺满容器的 `.media` 中：**起始静帧**（空器皿）、其上的**装盘视频**，以及最上层的**成品静帧**。

| 版块 | 图层 | URL |
|---|---|---|
| 1 石锅拌饭 | 起始静帧（空石碗） | `https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261212_184622_013f0a17-3d41-49a1-882a-6078dee5193c.png&w=1920&q=85` |
| 1 石锅拌饭 | 装盘视频 | `https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261212_184711_d059fa76-242b-4d56-897a-73776729d4f7.mp4` |
| 1 石锅拌饭 | 成品图 | `https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261212_184531_4c1d66bb-d81d-4b3f-a4df-5b0837613dc9.png&w=1920&q=85` |
| 2 饺子 | 起始静帧（铺有烘焙纸的空竹蒸笼） | `https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261212_184624_3c9880c6-a7ed-4338-865e-1dee58fff0a8.png&w=1920&q=85` |
| 2 饺子 | 装盘视频 | `https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261212_184714_1d925bed-7735-4b54-88fb-7e8dd1e6fd54.mp4` |
| 2 饺子 | 成品图 | `https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261212_184537_8af92c4e-97aa-4845-a6ca-0ce8ff63b28f.png&w=1920&q=85` |
| 3 炸鸡 | 起始静帧（上釉炸鸡悬在燃烧的平底锅上方） | `https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261212_184626_0ba33727-a4ae-48c6-956b-b7b21f6a337d.png&w=1920&q=85` |
| 3 炸鸡 | 装盘视频 | `https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261212_184718_b4dc50b9-9931-46a3-929a-765435f3cb91.mp4` |
| 3 炸鸡 | 成品图 | `https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261212_184544_ef140212-c090-4256-a78a-b814a7214469.png&w=1920&q=85` |

三个视频都是 MAGI-2 片段：**1920×1080、25 fps、106 帧、4.24 秒、无音频**，背景为近黑色。成品图是 2688×1520 的静帧，构图相同（通过图片代理以 1920 px 宽的 WebP 提供）。所有图层均设置 `object-fit: cover; object-position: 50% 50%`，铺满容器。视频标签使用 `<video muted playsinline preload="auto">`。在 head 中添加 `<link rel="preload" href="<版块 1 视频>" as="video" type="video/mp4" crossorigin>`。

### 各装盘视频的内容（时间为视频内时间）

**版块 1：石锅（石锅拌饭）。** 空的深色石碗位于画面中央。
- 0.0–0.3 秒：一勺白米饭落入碗中并稳定下来。
- 0.4 秒：油亮的烤牛肉落在左侧。
- 0.6–0.8 秒：胡萝卜丝和切片香菇从上方落下，铺在后侧。
- 1.0–1.2 秒：葱花和焯过的菠菜落在前侧。
- 1.4–1.6 秒：生蛋黄和一勺韩式辣酱落到中央。
- 1.8–3.2 秒：橙色火焰猛然腾起并吞没石碗，约在 2.2–2.6 秒达到最高点；同时石碗向右滑动并放大。
- 3.2–4.24 秒：火焰渐熄，蒸汽升起，石碗最终停在画面右半侧（在 1440 宽画面中的大致范围为 x=640–1310）。

**版块 2：蒸笼（饺子）。** 一个大型圆形竹蒸笼占据画面右侧，位置保持不动。
- 0.0–0.4 秒：十二只带褶饺子从上方落入，在蒸笼里围成一圈。
- 1.2–1.4 秒：一小碟加入芝麻的陶制辣酱油落到中央。
- 从 1.6 秒开始：蒸汽从蒸笼边缘袅袅升起。
- 2.2–3.4 秒：切得很细的葱花轻轻飘落，撒在饺子上。
- 3.4–4.24 秒：所有食材稳定下来，蒸汽继续飘散。

**版块 3：脆香炸鸡桶（韩式炸鸡）。** 裹着酱汁的韩式炸鸡堆叠悬浮在铸铁锅上方，锅沿环绕着火焰。
- 0.0–2.2 秒：炸鸡悬停并缓慢下沉，酱汁滴落；约从 0.6 秒开始，芝麻和葱圈陆续落下。
- 2.3–2.4 秒：炸鸡落入锅中，火焰猛然腾起并占据画面大部分区域。
- 2.6–3.2 秒：平底锅向右移动并放大。
- 3.2–4.24 秒：火焰渐渐化为烟雾，平底锅最终停在画面右侧。

---

## 2. 字体（自托管的拉丁字符 woff2）

| 字体 | 字重 | 用途 | 来源 |
|---|---|---|---|
| Gelasio | 400 | SEOUL STREET 品牌字标 | Google Fonts，`https://fonts.googleapis.com/css2?family=Gelasio:wght@400`（latin woff2） |
| Gelasio | 500 | 菜名、价格、步进器数字、按钮 | `https://fonts.googleapis.com/css2?family=Gelasio:wght@500` |
| Montserrat | 500 | 导航链接和标签（字母间距较宽的大写字） | `https://fonts.googleapis.com/css2?family=Montserrat:wght@500` |
| Inter | 400 | 菜品说明、“8 块”、酱汁选项 | `https://fonts.googleapis.com/css2?family=Inter:wght@400` |

每种字体都使用 `@font-face { font-display: swap }` 声明。字体栈：`--serif: Gelasio, Georgia, serif`、`--caps: Montserrat, Arial, sans-serif`、`--sans: Inter, Arial, sans-serif`。单文件版本中，将每个 woff2 字体以内嵌 `data:font/woff2;base64,…` URL 的方式加入。

---

## 3. 配色

| 变量 | Hex | 用途 |
|---|---|---|
| `--stage` | `#0c0b0b` | 页面及版块背景（偏暖的近黑色） |
| `--glow` | `#2e2c2b` | 柔和的角落光晕 |
| `--cream` | `#efe3cf` | 所有主要文字、图标，以及“加入订单”按钮填充色 |
| `--accent` | `#b9803a` | 当前链接和当前标签下划线（温暖的芝麻金） |
| `--muted` | `#958a80` | 菜品说明、未选标签、“8 块”文字 |
| 按钮文字 | `#16120f` | 奶油色按钮上的文字 |
| 当前酱汁选项 | 填充 `#8a6a3c`，文字 `#f6ecdc` | 当前选中的分段选项 |
| 细线 | `rgba(239,227,207,.28)` 导航分隔线，`.38` 控件边框，`.45` 标签分隔线 | |

---

## 4. 布局系统

- 统一设计单位：`--u: min(calc(100vw / 1440), calc(100vh / 810))`。以下所有桌面端尺寸和位置均为 `calc(N * var(--u))`，以 1440×810 画布为基准。
- `html, body { height: 100%; overflow: hidden; background: var(--stage); color: var(--cream) }`。页面主体不滚动，改为移动固定的 `.track`。
- `* { box-sizing: border-box; margin: 0; padding: 0 }`；重置按钮样式（`font: inherit; color: inherit; background: none; border: 0; cursor: pointer`）。始终显示系统原生光标。

### 4.1 导航栏（固定，不做动画）

`header.nav`：`position: fixed; top: 0; left: 0; right: 0; z-index: 20; height: 190u; pointer-events: none`（子元素设置 `pointer-events: auto`）。

- **导航条** `.bar`：绝对定位，`left: 38u; right: 38u; top: 0; height: 100u`，使用 flex 布局，子项居中，底边为 `1px solid rgba(239,227,207,.28)`。
  - **字标**“SEOUL STREET”：Gelasio 400，31u，`letter-spacing: .3em`，`margin-left: 30u`，禁止换行。
  - **链接**位于 `left: 509u`，间距 66u：“菜单”（当前项）、“我们的厨房”、“到店”。Montserrat 500，16u，`letter-spacing: .14em`，奶油色，透明度 .82（当前项为 1），内边距 `8u 0`。当前项在 `bottom: -6u` 处有一条 2px 的 `--accent` 下划线，宽度与文字相同。
  - **购物袋图标**位于 `right: 22u`，36u × 38u，内联 SVG `viewBox 0 0 36 38`，描边为奶油色、宽度 2：包身 `M4 12h28l-2 23H6z`（圆角连接），提手 `M12 15V9a6 6 0 0 1 12 0v6`。
- **标签** `.tabs`：绝对定位，`top: 128u`，宽度铺满，flex 居中，间距 48u：“石锅拌饭” | “饺子” | “炸鸡”。分隔符使用 `<i>`，尺寸 1px × 20u，颜色 `rgba(239,227,207,.45)`。标签文字：Montserrat 500，16u，`.14em`，颜色 `--muted`，内边距 `6u 4u`，`transition: color .4s`；当前标签为奶油色。
- **标签下划线** `.line`：绝对定位，`top: 40u`，高度 2px，颜色 `--accent`。JavaScript 将其 `width` 设置为当前标签的宽度，并设置 `transform: translateX(tabLeft - tabsLeft)`。使用 `transition: transform .55s, width .55s`，缓动函数为 `cubic-bezier(.65,0,.35,1)`。窗口缩放以及 `document.fonts.ready` 完成后重新计算。

### 4.2 版块

`main.track`：`position: fixed; inset: 0; will-change: transform; transition: transform .8s cubic-bezier(.65,0,.35,1)`。其中放置三个 `section.sec` 元素：绝对定位、宽度 100%、高度 `100vh`、`overflow: hidden`、背景 `--stage`、`top` 分别为 `0`、`100vh` 和 `200vh`（使用 `nth-of-type`）。

每个版块上的遮罩：
- `::before`（z 1）：`radial-gradient(60% 70% at 85% 15%, rgba(46,44,43,.35), transparent 70%)`，在右上方形成微弱的暖色光晕。
- `::after`（z 2）：`linear-gradient(180deg, rgba(12,11,11,.72) 0%, rgba(12,11,11,0) 26%)`，确保蒸汽和火焰背景上的导航与标签仍清晰可读。
- 仅版块 2 在文字后方增加左侧渐层遮罩（竹蒸笼会延伸到文字下方）：`linear-gradient(90deg, rgba(12,11,11,.9) 0%, rgba(12,11,11,.72) 33%, rgba(12,11,11,0) 56%)`，叠在顶部渐层之后。

**文字区块** `.copy`：绝对定位，z 3，`left: 93u; width: 560u`。其 `top` 在版块 1、2 中为 `232u`，版块 3 中为 `200u`。
- 标题 `.title`：Gelasio 500，82u，`line-height: 1.02`，`letter-spacing: -.005em`，奶油色；使用 `<br>` 分成两行。
- 说明 `.desc`：Inter 400，20u，颜色 `--muted`，`margin-top: 26u`。
- 份量 `.size`（仅版块 3）：Inter 400，18u，颜色 `--muted`，`margin-top: 22u`。
- 价格 `.price`：Gelasio 500，52u，`line-height: 1`，`margin-top: 40u`（紧跟 `.size` 时为 18u）。
- 控件行 `.row`：flex 布局，间距 22u，`margin-top: 42u`（版块 2 使用 80u），子项居中。
- 数量步进器 `.step`（仅版块 1）：175u × 64u，`border: 1px solid rgba(239,227,207,.38)`，圆角 12u，左右内边距 26u，flex 两端对齐。包含减号按钮、数量“1”（Gelasio 21u）和加号按钮。按钮为 28u 正方形，内含 18u SVG 图标（`viewBox 0 0 18 18`，奶油色描边宽 1.8）：减号 `M3 9h12`，加号 `M3 9h12M9 3v12`。点击后修改数量，范围限制在 1–9。
- 按钮 `.add`：“加入订单”，高度 64u，左右内边距 42u，`min-width: 233u`，圆角 12u，奶油色填充，文字颜色 `#16120f`，Gelasio 23u，`transition: transform .2s`，`:active { transform: scale(.97) }`。
- 酱汁选项 `.opts`（仅版块 3）：“蒜香酱油”（默认选中）、“韩式甜辣酱”、“蜂蜜黄油”。拼接式胶囊控件，边框为 `1px solid rgba(239,227,207,.38)`，圆角 9u，`overflow: hidden`，`width: max-content`，`margin-top: 42u`。每个选项高度 54u、左右内边距 29u，Inter 17u，奶油色；除第一项外，左侧有 1px 分隔线。选中项背景为 `#8a6a3c`，文字色为 `#f6ecdc`，使用 `transition: background .25s, color .25s`。点击后选中对应选项。“加入订单”按钮位于选项下方 36u。
- **箭头** `.chev`：绝对定位，水平居中（`left: 50%; translateX(-50%)`），`bottom: 80u`，34u × 20u，透明度 .9；SVG `viewBox 0 0 34 20`，奶油色描边宽度 2，路径 `M2 2l15 15L32 2`。在版块 1、2 中点击后进入下一版块；在版块 3 中点击后返回版块 1。

**版块文案：**

| | 版块 1 | 版块 2 | 版块 3 |
|---|---|---|---|
| 标题 | 石锅 / 拌饭 | 蒸笼 | 脆香 / 炸鸡桶 |
| 说明 | 热气腾腾的米饭。烤牛肉。韩式辣酱。 | 猪肉韭菜馅。辣味酱油。十二只。 | 双重酥炸。浓稠挂汁。芝麻。 |
| 额外文字 | | | 8 块 |
| 价格 | $19 | $15 | $22 |
| 控件 | 数量步进器 − 1 + 和“加入订单” | “加入订单” | 蒜香酱油 / 韩式甜辣酱 / 蜂蜜黄油，然后是“加入订单” |
| 文字出现时间（视频内） | 2.0 秒 | 2.2 秒 | 1.9 秒 |

---

## 5. 动效

### 5.1 版块构建（每个版块仅运行一次）

媒体图层：起始静帧始终可见。视频初始 `opacity: 0`；`.media` 获得 `.playing` 或 `.done` 类时，视频变为 `opacity: 1`。成品图初始 `opacity: 0`；获得 `.done` 类后变为 `opacity: 1`。每个 `.copy > *` 初始均为 `opacity: 0`。

`build(i)` 仅在版块首次激活时运行（通过 `data-built` 防止重复）：
1. 设置 `video.currentTime = 0; video.play()`。若播放 promise 被拒绝，直接跳到完成状态。
2. 视频开始播放时添加 `.playing`，这样视频会盖住起始静帧且画面不发生可见变化，因为视频首帧与起始静帧相同。
3. 使用 `requestAnimationFrame` 循环监视 `video.currentTime`。超过版块的 `data-reveal` 时间（2.0 / 2.2 / 1.9 秒）后，给版块添加 `.shown`。此时所有文字子项淡入：`transition: opacity .35s ease-out`，延迟分别为 0、`.05s`（第二个子项）、`.09s`（第三个及后续子项）。这是视频的节拍点：文字会在装盘过程中一同弹出。
4. 触发 `ended` 时，用 `.done` 替换 `.playing`：同一画面的成品图叠到最上方，版块永久停留在完成状态。
5. 保险处理：如果 `build()` 执行 9 秒后视频仍未开始，显示完成状态。

版块 1 在视频触发 `canplaythrough` 后立即开始构建；如果 4 秒内未触发，则由备用计时器启动。版块 2、3 在滑入对应版块后开始构建（切换完成 0.8 秒后）。视频按 `playbackRate` 1 播放。

### 5.2 版块切换

`goTo(i)`：将 i 限制在 0–2；若 i 等于当前索引，或滑动仍在进行，则忽略。更新索引后立即更新标签（`.on` 类和下划线位置），再设置 `track.style.transform = translateY(-i * 100vh)`，以 `cubic-bezier(.65,0,.35,1)` 缓动滑动 0.8 秒。800 ms 后清除忙碌标记并调用 `build(i)`。**导航栏和标签始终显示，不隐藏、不淡出、不移动。**

触发方式：
- **滚轮**（`passive: false`，并调用 `preventDefault`）。不等待滚轮停止。标准化 `deltaMode`（行 ×33，页 ×`innerHeight`），取 deltaY 与 deltaX 中较大的绝对值。保留最近 8 个绝对 delta 值。
  - 若距离上次事件超过 180 ms，视为新的一轮输入并重新布防。
  - 若 delta 小于前一个值的 0.97 倍（惯性尾段），重新布防。
  - **脉冲式输入** = 已布防，且（本轮首个事件，或 delta > 最近 4 个事件平均值的 1.35 倍再加 2）→ 切换一次，然后解除布防。
  - **持续输入** = 至少已有 2 个先前事件、delta ≥ 平均值的 0.98 倍、delta ≥ 8，且距上次切换已过 1.1 秒 → 切换一次。
  - `step(dir)` 不允许越过第一个或最后一个版块；两次切换至少间隔 1100 ms。过早发出的请求会排队（最多一个），并在 1.1 秒间隔结束时执行。
- **触屏**：垂直移动超过 40 px 且大于水平移动时，每次触摸只切换一次；向上或向下均可。
- **按键**：ArrowDown、PageDown 和 Space 前进；ArrowUp 和 PageUp 后退（调用 `preventDefault`）。
- **标签**：点击标签后直接调用 `goTo(标签索引)`。
- **箭头**：版块 1、2 前进；版块 3 调用 `goTo(0)`。

为测试暴露 `window.__menu = { goTo, step, build, idx }`。

---

## 6. 小屏幕（宽度 ≤ 820 px，或纵向屏幕且宽高比窄于 3:4）

单位：`--m: min(calc(100vw / 390), 1.3px)`。
- 导航条：左右边距 `16m`，高度 `62m`。隐藏导航链接。品牌字标 17m，不设左侧外边距。购物袋图标 26m × 28m，贴右侧显示。
- 标签：`top: 76m`，间距 16m，文字 12m、字母间距 `.12em`，分隔符高 14m，下划线位于 `top: 28m`。
- 媒体图层：三个图层均贴底放置，高度为 `62%`，`object-position: 68% 50%`（版块 2 为 `60% 50%`），让菜品占据屏幕下方区域。
- 隐藏 `::before` 光晕。在视频起始边缘添加 `.media::after` 渐层：`top: calc(38% - 1px); height: 32%`，`linear-gradient(180deg, #0c0b0b 0%, rgba(12,11,11,.85) 25%, rgba(12,11,11,.4) 60%, rgba(12,11,11,0) 100%)`。让视频自然融入页面背景，边缘不可见。
- 文字区块：所有版块均为 `left: 22m; width: 346m; top: 122m`。标题 40m，说明 14m（`margin-top: 12m`），份量 13m（间距 8m），价格 30m（`margin-top: 14m`；若在份量之后则为 8m），控件行 `margin-top: 16m`（版块 2 也相同），间距 12m。
- 数量步进器 118m × 44m（内边距 `0 14m`、文字 16m、圆角 10m、按钮 26m、图标 14m）。按钮高度 44m、左右内边距 22m、文字 16m、圆角 10m，不设最小宽度。分段选项高 40m、左右内边距 13m、文字 13m、圆角 8m；按钮位于分段控件下方 14m。
- 箭头：`bottom: 18m`，26m × 15m。
- 平板（此范围内宽度 ≥ 600 px）：媒体高度 `52%`，渐层 `top: calc(48% - 1px); height: 26%`。

---

## 7. 减少动态效果设置

在 `prefers-reduced-motion: reduce` 下：取消 track 和标签下划线的所有过渡；文字立即全部显示。`build()` 直接跳到完成状态（同时添加 `.done` 和 `.shown`），不播放视频，显示成品图。切换操作仍可使用，但会瞬间完成。

---

## 8. 无障碍

按钮设置 aria-label：“购物袋”、“减少数量”、“增加数量”、“下一道菜”和“返回顶部”。成品图的 alt 文本分别为“石锅拌饭”、“蒸饺”和“韩式炸鸡”；起始静帧的 alt 为空。第一个菜名使用 `h1`，后两个使用 `h2`。
