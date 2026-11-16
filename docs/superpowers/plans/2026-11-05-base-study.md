# 基座局部样片 Implementation Plan

**Goal:** 制作供用户单独审核的轻量基座，不扩建场景。
**Architecture:** 独立 R3F 预览入口；连续圆角岩体网格、程序化表面纹理、草皮过渡和静态软阴影。旧场景通过 ?scene=legacy 保留。
**Tech Stack:** 项目现有 React、TypeScript、Three.js、R3F、Drei；无新增依赖，无 Blender。
**Spec:** 本轮对话：固定俯仰、左右小幅转动；只做基座，细节优先，完成后用户审核。

## Global Constraints
- 左右转动 ±8°；限制缩放，禁止俯仰和平移。
- 不加载旧 GLB，不加入建筑、角色或玩法，不批量生成后续资产。
- 艺术效果待用户审核，构建成功不等于审核通过。

### Task 1: 基座与独立预览
**Files:** Create `web/src/BaseStudy.tsx`, `web/src/base-study.css`; modify `web/src/main.tsx`。
- [x] 建立连续分环网格，圆角方形外轮廓，岩层不做独立方盒。
- [x] 添加确定性的岩层颜色/凹凸纹理、裂隙、草地纹理、边缘细节、低成本软阴影。
- [x] 提供左端、正面、右端、细节和复位按钮；固定俯仰。
- [x] 运行生产构建，浏览器核对全景、两端角度、放大与按钮。
- [x] 保存截图、更新进度，交用户审核后停止扩展。
