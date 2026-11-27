# 教辅项目 · 前端（teach-web）

教辅项目的前端：**错题本**列表与复习、知识点维护、学习进度；并复用完整的访问控制与系统管理界面。

基于 [Angular](https://angular.dev) 22（standalone + zoneless）与 [ng-alain](https://ng-alain.com) 22 构建。

> 本项目派生自 [`atelierkit/web`](https://github.com/atelierkit/web)（2026-11-27），
> 保留了认证、用户/角色/令牌、系统配置与日志页面，删除了云资源相关业务域。

## 快速开始

```bash
yarn install
yarn start                # 开发服务器
```

首次进入会引导创建管理员（后端 `/setup` 流程），之后用该账号登录。

## 常用命令

| 命令 | 说明 |
| --- | --- |
| `yarn start` | 开发服务器 |
| `yarn build` | 生产构建（产物在 `dist/`） |
| `yarn test` | 单元测试（浏览器模式，需先 `npx playwright install chromium`） |
| `yarn lint` | `lint:ts` + `lint:style` |
| `yarn check:icons` | 校验菜单图标是否都已注册 |

## 目录

```
src/app/
├── core/      # 启动、菜单配置、拦截器、守卫
├── layout/    # basic（管理端布局）/ blank / passport
├── routes/    # home / passport / auth（用户·角色·令牌）/ admin / user / exception
└── shared/    # SHARED_IMPORTS、json-schema 小部件、工具函数
```

**规划中**：拆分为 `projects/admin` 与 `projects/student` 两个应用，共用 `libs/core`，
使学生端不再加载后台主题（约 632 KB CSS）。详见工作区方案文档 §7.2。

## 文档

- `AGENTS.md` —— 本仓库的开发约定（菜单/图标规则、覆盖率陷阱、提交门禁）
- 方案与设计文档在个人工具平台工作区：`teach-project-plan-2026-11-27.md`

## License

MIT
