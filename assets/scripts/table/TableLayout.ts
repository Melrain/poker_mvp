// assets/scripts/table/TableLayout.ts
import { _decorator, Component, Vec3, UITransform } from 'cc';
const { ccclass, property } = _decorator;

/**
 * TableLayout 组件（矩阵分区版）
 *
 * 用法：
 * - 挂在 Table 节点上
 * - 提供 seatPositionMatrix(i, n) 返回第 i 个座位的位置
 * - 根据不同人数（6 / 9）返回不同的布局
 * - 使用比例坐标，相对 Table 尺寸自适应
 */
@ccclass('TableLayout')
export class TableLayout extends Component {
  /**
   * 返回第 i 个座位的位置（矩阵分区法）
   * @param i 座位索引 (0..n-1)
   * @param n 总座位数（目前支持 6 或 9）
   * @param padding 边距（避免贴边太紧）
   */
  seatPositionMatrix(i: number, n: number, padding = 60): Vec3 {
    const ui = this.getComponent(UITransform)!;
    const W = ui.width;
    const H = ui.height;

    if (n === 6) {
      // 6 人布局：底部 → 左下 → 左上 → 顶部 → 右上 → 右下
      const positions = [
        new Vec3(0.5 * W, 0.1 * H, 0), // Seat0: 底部中间（Hero）
        new Vec3(0.2 * W, 0.25 * H, 0), // Seat1: 左下
        new Vec3(0.2 * W, 0.75 * H, 0), // Seat2: 左上
        new Vec3(0.5 * W, 0.9 * H, 0), // Seat3: 顶部中间
        new Vec3(0.8 * W, 0.75 * H, 0), // Seat4: 右上
        new Vec3(0.8 * W, 0.25 * H, 0), // Seat5: 右下
      ];
      return this._applyPadding(positions[i], W, H, padding);
    }

    if (n === 9) {
      // 9 人布局：底部 → 左下靠近Hero → 左下靠上 → 左上 → 左上靠中
      // → 顶部中 → 右上靠中 → 右上 → 右下
      const positions = [
        new Vec3(0.5 * W, 0.1 * H, 0), // Seat0: 底部中间（Hero）
        new Vec3(0.3 * W, 0.18 * H, 0), // Seat1: 左下靠近Hero
        new Vec3(0.15 * W, 0.35 * H, 0), // Seat2: 左下靠上
        new Vec3(0.15 * W, 0.65 * H, 0), // Seat3: 左上
        new Vec3(0.3 * W, 0.82 * H, 0), // Seat4: 左上靠中
        new Vec3(0.5 * W, 0.9 * H, 0), // Seat5: 顶部中间
        new Vec3(0.7 * W, 0.82 * H, 0), // Seat6: 右上靠中
        new Vec3(0.85 * W, 0.65 * H, 0), // Seat7: 右上
        new Vec3(0.85 * W, 0.35 * H, 0), // Seat8: 右下
      ];
      return this._applyPadding(positions[i], W, H, padding);
    }

    console.warn(`[TableLayout] 暂不支持 ${n} 人桌，默认返回中心点`);
    return new Vec3(W / 2, H / 2, 0);
  }

  /**
   * 公共牌 5 张（竖屏居中横排）
   */
  communityPositions(): Vec3[] {
    const ui = this.getComponent(UITransform)!;
    const spacing = 90;
    const total = 5;

    // 从 -2 到 +2，居中摆放
    const startX = -((total - 1) * spacing) / 2;
    const y = 0;

    return Array.from(
      { length: total },
      (_, i) => new Vec3(startX + i * spacing, y, 0) // 直接相对中心点
    );
  }

  /**
   * 内部方法：加 padding 让座位不要贴到边缘
   */
  private _applyPadding(pos: Vec3, W: number, H: number, pad: number): Vec3 {
    const x = Math.min(Math.max(pos.x, pad), W - pad);
    const y = Math.min(Math.max(pos.y, pad), H - pad);
    return new Vec3(x - W / 2, y - H / 2, 0); // 转换为 Table 的局部坐标
  }
}
