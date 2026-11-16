# 庭院造型与点景 Implementation Plan

> 本轮用户已授权在当前会话直接实施；不分派代理。

**Goal:** 改善树、湖石、小羊轮廓，并以水岸和成组植被完善锦彩芳苑。

**Architecture:** 沿用实时几何与集中布局，保留旧羊组件和 GLB，新羊独立组件；装饰位置进入配置并参与避障。

**Tech Stack:** React, React Three Fiber, Three.js, TypeScript.

**Spec:** docs/2026-11-05-今晚工作总结与后续场景接续.md，以及本轮用户对树、湖石、小羊和其他美术元素的授权。

## Global Constraints

- 仅调整锦彩芳苑；旧羊资产不覆盖，不恢复此前被否决的整轮调整。
- 维持亭廊、小径联动与羊的地面补偿。增加全景上下和背面观察。
- 功能验证和审美验收分别记录。

### Task 1: 树与湖石
- [x] 修改 greenTreeGeometry.ts 的分枝、冠团比例与叶片尺度，避免层叠叶盘。
- [x] 修改 lakeRockGeometry.ts 的距离场，形成偏峰、腰部空洞、宽基座；减弱 LakeRock.tsx 的高频纹理。
- [x] 浏览器检查全景及树石正、侧、背视角。

### Task 2: 小羊
- [x] 新增 GardenSheep.tsx：收短躯干、大头短鼻、细腿、小金角；两种珐琅配色与侧面卷纹。
- [x] WalkingSheep.tsx 接入新组件，沿用逐蹄支撑补偿，保留历史组件。
- [x] 检查暂停、散步、避障和近景。

### Task 3: 庭院点景与观察
- [x] 配置新增错落树木、成片灌木、两盏石灯；石灯加入 sheepNavigation.ts 避障。
- [x] 新增 GardenAccents.tsx：荷叶莲花、灯、树下落瓣和低花簇；Landscape.tsx 装配。
- [x] BaseStudy.tsx 更新说明、全景高低背面观察和左右旋转范围；整理窄屏控件。
- [x] 执行 npm run build 与 node --test tests/*.test.mjs；浏览器检查并记录实际结果。

## 实施记录

2026-11-05：本会话完成。构建通过；node --test --test-isolation=none tests/*.test.mjs 共 24 项通过。浏览器核查全景、两羊近景、湖石背面与绿树俯视。当前为美术修订样片，用户尚未验收。
