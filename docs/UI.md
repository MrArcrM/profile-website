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

## 个人主页（PRD-2） · V2

[桌面稿 · 1440px](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=14-62) · [移动稿 · 768px](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=14-106) · [桌面原型](https://www.figma.com/proto/0S35VLKUsNCTTiYuQjURMM/个人网站?page-id=1-3&node-id=14-62&scaling=scale-down-width) · [堆叠演示](https://www.figma.com/proto/0S35VLKUsNCTTiYuQjURMM/个人网站?page-id=1-3&node-id=15-1028&scaling=scale-down)

按 [Living Portrait Hero](https://motionsites.ai/design/living-portrait-hero) 和项目内的《主页参考 1 提示词》调整。以 768px 为分界，移动端保留左右分列的首屏导语和联系按钮。窄屏时项目卡标题与图组可换行。

- 首屏使用 #0C0C0C 背景和 #D7E2EA 浅色文字。英文问候语及编号使用 Kanit Black，中文使用 Noto Sans SC。[字标源稿](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=12-28)和[头像组件](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=12-23)在组件页。
- 原型中，悬停头像转为正视，移开恢复侧望。点击头像可看爱心眼、微笑、眨眼。导航和按钮支持页内跳转。
- 双排图带展示 MotionSites 的设计参考，静态稿使用首帧。[原始 GIF](https://www.figma.com/design/0S35VLKUsNCTTiYuQjURMM/个人网站?node-id=15-691)单独保留，未作为个人作品。关于我收录校内经历，白底技能区列出五项能力。
- 三张精选项目卡在长页展开。独立演示中点击切换卡片，每层偏移 28px，已浏览卡片每次缩小 3%。项目详情页不在本次范围内。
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
