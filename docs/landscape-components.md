> **历史记录（2026-11）**：本文记录当时的制作过程与代码状态，对当前版本的描述已过期；其中的流程与约束仍可参考。
> 当前状态、入口与文案位置见根目录 `README.md`；接续说明见 `HANDOFF_README.md`；当前资料清单见 `最新资料入口.md`。

# 地景部件修改与复用

统一配置：`web/src/landscape/config.ts` 的 `gardenStudy`。当前预览只装配该配置，没有在组件里绑定某一座湖。

## 文件职责

| 文件 | 职责 |
| --- | --- |
| `landscape/config.ts` | 配置类型、当前基座和湖边参数 |
| `landscape/Landscape.tsx` | 装配基座与配置中的各个湖泊，统一移动和旋转 |
| `landscape/IslandBase.tsx` | 基座岩体、草皮、土层、边缘装饰与程序纹理 |
| `landscape/layout.ts` | 公共轮廓、位置/旋转换算、配置检查 |
| `landscape/ground.ts` | 草地网格和零个或多个湖泊开口 |
| `Lakeside.tsx` | 每座湖的水面、岸坡、岸石、岸草与水波 |
| `landscape/Grass.tsx` | 可在其他区域复用的实例化草叶，保留上一版叶形 |
| `landscape/StonePath.tsx` / `pathGeometry.ts` | 可配置石板小径、倒角石板、路缝及淡出路缘 |
| `landscape/Pavilion.tsx` / `pavilionGeometry.ts` | 亭台、柱梁栏杆、瓦顶及脊饰 |
| `landscape/pavilionLayout.ts` | 统一台阶参数与入口坐标，小径末端跟随入口 |
| `landscape/LayoutReservations.tsx` | 审核时显示尚未制作部件的预留区域 |
| `landscape/Corridor.tsx` / `corridorLayout.ts` | 回廊与亭子连接，统一入口面和自动栏杆开口 |
| `landscape/architecture.ts` | 亭子和回廊共用的材质生成与构件合批 |
| `landscape/footprint.ts` / `pathOccupancy.ts` | 浮岛真实轮廓裁切、距离计算与路面草石避让 |
| `BaseStudy.tsx` | 审核页面、灯光、相机与按钮 |

## 常见修改

- 整块地景移动：`position: [x,y,z]`；整体转向：`rotation`（弧度）。湖和开口随基座一起移动。
- 基座宽长：`base.size`；岩体厚度：`base.depth`；地表高度：`base.groundY`。建议厚度至少 0.35，不能薄于湖底。
- 湖泊位置：`lakes[n].position: [x,z]`，相对基座；大小：`radii: [横向半径,纵向半径]`；旋转：`rotation`。
- 岸线形状：`shoreline` 三项控制大、中、小尺度起伏。建议从默认值附近小幅修改，不是任意形状编辑器。
- 岸坡宽度：`openingScale`（必须大于 1）；水面相对地面的落差：`depth`。
- 水色：`water.deep / middle / shallow`，为线性 RGB 三项数值；速度：`water.speed`。
- 岸坡颜色：`bankColors`；岸石的分组、大小与配色：`stones`。
- 草量：`grass.clumps / bladesPerClump`；前后高度：`frontHeight / height`；宽度：`width`；散布：`spread`；配色：`colors`。
- 基座边缘草、苔藓和碎石量：`base.edge`。设为 0 可关闭相应装饰。
- 石板小径：`paths` 数组，可省略或设为 `[]`；每条路径配置独立 `id`、`points`（基座内的 `[x,z]` 控制点）、`width`、`columns`、`stoneLength`、`gap`、`thickness`、`bevel`、`colors` 与 `seed`。修改控制点后石板与路缘一并重建；路线不要急折、自交、越界或穿过水面。当前样片已检查与湖泊开口不重叠，生成器不自动绕湖寻路。
- 亭子：`pavilions` 数组；位置、旋转、台基宽深、屋顶宽、柱高、屋顶起拱、顶冠偏移和配色可独立修改。当前小径最后两个控制点由 `pavilionEntry(referencePavilion, extra)` 生成，调整亭位、旋转或平台深度时入口连接一起更新；较大移动后仍需审核整条路线。
- 回廊：`corridors` 数组；`connectTo` 指定亭子 id，`side` 指定亭子本地连接面（front/right/back/left），配置 `length / width / bays / columnHeight / roofRise`。连接位置与朝向由亭台边缘推导。`Landscape` 自动打开相接侧栏杆，不需要另手工删除网格；回廊入口无横栏，两边地板同高。较大改动仍需核对屋顶交接和浮岛边界。
- 路口齐边：`edgeFlush: true`；路径起点可在岛外，实际网格会沿基座真实轮廓裁切并接平。复用 `StonePath` 时必须同时传 `base`。`Landscape` 已自动传入。常规独立小径可设为 false；浮岛草沿会避让小径，不再穿出入口路面。
- 预留区：`reservations` 中仅记录尚未制作部件的名称、地面位置与尺寸。`Landscape` 的 `showReservations` 控制标记显示，不会加载相应美术资产。
- 参考图机位：`studyCamera.azimuth / polar`；当前为 45° 方位、30° 仰角，俯仰锁定，左右 ±8°。
- `seed` 为分布种子；不改种子时，调整其他参数不会每次随机换一套分布。

## 复用示例

```tsx
import Landscape from './src/landscape/Landscape';
import {gardenStudy} from './src/landscape/config';

const anotherGarden = structuredClone(gardenStudy);
anotherGarden.lakes[0].position = [-1, 0];
anotherGarden.lakes[0].rotation = Math.PI / 6;
anotherGarden.lakes[0].radii = [1.1, 0.8];

// 放在已有 R3F Canvas 中。
<Landscape config={anotherGarden} motion={false} />
```

只要基座：`lakes: []`。增加另一座湖：复制配置到 `lakes` 并设置不同 `id`、位置和大小；多个湖岸不能重叠，也不能越过基座边缘，越界配置会给出明确错误。场景更新时使用新配置对象，不原地修改已传给 React 的对象。

本次只整理已实现的地景部件，没有制作通用可视化编辑器。灯光、纹理生成配方及石头基本造型仍分别在预览或部件文件中，替换这些实现不会要求重写场景布局。

## 检查

`npm run build`；`node --test tests/landscape.test.mjs tests/path.test.mjs tests/pavilion.test.mjs tests/corridor-edge.test.mjs`（Node.js 24，直接读取 TypeScript）。15 项检查覆盖地景/路径/亭子的原有 12 项检查，以及回廊连接与同高地板、连接侧栏杆自动开口、真实浮岛边界裁切与路面接平。

2026-11-05：曾试制弯曲厚叶版草，用户认为不如上一版，已撤回该外观尝试。保留组件拆分和集中配置，当前岸草继续作为待改进的上一版基线，不标记为视觉达标。
