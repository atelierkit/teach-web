import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * 学生端首页（占位）
 *
 * 现在只放三个入口的骨架，用来验证「独立构建 + 独立样式」这条链路是否通。
 * 真实内容在 M5 接入：我的错题 / 今日复习 / 我的统计。
 *
 * ⚠️ 预留约定（见方案 §7.3(0)）：
 * 1. 容器用 `max-width`，不要写死像素宽度；
 * 2. 入口做成显式按钮/卡片，不依赖 hover 才可见；
 * 3. 可点区域 ≥ 40px，为手机端预留。
 */
@Component({
  selector: 'stu-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  /** 入口占位，`ready=false` 的暂时不可点 */
  protected readonly entries = [
    { text: '我的错题', desc: '按知识点归类，支持筛选', ready: false },
    { text: '今日复习', desc: '按间隔调度挑出来的题', ready: false },
    { text: '我的统计', desc: '掌握情况与趋势', ready: false },
  ];
}
