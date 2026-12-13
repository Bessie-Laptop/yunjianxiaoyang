# 云间寻小羊｜接续说明

更新时间：2026-12-13。本文件是当前接续入口，优先于旧计划、旧资产说明中的历史状态。项目总览、URL 入口与文案位置索引见根目录 `README.md`；当前资料清单见 `最新资料入口.md`。

## 当前实际状态

- 纯前端应用，没有后端。React 19 + three.js（react-three-fiber / drei / postprocessing）+ Vite 7 + TypeScript，进度存在 localStorage。
- 29 件文物（青铜器 3、玉石器 12、陶瓷 4、珐琅 2、雕塑 8），五个 3D 世界全部可运行。
- 首页与四个模块都有完整界面：吉羊图鉴、羊羊世界、陶艺工坊、纹样图鉴；"我的收藏"只有标题文案，没有界面。
- 玩法闭环已接通：翻卡或场景内点击发现文物 → 档案与羊羊 ID 卡 → 放大镜找纹样（8 件文物共 16 个热点）→ 羊羊三选一问答（29 题）→ 全部完成后触发通关寄语。
- 场景内每个世界一种信号源（编钟 / 金色枫叶 / 漩涡 / 风铃 / 投石），触发后羊回应并冒出问号，点击问号看故事卡。
- 3D 羊由卡片插画 `cards/rN-sheep.png` 重建（`landscape/ReferenceSheep.tsx` + `sheepReferenceGeometry.ts`），`public/sculpt-surfaces/` 的 19 张贴图属于旧路线，当前未被引用。
- 三个开场：四幕动画（`?intro=original`）、穿云（`?tab=worlds&intro=clouds`）、文物化羊（`?intro=relic`）。
- 最近一轮改动集中在羊羊 ID 卡与档案弹层：`SheepDialogue.tsx`、`sheep-dialog.css`、`RelicArchive.tsx`、`SceneHeader.tsx`、聚焦运镜 `SheepFocusCamera.tsx` 与 `useSceneCloseupCamera.ts`。

## 尚未完成

- 我的收藏：没有展示界面，工坊作品只写进 `sheep-works`，没有地方看。
- 页面内没有模块导航，工坊与我的收藏只能手输 URL 进入。
- 锦彩芳苑是半成品：`landscape/config.ts` 的 `corridors`、`blossomTrees`、`greenTrees` 为空数组，界面留着"查看预留位置"调试按钮，`tests/corridor-edge.test.mjs` 两项因此失败。
- 早期文档写的"每组发现两件才开放世界"没有实现，五个世界均可直接进入。
- 未被引用的代码：`PatternQuiz.tsx`、`Patterns.tsx` 的 `StickerPicker`、`landscape/ImageSculptedSheep.tsx`、`LegacyScene.tsx`、`ClayReference.tsx`、`movement.ts`。
- 名片导出、在线分享、登录同步均未实现。

## 先读哪些文档

1. `README.md`：运行方式、URL 入口、模块与数据、文案位置索引。
2. `最新资料入口.md`：当前成品资源清单与命名。
3. 本文件：当前状态、验证方式与接续优先项。
4. `docs/2026-11-05-自动场景制作复盘与提示词.md`：制作流程与约束，仍然适用。
5. `docs/给AI的场景制作提示词.txt`：可以直接发给接手方的完整要求。

`PROJECT_OUTLINE.md`、`TECHNICAL_DIRECTION_V2.md`、`项目记录与问题清单.md` 与 `docs/` 下 2026-11 的文档是历史记录，不代表当前版本。

## 启动和验证

需要支持当前 Vite 的 Node.js，推荐 Node.js 24。

```powershell
cd web
npm ci
npm run dev -- --port 5173
```

打开终端实际输出的地址。`127.0.0.1` 是本机预览，不是已部署的网站。

验证：

```powershell
npm run build
node --test --test-isolation=none tests/*.test.mjs
```

- 构建通过，仍提示单包超过 500 kB。
- 测试 37 项中 35 项通过；失败的 2 项是 `tests/corridor-edge.test.mjs`，原因是锦彩芳苑走廊配置为空，不是回归。
- 自动检查不能替代审美结论；改完视觉或文案要在浏览器里实际看一遍。

## 文件导航

- `web/src/Portal.tsx`、`portal.css`：首页与四个模块的容器、模块标题文案。
- `web/src/DiscoverCarousel.tsx`、`RelicArchive.tsx`、`RelicArchiveText.tsx`、`ArchiveKeywords.tsx`：图鉴卡牌与文物档案。
- `web/src/SheepDialogue.tsx`、`sheep-dialog.css`：羊羊 ID 卡（自我介绍、朝代、外貌）与档案弹层。
- `web/src/SheepChallenges.tsx`：问答题目、纹样热点与进度。
- `web/src/sheepStories.ts`：场景内故事卡文案。
- `web/src/SheepWorldMap.tsx`、`WorldSheepExplorer.tsx`、`SceneHeader.tsx`：世界地图、羊羊名单、场景顶栏。
- `web/src/{bronze,jade,ceramic,stone}/`、`BaseStudy.tsx`、`scenes/SceneStudy.tsx`：五个世界。
- `web/src/landscape/`：共享的羊、亭廊、植物、几何与导航。
- `web/src/catalog.json`、`patterns.json`、`patternVariants.json`：文物与纹样数据。
- `web/public/`：运行所需图片与模型。
- `relics/`、`Introduction/`、`patterns/`：用户提供的原始资料。
- `design/`：参考图与历史资产；`design/scenes/*/reference.png` 是五个世界的视觉依据。

## 改文案与弹层时注意

- 文案位置索引在 `README.md` 的"文案位置索引"一节，改文本先查那里。
- `catalog.json` 的 `text` 首行必须是文物名，第二行是"新/故 + 数字"的馆藏号，结尾 `关键词：` 行会被拆出来高亮；破坏格式会导致档案标题区显示"馆藏编号待核实"。
- 热点坐标是**未裁剪原图**的百分比椭圆，改 `catalog/` 里的原图后要同步核对 `SheepChallenges.tsx` 的 `hotspots`。
- 羊羊 ID 卡用 `ResizeObserver` 按容器缩放内容（`--sheep-id-scale`），改卡片结构后要检查窄窗口下的缩放。
- 弹层样式集中在 `sheep-dialog.css`、`scene-header.css`、`discover.css`，主题色变量在 `scene-themes.css`。
- 3D 羊由卡片插画重建，改 `public/cards/rN-sheep.png` 会同步改变场景里的羊；换图后要改 `DiscoverCarousel.tsx` 里 `sheepArt()` 的 `?v=` 版本号，否则浏览器可能仍显示旧图。
- 不要运行根目录 `build-portal-catalog.cjs`：它会重排 id 并把图片前缀写成 `/catalog/`，覆盖现有 `catalog.json`。

## 协作方式

用户最新协作方式：先规划地块，逐件搭建，由 AI 自审、返工后继续，用户只做最终整体把关。不要沿用早期文档里每件都等待用户批准的流程。

## 接续优先项

1. 补齐"我的收藏"展示页，并给工坊、收藏加上页面内入口。
2. 决定锦彩芳苑走廊、花树、绿树是补做还是移除；确认后同步处理调试按钮与失败的走廊测试。
3. 确认是否需要"每组发现两件才开放世界"的门槛。
4. 继续按用户指定的细节调整文案与弹层，每次改动在浏览器里实际验证。

## 仓库现状

仓库包含源码、依赖清单与锁文件、测试、全部文物资料、参考图与历史 Blender 源文件。`node_modules/`、`dist/`、日志与构建缓存已在 `.gitignore` 中排除。
