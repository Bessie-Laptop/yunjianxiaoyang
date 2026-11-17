# 朴石郊原与吉金古墟 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 优化朴石郊原的布局、接地与渲染成本，按冬雪 v7 参考制作可进入的吉金古墟。

**Architecture:** 共享观察界面、正交相机和固定远景；两个场景保持独立几何。青铜场景按地块、礼器、雪景分组件，入口只追加 bronze 路由。

**Tech Stack:** React、Three.js、React Three Fiber、TypeScript、Vite。

**Spec:** `docs/给AI的场景制作提示词.txt` 与 `docs/2026-11-06-方形地块修订与芳苑背景.md`。

## Global Constraints

- 正方形顶面、四个直角、四侧竖直的厚地块。
- 吉金古墟采用 v7 积雪参考；保留左后主鼎、右后编钟、中央活动空地。
- 相机水平 ±60°，极角 .25–1.38；保留其它场景与资料。
- 自动检查、浏览器检查和用户审美验收分开记录。

### Task 1: 共享观察与远景

**Files:** Create `web/src/scenes/SceneStudy.tsx`, `web/src/scenes/SeasonBackdrop.tsx`。

- [ ] 封装现有 creek 界面，按视口尺寸设置相机，提供复位、远近和暂停入口。
- [ ] 使用现有 FixedBackdrop 与 mountainGeometry，远景留在地块后方；冬景降低饱和度。

### Task 2: 朴石郊原

**Files:** Modify `web/src/stone/StoneStudy.tsx`, `web/src/stone/StoneDetails.tsx`。

- [ ] 保留右后树石和左前卧石；石头高度从实际底面推导，主树落在石顶。
- [ ] 麦穗改成实例化渲染；分簇放在边缘，避免超出方形地块。
- [ ] 检查全景、近景和窄屏，保留中央空地。

### Task 3: 吉金古墟

**Files:** Create `web/src/bronze/BronzeStudy.tsx`, `web/src/bronze/BronzeRelics.tsx`, `web/src/bronze/BronzeWeather.tsx`; Modify `web/src/main.tsx`。

- [ ] 地块 11×11，顶面 y=0，厚度约 1.9；左后主鼎台、右后编钟，前方小鼎与觚。
- [ ] 礼器用有壁厚的旋转几何、管状耳、三足及浮雕纹饰；不是实心封口圆柱。
- [ ] 中央石路留白，雪覆盖地面、台阶、梁顶和四周边角；雪点可暂停。
- [ ] 接通 `?scene=bronze`，校验门户中现有链接。

### Task 4: 验证

- [ ] `npm run build` 与 `node --test --test-isolation=none tests/*.test.mjs`。
- [ ] 浏览器打开两个场景，检查参考图、复位、缩放、相机边界、暂停和窄屏。
- [ ] 保存截图和自审记录；明确仍待用户最终审美验收。
