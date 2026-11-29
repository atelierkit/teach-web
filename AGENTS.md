# AGENTS.md — 教辅项目 · 前端（teach-web）

> 教辅项目的前端。**派生自 `atelierkit/web`**（基线提交 `2f03ca0`，2026-11-23；2026-11-27 新建仓库拷入），
> 已裁掉 `cloud` / `tencent` / `aliyun` / `data` 四个业务域及其专用小部件。
> 方案文档在个人工具平台工作区：`teach-project-plan-2026-11-27.md`。

**复制之后与 `atelierkit/web` 各自独立演进，不再同步**：登录页、访问控制页、布局与菜单都可以按本项目的需要自由改动，
不必迁就上游形状；上游的更新也不会传导过来（除依赖漏洞外，升级依赖时两边各评一次）。

## 工作区结构：双应用

本仓库是 **Angular CLI 多项目工作区**，两个应用物理隔离：

| 应用 | 路径 | 定位 | 是否引 ng-alain |
| --- | --- | --- | --- |
| `admin` | `projects/admin` | 管理端 + 家长端（登录、访问控制、配置、错题管理） | 是，全套 |
| `student` | `projects/student` | 学生端（我的错题、复习、统计） | **否** |

**为什么拆**（实测数据）：`admin` 首屏初始包 2.38 MB（传输约 457 KB），其中 641 KB 是 ng-zorro + delon 的主题 CSS；
`student` 拆出来后初始包 **214 KB（传输约 59 KB），CSS 仅 384 字节**；
2026-11-29 接入登录与复习页后为 **277.75 KB（传输 74.73 KB）**，仍远低于 admin 的 2.38 MB。学生端一个表格都不用，那 641 KB 属于纯浪费。

**硬约束**：

- `projects/student` **不得** import `ng-alain`、`@delon/*`，也不得引 `ng-zorro-antd` 的全量主题；
  需要某个 nz 组件时按"组件样式"单独引入（`@import "ng-zorro-antd/button/style/index.less"`）；
- 两个应用各有独立的 `styles.less`、`index.html`、`environments/`、`tsconfig.{json,app,spec}.json`；
- 根 `tsconfig.json` 的 `paths` 只服务 admin（`@shared` / `@core` / `@env` / `@_mock`），**student 不要用这些别名**。

> **libs/core 尚未抽取**：`@core` 里的 `default.interceptor` 直接 import `@env/environment`，纯搬迁会失败。
> 学生端改为**自建轻量客户端**（`projects/student/src/app/core/{api,token,auth}.ts`，`fetch` + `token` 头），
> 刻意不抽共享库 —— 抽出来必然把 `@delon/auth` 带进学生端，与“不引后台主题”的拆分目的相悖。
> 将来若两端契约继续膨胀，再按 DI 方式抽 `API_CONFIG`。

## 技术栈

- Angular 22（standalone + `provideZonelessChangeDetection`）
- admin：ng-alain 22 + `@delon/*`（theme / abc / acl / auth / form / chart / cache / util）
- ng-zorro-antd 22、less、Yarn 1.22.22

## admin 目录

| 路径 | 说明 |
| --- | --- |
| `projects/admin/src/app/core` | 启动、菜单、拦截器、守卫、`startup.service` |
| `projects/admin/src/app/layout` | `basic`（管理端布局）、`blank`（无壳）、`passport`（登录） |
| `projects/admin/src/app/routes` | `home` / `passport` / `auth`（用户·角色·令牌）/ `admin`（配置·日志）/ `user` / `exception` |
| `projects/admin/src/app/shared` | `SHARED_IMPORTS`、`json-schema` 小部件、`st-widget`、`utils` |

## 硬性规则

1. **顶层菜单项只能是「组」**：`{ text, group: true, children: [...] }`。直接写 `{ text, link }` 会渲染成点不动的灰色标题；
   想放"直接可点的入口"必须 `group: false` 容器 + `children`。
2. **图标必须注册**：`icon.value` 出现在 `projects/admin/src/style-icons.ts`（TS 字符串）或 `style-icons-auto.ts`（模板内自动生成），
   否则侧边栏空白、按钮抛 `the icon xxx-o does not exist`。对应关系由 `menu.constant.spec.ts` 与 `style-icons.spec.ts` 自动校验。
3. **页面外壳统一** `page-header` + `nz-card`；不引入旧 `marbleqi/web` 的 `@brand` 组件（本仓库没有）。
4. **服务端分页自己持 `pi` / `ps` / `total` 三个 signal**，并 `[page]="{ front: false }"`；`front` 忘关就只在当前页数据里翻页。
5. **纯逻辑抽独立文件再测**（`*.format.ts` / `*.model.ts`），不要从 `*.component.ts` 导入逻辑。
6. **class 名用 kebab-case**（`.entry-title`），不要 BEM 的 `__` —— stylelint 的 `selector-class-pattern` 会报错。

## ⚠️ 覆盖率陷阱（实测过）

覆盖率只统计"被测试**加载过**的文件"，且 `coverage.include/exclude` 不生效。
一旦某个 spec 导入了页面组件（组件会 import `SHARED_IMPORTS`），整片页面模块就进分母，
全局语句覆盖率从 92% 掉到 72%，门禁直接红。

⇒ 断言尽量压在纯函数上；组件 spec 只在必要时写，写之前先确认它不会把大模块拖进分母。

## 提交门禁

`.husky/pre-commit` 顺序执行：

```
tsc -p projects/admin/tsconfig.app.json --noEmit
tsc -p projects/student/tsconfig.app.json --noEmit
node scripts/check-icons.mjs          # 只扫 admin（图标体系属于 ng-alain 壳）
npx --no-install lint-staged
ng test admin --watch=false
# 学生端只有出现 spec 时才跑，避免空测试集挡住提交
```

- **不要 `--no-verify` 绕过**；缺浏览器时先 `npx playwright install chromium`。
- `tsc --noEmit` 是唯一能发现模板绑定类型错误的一步（lint 看不见）。

## 运行

```bash
yarn start            # 管理端开发服务器
yarn start:student    # 学生端开发服务器
yarn build            # 只构建 admin → dist/admin
yarn build:all        # 两个都构建 → dist/admin + dist/student
yarn test             # 管理端单测（浏览器模式）
yarn lint             # 两个应用的 lint:ts + 全仓 stylelint
```

角色与前端边界：**员工端（本应用）同时承载 `admin` 与 `parent`**，登录后按角色落地
（`core/staff-landing.ts`：admin → `/home`，parent → `/children`「我的孩子」）；仪表板、访问控制、配置与日志由
`adminAreaGuard` 守住，家长手输 URL 会被送回学习统计。老师端待班级/任教模型落地后再独立成应用。

部署：**两个应用各自打一个镜像、各自部署在一个域名的根路径 `/`**：
`Dockerfile` 管管理端（`dist/admin/browser`），`Dockerfile.student` 管学生端（`dist/student/browser`），
两者共用 `nginx.conf`（SPA 兜底 + `index.html`/`assets/config.json` 不缓存）。

后端地址见 `proxy.conf.js` 与 `projects/*/src/environments/`；**不要把真实地址与密钥写进入库文件**。

⚠️ **`assets/config.json` 的 `baseUrl` 要填后端源，不是静态站点自身**：nginx 镜像只托管静态文件，
不含 `/passport`、`/review` 等反代规则。填成静态站点端口（例如 `//localhost:80/`）会表现为“登录 404”。
生产建议 `//api.example.com/` 这类独立源（后端已 `enableCors({ origin: true })`），或在前置网关上把 API 路径转到后端。
两个镜像里配置路径都是 `/assets/config.json`（各自域名下），互不影响，可分别指向不同的后端源。
