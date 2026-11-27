# AGENTS.md — 教辅项目 · 前端（teach-web）

> 教辅项目的前端。**派生自 `atelierkit/web`**（基线提交 `2f03ca0`，2026-11-23；2026-11-27 新建仓库拷入），
> 已裁掉 `cloud` / `tencent` / `aliyun` / `data` 四个业务域及其专用小部件。
> 方案文档在个人工具平台工作区：`teach-project-plan-2026-11-27.md`。

**复制之后与 `atelierkit/web` 各自独立演进，不再同步**：登录页、访问控制页、布局与菜单都可以按本项目的需要自由改动，
不必迁就上游形状；上游的更新也不会传导过来（除依赖漏洞外，升级依赖时两边各评一次）。


## 技术栈

- Angular 22（standalone + `provideZonelessChangeDetection`）
- ng-alain 22 + `@delon/*`（theme / abc / acl / auth / form / chart / cache / util）
- ng-zorro-antd 22、less、Yarn 1.22.22

## 目录

| 路径 | 说明 |
| --- | --- |
| `src/app/core` | 启动、菜单、拦截器、守卫、`startup.service` |
| `src/app/layout` | `basic`（管理端布局）、`blank`（无壳）、`passport`（登录） |
| `src/app/routes` | `home` / `passport` / `auth`（用户·角色·令牌）/ `admin`（配置·日志）/ `user` / `exception` |
| `src/app/shared` | `SHARED_IMPORTS`、`json-schema` 小部件、`st-widget`、`utils` |

> **待办（M0.5）**：拆成 `projects/admin`（管理端 + 家长端）与 `projects/student`（学生端）
> 两个 Angular 应用，共用 `libs/core`。原因是后台主题 CSS 约 632 KB，不该送到学生手机上。
> 拆分前的单应用结构可正常工作，拆分是结构性改造，**不要与业务开发混在一次提交里**。

## 硬性规则

1. **顶层菜单项只能是「组」**：`{ text, group: true, children: [...] }`。直接写 `{ text, link }` 会渲染成点不动的灰色标题；
   想放"直接可点的入口"必须 `group: false` 容器 + `children`。
2. **图标必须注册**：`icon.value` 出现在 `src/style-icons.ts`（TS 字符串）或 `style-icons-auto.ts`（模板内自动生成），
   否则侧边栏空白、按钮抛 `the icon xxx-o does not exist`。对应关系由 `menu.constant.spec.ts` 与 `style-icons.spec.ts` 自动校验。
3. **页面外壳统一** `page-header` + `nz-card`；不引入旧 `marbleqi/web` 的 `@brand` 组件（本仓库没有）。
4. **服务端分页自己持 `pi` / `ps` / `total` 三个 signal**，并 `[page]="{ front: false }"`；`front` 忘关就只在当前页数据里翻页。
5. **纯逻辑抽独立文件再测**（`*.format.ts` / `*.model.ts`），不要从 `*.component.ts` 导入逻辑。

## ⚠️ 覆盖率陷阱（实测过）

本仓库的覆盖率只统计"被测试**加载过**的文件"，且 `coverage.include/exclude` 不生效。
一旦某个 spec 导入了页面组件（组件会 import `SHARED_IMPORTS`），整片页面模块就进分母，
全局语句覆盖率从 92% 掉到 72%，门禁直接红。

⇒ 断言尽量压在纯函数上；组件 spec 只在必要时写，写之前先确认它不会把大模块拖进分母。

## 提交门禁

`.husky/pre-commit` 顺序执行：

```
tsc -p tsconfig.app.json --noEmit
node scripts/check-icons.mjs
npx --no-install lint-staged
ng test --watch=false
```

- **不要 `--no-verify` 绕过**；缺浏览器时先 `npx playwright install chromium`。
- `tsc --noEmit` 是唯一能发现模板绑定类型错误的一步（lint 看不见）。

## 运行

```bash
yarn start          # 起开发服务器
yarn build          # 生产构建
yarn test           # 单元测试（浏览器模式）
yarn lint           # lint:ts + lint:style
```

后端地址见 `proxy.conf.js` 与 `src/environments/`；**不要把真实地址与密钥写进入库文件**。
