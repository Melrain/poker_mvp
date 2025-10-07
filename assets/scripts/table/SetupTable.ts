// assets/scripts/table/SetupTable.ts
import { _decorator, Component, Node, Label, Color } from 'cc';
import { TableLayout } from './TableLayout';
const { ccclass, property } = _decorator;

/**
 * SetupTable
 *
 * 用途：
 * - 启动时，根据 TableLayout 提供的布局方法
 * - 在 SeatsRoot 下自动生成座位节点（Seat0 ~ SeatN）
 * - 在 CommunityRoot 下生成公共牌槽节点（C0 ~ C4）
 * - 目前只是生成占位 Label，后续会替换成真实的头像 / 卡牌容器
 *
 * 使用方法：
 * - 挂在一个控制节点（比如 Bootstrap 或 Canvas）上
 * - 在检查器里，把 tableNode / seatsRoot / communityRoot 拖进去
 * - 设置 numSeats = 6 或 9
 */
@ccclass('SetupTable')
export class SetupTable extends Component {
  @property(Node) tableNode: Node | null = null; // 桌布 Table 节点
  @property(Node) seatsRoot: Node | null = null; // 放座位容器的父节点
  @property(Node) communityRoot: Node | null = null; // 放公共牌容器的父节点
  @property({ min: 2, max: 9 }) numSeats = 6; // 玩家人数（支持 6/9）

  start() {
    if (!this.tableNode || !this.seatsRoot || !this.communityRoot) {
      console.warn(
        '[SetupTable] tableNode / seatsRoot / communityRoot 没有在检查器里绑定！'
      );
      return;
    }

    // 1) 从 Table 节点获取 TableLayout 组件
    const layout = this.tableNode.getComponent(TableLayout);
    if (!layout) {
      console.error('[SetupTable] Table 节点缺少 TableLayout 组件！');
      return;
    }

    // 2) 清空旧的子节点（避免多次运行时重复生成）
    this.seatsRoot.removeAllChildren();
    this.communityRoot.removeAllChildren();

    // 3) 生成座位节点
    for (let i = 0; i < this.numSeats; i++) {
      // 新建一个空节点，命名 Seat0 / Seat1 / ...
      const seat = new Node(`Seat${i}`);
      this.seatsRoot.addChild(seat);

      // 根据布局器计算位置（矩阵分区法）
      seat.setPosition(layout.seatPositionMatrix(i, this.numSeats));

      // 给座位加一个 Label 占位（方便在编辑器里看到）
      const label = seat.addComponent(Label);
      label.string = `Seat ${i}`;
      label.fontSize = 20;
      label.color = new Color(255, 255, 255, 255); // 白色
    }

    // 4) 生成公共牌槽
    const commPoses = layout.communityPositions();
    for (let i = 0; i < commPoses.length; i++) {
      // 新建一个空节点，命名 C0 / C1 / ...
      const slot = new Node(`Comm${i}`);
      this.communityRoot.addChild(slot);

      // 设置位置
      slot.setPosition(commPoses[i]);

      // 给公共牌槽加一个 Label 占位（黄色）
      const label = slot.addComponent(Label);
      label.string = `C${i}`;
      label.fontSize = 24;
      label.color = new Color(255, 240, 0, 255);
    }

    console.log(`[SetupTable] 已生成 ${this.numSeats} 个座位和 5 个公共牌槽`);
  }
}
