# 云间寻小羊

在云间小世界里，寻找 29 件古文物对应的小羊：翻卡揭谜、进五个 3D 世界找羊、认识纹样、在工坊捏一只自己的小羊。

纯前端应用，**没有后端服务**：React 19 + three.js（react-three-fiber / drei / postprocessing）+ Vite 7 + TypeScript。进度与作品存在浏览器 localStorage。

当前版本：2026-12-13。29 件文物、五个 3D 世界、首页与四个模块均可运行；"我的收藏"仍是空壳。

## 运行

```powershell
cd web
npm install        # 首次安装；有锁文件时可用 npm ci
npm run dev        # http://127.0.0.1:5173/
```

验证：

```powershell
npm run build                                     # tsc -b && vite build，产物在 web/dist/
node --test --test-isolation=none tests/*.test.mjs
```

- 构建通过，仍有单包体积超过 500 kB 的提示（three.js 与 react-three-fiber 依赖）。
- 测试 37 项中 35 项通过。失败的 2 项在 `tests/corridor-edge.test.mjs`，原因是锦彩芳苑的 `corridors` 配置为空数组，详见"已知未完成"。

## 入口与 URL 参数

页面内**没有模块导航栏**，模块切换靠 URL 参数；3D 世界内通过顶栏的"图鉴手册 / 世界地图 / 通关进度"往返。

| 地址 | 内容 |
| --- | --- |
| `/` 或 `?tab=intro` | 羊羊剪影首页，点击「开启云间小旅程」进入世界地图 |
| `?tab=discover` | 吉羊图鉴；可加 `&relic=rX` 直接打开某件文物档案 |
| `?tab=worlds` | 羊羊世界（3D 小岛地图） |
| `?tab=create` | 陶艺羊羊工坊 |
| `?tab=collect` | 我的收藏（当前没有界面） |
| `?tab=patterns` | 纹样图鉴 |
| `?scene=bronze\|jade\|ceramic\|garden\|stone` | 直接进入对应 3D 世界（缺省为 bronze） |
| `?intro=original` | 四幕开场动画 |
| `?tab=worlds&intro=clouds` | 世界地图 + 穿云开场 |
| `?intro=relic` | 文物化羊开场，播完进入缺省世界（吉金古墟） |
| `?ending=preview` | 只预览通关寄语 |
| `?scene=legacy`、`?scene=clay-reference` | 调试场景，非当前路线 |

## 模块

| 模块 | 主要文件 | 说明 |
| --- | --- | --- |
| 首页 | `web/src/Portal.tsx`（tab -1）、`HomeBackdrop.tsx` | 29 张剪影漂浮，CTA 指向世界地图 |
| 吉羊图鉴 | `DiscoverCarousel.tsx`、`RelicArchive.tsx`、`RelicArchiveText.tsx` | 五分类横向翻卡；未揭晓显示剪影，点击即发现；已揭晓可翻到文物原图；档案弹层含放大镜找纹样 |
| 羊羊世界 | `SheepWorldMap.tsx`、`WorldMapEntry.tsx`、`MapLoading.tsx` | 3D 小岛地图，五个世界入口与进度面板 |
| 陶艺工坊 | `Workshop.tsx`、`ClayScene.tsx`、`ClaySculpture.tsx` | 揉泥 → 装饰 → 上釉 → 烧制 → 成品六步；纹样贴纸受已学纹样限制 |
| 纹样图鉴 | `Patterns.tsx`、`PatternWheel.tsx`、`patternStickers.ts` | 回纹转盘（21 个变体）+ 纹样档案弹层 |
| 我的收藏 | 无 | 数据存了，但没有展示界面 |
| 场景顶栏 | `SceneHeader.tsx`、`WorldSheepExplorer.tsx` | 图鉴手册、世界地图、通关进度下拉、羊羊名单侧栏 |
| 通关寄语 | `EndingLetter.tsx` | 全部挑战完成时触发；火漆信封 + 逐字动画 |

## 五个 3D 世界

每个世界一种"信号源"，触发后附近的羊回应并冒出问号，点击问号听它讲故事。

| 参数 | 世界 | 文物组 | 季节美术 | 找羊方式 |
| --- | --- | --- | --- | --- |
| `bronze` | 吉金古墟 | 青铜器 3 件 | 冬雪青铜绿 | 敲编钟 |
| `jade` | 玉环牧场 | 玉石器 12 件 | 暖秋金草、枫树 | 接住飘落的金色枫叶 |
| `ceramic` | 青釉溪坞 | 陶瓷 4 件 | 雨后溪谷、竹林 | 点下游漩涡 |
| `garden` | 锦彩芳苑 | 珐琅 2 件 | 暖春皇家园林 | 摇亭下风铃 |
| `stone` | 朴石郊原 | 雕塑 8 件 | 夕照湿地、圆石 | 捡碎石投掷 |

共用部分：正交相机 + OrbitControls（禁平移、方位角 ±60°）、近景机位按钮、羊本体 `landscape/WalkingSheep.tsx`（自主漫游、可拖拽、点击对话）、`landscape/CatalogFlock.tsx`（按分类布羊）、`useSheepSignal.ts`（信号选羊）。音效全部是 WebAudio 运行时合成，没有音频文件。

3D 羊不是独立模型：`landscape/ReferenceSheep.tsx` 用 `cards/rN-sheep.png` 这张卡片插画，通过 `sheepReferenceGeometry.ts`（Web Worker）重建出立体羊，造型参数来自 `landscape/catalogSheepProfiles.ts`。改卡片插画会直接影响场景里的羊。

## 数据与资源

| 数据 | 位置 | 说明 |
| --- | --- | --- |
| 文物清单 | `web/src/catalog.json` | 29 条，`id`（r0–r28）/ `name` / `group` / `image` / `text` |
| 纹样 | `web/src/patterns.json` | 11 种（p0–p10），含介绍、结构、应用、相关文物 |
| 纹样变体 | `web/src/patternVariants.json` | 21 个（v0–v20），名称格式"父纹样·变体名" |
| 问答与热点 | `web/src/SheepChallenges.tsx` | 29 道三选一；8 件文物共 16 个纹样热点 |

`web/public/` 资源命名：

| 目录 | 数量 | 规律 |
| --- | --- | --- |
| `cards/` | 29 组 | `rN-sheep.png` 羊羊插画、`rN-photo.png` |
| `previews/cards/` | 58 | `rN-sheep.webp`、`rN-photo.webp`（轮播缩略） |
| `previews/relics/` | 29 | `rN.webp`（档案原图预览） |
| `catalog/` | 29 + 5 | `rN.jpg` 文物原图；`bronze/jade/ceramic/garden/stone.png` 世界封面 |
| `outlines/` | 29 | `rN-outline.png` 剪影 |
| `relic-cutouts/` | 29 | `rN.webp` 抠图（开场用） |
| `sculpt-surfaces/` | 19 | `rN.jpg`，旧路线的 3D 羊表面贴图，**当前未被引用** |
| `patterns/` | 11 种 | `pN.png`、`pN-transparent.png`，另有 `full/`、`variants/` |
| `intro/` | 4 | 开场四幕底图 |

原始资料（保留，不参与运行）：`relics/`（文物图片）、`Introduction/`（文物介绍文本）、`patterns/`（纹样图鉴原始资料）、`design/`（参考图与历史资产）。

## 本机进度

| 键 | 内容 |
| --- | --- |
| `sheep-discoveries` | 已发现文物 id 数组（兼容旧键 `sheep-met-in-world`） |
| `sheep-challenges-v2` | `{details:["rX:pY"], answers:["rX"]}`，纹样热点与问答进度 |
| `sheep-patterns` | 已学纹样变体 id |
| `sheep-works` | 工坊作品 `{id,name,color,horn,stickers[]}` |

全部问答与热点完成后派发 `sheep-challenges-completed`，触发通关寄语。

## 文案位置索引

改文本时按这里找。

| 文案 | 文件 | 位置 |
| --- | --- | --- |
| 羊羊自我介绍（ID 卡引言） | `web/src/SheepDialogue.tsx` | `introductions` |
| 羊羊 ID 卡的朝代与外貌 | `web/src/SheepDialogue.tsx` | `profiles` |
| 文物名称、分组、档案全文 | `web/src/catalog.json` | `name` / `group` / `text` |
| 场景内故事卡 | `web/src/sheepStories.ts` | `sheepStories` |
| 羊羊三选一问答 | `web/src/SheepChallenges.tsx` | `questions` |
| 放大镜热点与提示语 | `web/src/SheepChallenges.tsx` | `originalHotspots`、`hotspots` |
| 纹样介绍 | `web/src/patterns.json` | `name` / `intro` / `description` / `structure` / `application` |
| 档案与纹样关键词高亮 | `web/src/ArchiveKeywords.tsx` | `patternKeywords` |
| 模块标题与副标题 | `web/src/Portal.tsx` | `titles`、`descriptions` |
| 首页主标题、导语、数据来源弹层 | `web/src/Portal.tsx` | `.portal-hero-copy`、`.portal-data-sources` |
| 四幕开场文案 | `web/src/introScenes.ts` | `introScenes` |
| 通关寄语 | `web/src/EndingLetter.tsx` | `paragraphs` |
| 工坊步骤名、提示语、按钮 | `web/src/Workshop.tsx` | `stepLabels`、`.clay-table-note` 数组、按钮文字 |
| 世界地图简介 | `web/src/SheepWorldMap.tsx` | 五段世界介绍 |
| 加载页引导语 | `web/src/MapLoading.tsx` | 三条提示 |
| 场景标题与近景按钮 | 各 `*Study.tsx` | `bronze/`、`jade/`、`ceramic/`、`stone/`、`BaseStudy.tsx` |
| 顶栏按钮与进度项 | `web/src/SceneHeader.tsx` | `counters` |
| 羊羊名单侧栏 | `web/src/WorldSheepExplorer.tsx` | 按钮与 aria-label |
| 卡牌提示 | `web/src/DiscoverCarousel.tsx` | alt 与 aria-label |

`catalog.json` 的 `text` 有格式约定，改档案正文时注意：

- 首行必须是文物名（与 `name` 相同，或去掉末尾括号后缀），否则 `archiveBody()` 不会剥离首行。
- 紧接着一行是馆藏号，格式为"新"或"故"加数字（如 `故00102489`），`RelicArchive.tsx` 用 `/^([新故]\d+)[ \t]*(?:\r?\n[ \t]*)+/` 提取并显示；识别不到时显示"馆藏编号待核实"。
- 结尾的 `关键词：a b c` 一行会被拆出来做高亮。
- 换行用 `\r\n` 或 `\n` 都可以。

## 已知未完成

- **我的收藏**（`?tab=collect`）没有任何界面；`sheep-works` 里的工坊作品没有展示页。
- **没有页面内导航**：工坊和我的收藏只能手输 URL 进入，首页 CTA 只通向世界地图。
- **锦彩芳苑是半成品**：`landscape/config.ts` 里 `corridors`、`blossomTrees`、`greenTrees` 都是空数组，界面上还留着"查看预留位置"调试按钮；`tests/corridor-edge.test.mjs` 的 2 项因此失败。
- **世界开放门槛未实现**：早期文档写的"每组发现两件才开放世界"在代码里没有对应逻辑，五个世界现在都可以直接进入。
- **未被引用的代码**：`PatternQuiz.tsx`、`Patterns.tsx` 里的 `StickerPicker`、`landscape/ImageSculptedSheep.tsx`、`LegacyScene.tsx`、`ClayReference.tsx`、`movement.ts`。
- 陶瓷场景仍保留 `?stage=`、`?sample=` 灰度调试参数。

## 注意事项

- 卡片插画带缓存版本号：`DiscoverCarousel.tsx` 的 `sheepArt()` 会在地址后加 `?v=20261115-5`（r4 单独为 `r4-back-clean`）。换了 `public/cards/rN-sheep.png` 之后要同步改这个版本号，否则浏览器可能仍显示旧图。
- 不要随意运行根目录的 `build-portal-catalog.cjs`：它会从 `relics/` 和 `Introduction/` 重新生成 `catalog.json` 并重排 id，而且写入的图片前缀是 `/catalog/`，与当前的 `./catalog/` 不一致，会覆盖掉现有内容。
- 样式没有使用 CSS Modules 或预处理器：全局样式在 `main.tsx` 引入（`style.css`、`scene-themes.css`、`viewport-layout.css`），其余由组件就近 import。主题色约定在 `scene-themes.css`。

## 历史文档

`PROJECT_OUTLINE.md` 和 `docs/` 下 2026-11 的文档记录的是当时的制作过程，**不代表当前版本**，已在各文件开头标注。`TECHNICAL_DIRECTION_V2.md`、`项目记录与问题清单.md` 同为历史资料，未加标注。接续说明见 `HANDOFF_README.md`，当前资料清单见 `最新资料入口.md`。
