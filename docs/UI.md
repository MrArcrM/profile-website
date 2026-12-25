# UI 设计

+ 设计工具：FigmaMCP
+ 设计稿：https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/%E4%B8%AA%E4%BA%BA%E7%BD%91%E7%AB%99?node-id=1-3&t=U629iL3scvEnzOyb-1

## 页面

+ 个人主页
+ 项目详情页


## 语言

+ 简体中文


## 设备

+ 每个页面设计 Desktop（1440px）和 Mobile（768px）两套 UI，切换断点为 768px
+ Desktop 和 Mobile 都支持响应式

## Dify Agent（PRD-12）

在「AI 智能客服」[桌面稿](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=23-586)和[移动稿](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=23-645)上叠加 Dify 原生组件。仅在独立详情页 `/projects/pet-store-support/` 加载。主页、画廊（含聚焦、列表和下滚正文）及其他项目均不显示。

| 状态 | 桌面 | 移动 |
| --- | --- | --- |
| 收起 | 右下角固定 48px 圆形按钮，背景 `#1C64F2`，白色聊天图标 | 同桌面，滚动阅读时保持可见 |
| 展开 | 按钮上方显示 24rem × 40rem 聊天窗，图标切换为关闭 | 受可见视口限制，左右至少留 1rem，保留关闭入口 |

## 项目详情页（PRD-7）

### V2 · 共享项目画廊

[本地交互样稿](../assets/ui-design-previews/项目画廊.html) · [桌面原型](https://www.figma.com/proto/0S35VLKUsNCTTiYuQjURMM/个人网站?page-id=1-3&node-id=27-657&scaling=scale-down&content-scaling=fixed) · [移动原型](https://www.figma.com/proto/0S35VLKUsNCTTiYuQjURMM/个人网站?page-id=1-3&node-id=28-608&scaling=scale-down&content-scaling=fixed)

参考[项目详情页参考 1 提示词](../assets/ui-design-prompts/项目详情页参考%201%20提示词.md)的环形展厅与镜头移动。三个项目共用一条回廊，每幅画代表一个项目。沿用主页 V2 的黑色背景、银灰渐变标题、Kanit 数字、Noto Sans SC 中文和三幅项目插画。保留作品浏览与阅读流程，省略商店功能。

| 初始位置 | 桌面漫游 | 移动漫游 | 桌面聚焦 | 移动聚焦 |
| --- | --- | --- | --- | --- |
| AI 求职助手 | [01](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=27-657) | [01](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=28-608) | [01](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=28-534) | [01](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=28-658) |
| AI 智能客服 | [02](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=28-980) | [02](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=28-732) | [02](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=28-1027) | [02](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=28-782) |
| AI 娱乐助手 | [03](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=28-1101) | [03](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=28-856) | [03](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=28-1148) | [03](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=28-906) |

- **漫游**　主页 V2 的「查看项目」进入对应作品所在位置。用左右箭头按钮切换项目。底部显示当前项目的编号、类型、时间和标题。
- **下滚阅读**　Figma 漫游和聚焦首屏下方直接接入当前项目正文。桌面向下滚动，移动端向上滑动，页尾可进入下一项目。独立详情页同样支持纵向滚动。
- **聚焦**　点按画作后镜头转向正面，再次点按打开详情。也可以直接点「查看详情」。正文页「返回画廊」回到当前项目的聚焦视图，再退一步回到漫游。
- **列表**　[桌面三列](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=28-569)与[移动单列](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=28-693)都能直接进入详情。切回画廊时保留当前项目。窄屏隐藏导航中间的站点名，切换控件移至标题下方。
- **Figma 演示**　「UI设计稿」页的 Device 设为 No device。桌面视口为 1440 × 900，移动视口为 768 × 1024。漫游时用「回廊 / 演示用透视图」保持画作与墙面对齐，点击区域独立。修改隐藏的「回廊 / 可编辑源稿」后，需将整组墙面和画作一起重新导出并更新演示图。聚焦时使用正面原图。
- **本地动效**　用浏览器打开本地 HTML，滚轮、拖拽或滑动可沿回廊连续移动，方向键切换项目，点按画作约 950ms 后聚焦，Esc 退回。样稿内嵌资源，支持减少动态效果，无 WebGL 时展示列表。「返回主页」链接到已上线的主页。

### 项目正文

[桌面正文组件](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=23-230) · [移动正文组件](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=23-275)

| 精选项目 | 桌面 1440px | 移动 768px | 设计取舍 |
| --- | --- | --- | --- |
| 01 AI 求职助手 | [桌面稿](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=23-470) | [移动稿](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=23-529) | 只从本地职位库推荐，投递由求职者决定 |
| 02 AI 智能客服 | [桌面稿](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=23-586) | [移动稿](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=23-645) | 预约由店员确认，生病或用药咨询转人工 |
| 03 AI 娱乐助手 | [桌面稿](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=23-702) | [移动稿](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=23-761) | 收到三条一致反馈后才提议修改推荐规则 |

三项共用同一版式。主图、编号和主题色沿用主页 V2，文案依据[个人简历](../assets/resume.pdf)和[主页数据](../src/shared/homepage.json)整理。

- **首屏**展示项目类型、时间、名称和主图，搭配核心问题、简介、工具及两项数据。桌面左图右文，空间不足时图文上下排列。移动端采用单栏，主图等比缩放，两项数据并排。
- **正文**在白底区分三步介绍设计过程，末尾用项目主题色突出一项设计取舍。桌面端章节标题与步骤分栏，窄屏标题移至步骤上方。768px 及以下使用移动版。
- **继续阅读**　点击页尾整行按 01 → 02 → 03 → 01 循环，切换时从目标页顶部开始。

### 本地前端（PRD-8）

[本地页面和运行方式](../src/frontend/README.md#项目画廊与详情prd-8)沿用 Figma 原型的下滚阅读方式。横向拖动或使用左右箭头切换项目，鼠标滚轮与触屏上下滑动保留浏览器原生滚动。画廊、聚焦视图和独立详情共用同一份正文。开启减少动态效果或无法使用 WebGL 时，静态回廊仍能点选画作。

主页「查看项目」进入[项目画廊](https://profile.olugei.xyz/projects/)。[画廊和详情](../src/frontend/README.md#主页和项目数据)按数据库顺序展示项目与设计过程。图稿编号独立于展示顺序，调整排序后仍对应原画作。离线构建使用共享快照。

## 个人主页（PRD-2） · V2

[桌面稿 · 1440px](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=14-62) · [移动稿 · 768px](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=14-106) · [桌面原型](https://www.figma.com/proto/0S35VLKUsNCTTiYuQjURMM/个人网站?page-id=1-3&node-id=14-62&scaling=scale-down-width) · [堆叠演示](https://www.figma.com/proto/0S35VLKUsNCTTiYuQjURMM/个人网站?page-id=1-3&node-id=15-1028&scaling=scale-down)

按 [Living Portrait Hero](https://motionsites.ai/design/living-portrait-hero) 和项目内的《主页参考 1 提示词》调整。以 768px 为分界，移动端保留左右分列的首屏导语和联系按钮。窄屏时项目卡标题与图组可换行。

- 首屏使用 #0C0C0C 背景和 #D7E2EA 浅色文字。英文问候语及编号使用 Kanit Black，中文使用 Noto Sans SC。[字标源稿](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=12-28)和[头像组件](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=12-23)在组件页。
- 原型中，悬停头像转为正视，移开恢复侧望。点击头像可看爱心眼、微笑、眨眼。导航和按钮支持页内跳转。
- 双排图带展示 MotionSites 的设计参考，静态稿使用首帧。[原始 GIF](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=15-691)单独保留，未作为个人作品。关于我收录校内经历，白底技能区列出五项能力。
- 三张精选项目卡在长页展开，「查看项目」已连接 PRD-7 画廊中的对应作品。独立演示中点击切换卡片，每层偏移 28px，已浏览卡片每次缩小 3%。
- Figma 原型演示关键状态。[PRD-3 前端](../src/frontend/README.md)已实现连续跟随、拖拽形变、双排反向滚动、文字逐字显现和滚动驱动的卡片堆叠。示例邮箱及参考素材的正式使用需在上线前确认。

## 个人主页（PRD-2） · V1 存档

[桌面稿 · 1440px](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=9-38) · [移动稿 · 768px](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=9-55) · [组件](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=1-2) · [主页参考 1](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=7-6)

首屏以黑色为底，银灰渐变问候语叠在悬浮头像后方。主导航依次对应关于我、精选项目、专业技能、校园经历，联系入口对应页尾邮箱。

| 布局 | 桌面（> 768px） | 移动（≤ 768px） |
| --- | --- | --- |
| 首屏 | 简介和联系按钮分列头像两侧下方 | 简介和按钮在头像下方居中排列 |
| 精选项目 | 双列，列间距 32px | 单列，封面保持 3:2 |
| 技能和经历 | 左侧标题，右侧内容 | 标题在上，内容在下 |

正文采用 Noto Sans SC。首屏英文问候语采用 Archivo Black，画板中使用等比缩放的矢量字标。改字时请同步更新[文字源稿与矢量组件](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=9-398)。

文案来自[个人简历](../assets/resume.pdf)。头像为虚构人物，四幅插画用于表现项目主题。上线前需确认头像并替换示例邮箱和邮件链接。
