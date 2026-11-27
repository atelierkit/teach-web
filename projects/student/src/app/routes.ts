import { Routes } from '@angular/router';

import { HomeComponent } from './home/home.component';

/**
 * 学生端路由
 *
 * 注：全部页面挂在 `/s/` 前缀下（由构建配置的 `baseHref` 提供，见 `angular.json`），
 * 路由本身不要再写 `/s`，否则部署到别的前缀时要改两处。
 */
export const routes: Routes = [
  { path: '', component: HomeComponent, data: { title: '我的学习' } },
  { path: '**', redirectTo: '' },
];
