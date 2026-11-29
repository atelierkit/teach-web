import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ACLService } from '@delon/acl';

import { canEnterAdminArea, STAFF_STATS } from './staff-landing';

/**
 * 管理员区域守卫
 *
 * 注 1：菜单 ACL 只隐藏入口，防不了手输 URL；仪表板、访问控制、配置与日志这些页面会直接
 * 调 admin 专属接口，让家长进去只会看到一串 403。
 * 注 2：不放行时重定向到学习统计（家长真正要看的东西），而不是踢回登录页 —— 账号是有效的。
 *
 * @returns 是否放行；不放行时返回重定向指令
 */
export const adminAreaGuard: CanActivateFn = () => {
  const acl = inject(ACLService);
  const router = inject(Router);
  /** 当前角色 */
  const roles = acl.data.roles ?? [];
  return canEnterAdminArea(roles) ? true : router.createUrlTree([STAFF_STATS]);
};
